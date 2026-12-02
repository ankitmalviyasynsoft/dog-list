import jwt from "jsonwebtoken";
import mongoose, { Types } from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { connectDatabase, disconnectDatabase } from "../src/config/database";
import { env } from "../src/config/env";
import { DogModel } from "../src/models/Dog.model";
import { UserModel } from "../src/models/User.model";
import { ACCESS_TOKEN_COOKIE } from "../src/utils/jwt";
import { hashPassword } from "../src/utils/password";

const TEST_DB_URI = "mongodb://127.0.0.1:27017/dogs_db_test";
const TEST_ADMIN_EMAIL = "test-admin@example.com";
const TEST_ADMIN_PASSWORD = "TestPassword123!";

const app = createApp();

interface AuthSession {
  cookieHeader: string;
  csrfToken: string;
}

async function loginAsAdmin(): Promise<AuthSession> {
  const res = await request(app)
    .post("/api/v1/auth/login")
    .send({ email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASSWORD });

  expect(res.status).toBe(200);
  const rawCookies = res.headers["set-cookie"] as unknown as string[];
  const cookieHeader = rawCookies.map((c) => c.split(";")[0]).join("; ");
  const csrfToken =
    rawCookies
      .find((c) => c.startsWith("csrf_token="))
      ?.split(";")[0]
      ?.split("=")[1] ?? "";

  return { cookieHeader, csrfToken };
}

describe("Dogs API Integration Tests", () => {
  beforeAll(async () => {
    await connectDatabase(TEST_DB_URI);
    await DogModel.syncIndexes();
    await UserModel.syncIndexes();
  });

  beforeEach(async () => {
    await DogModel.deleteMany({});
    await UserModel.deleteMany({});

    const passwordHash = await hashPassword(TEST_ADMIN_PASSWORD);
    await UserModel.create({
      email: TEST_ADMIN_EMAIL,
      passwordHash,
      role: "admin",
    });

    await DogModel.create([
      {
        name: "pug",
        normalizedName: "pug",
        slug: "pug",
        subBreeds: [],
      },
      {
        name: "hound",
        normalizedName: "hound",
        slug: "hound",
        subBreeds: [
          { _id: new Types.ObjectId(), name: "Ibizan", normalizedName: "ibizan" },
          { _id: new Types.ObjectId(), name: "afghan", normalizedName: "afghan" },
        ],
      },
      {
        name: "bulldog",
        normalizedName: "bulldog",
        slug: "bulldog",
        subBreeds: [{ _id: new Types.ObjectId(), name: "french", normalizedName: "french" }],
      },
    ]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  describe("Health & Public Read Endpoints", () => {
    it("returns 200 on /api/v1/health", async () => {
      const res = await request(app).get("/api/v1/health");
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.database).toBe("connected");
    });

    it("lists breeds with pagination, search, sorting, and stats", async () => {
      const res = await request(app).get("/api/v1/dogs?page=1&limit=2&sortBy=name&sortOrder=asc");
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].name).toBe("bulldog");
      expect(res.body.meta).toMatchObject({
        page: 1,
        limit: 2,
        total: 3,
        totalPages: 2,
        totalBreeds: 3,
        totalSubBreeds: 3,
      });

      const searchRes = await request(app).get("/api/v1/dogs?search=ibizan");
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data).toHaveLength(1);
      expect(searchRes.body.data[0].name).toBe("hound");
    });

    it("safely escapes regex special characters in search", async () => {
      const res = await request(app).get("/api/v1/dogs?search=.*(a+)+[");
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it("returns 400 for invalid ObjectId on GET /api/v1/dogs/:id", async () => {
      const res = await request(app).get("/api/v1/dogs/not-a-valid-id");
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("Authentication, Authorization & CSRF", () => {
    it("rejects invalid login credentials with 401", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: TEST_ADMIN_EMAIL, password: "WrongPassword!" });
      expect(res.status).toBe(401);
    });

    it("rejects unauthenticated mutation requests with 401", async () => {
      const res = await request(app).post("/api/v1/dogs").send({ name: "beagle" });
      expect(res.status).toBe(401);
    });

    it("rejects expired JWT tokens with 401", async () => {
      const expiredToken = jwt.sign(
        { sub: new Types.ObjectId().toString(), email: TEST_ADMIN_EMAIL, role: "admin" },
        env.JWT_SECRET,
        { expiresIn: -10 }
      );

      const res = await request(app)
        .get("/api/v1/auth/me")
        .set("Cookie", `${ACCESS_TOKEN_COOKIE}=${expiredToken}`);

      expect(res.status).toBe(401);
    });

    it("rejects authenticated mutations without CSRF token with 403", async () => {
      const { cookieHeader } = await loginAsAdmin();
      const res = await request(app)
        .post("/api/v1/dogs")
        .set("Cookie", cookieHeader)
        .send({ name: "beagle" });

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe("FORBIDDEN");
    });

    it("returns current user on /auth/me and clears cookies on /auth/logout", async () => {
      const { cookieHeader, csrfToken } = await loginAsAdmin();

      const meRes = await request(app).get("/api/v1/auth/me").set("Cookie", cookieHeader);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.email).toBe(TEST_ADMIN_EMAIL);

      const logoutRes = await request(app)
        .post("/api/v1/auth/logout")
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken);
      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.data.loggedOut).toBe(true);
    });
  });

  describe("Breed & Sub-Breed CRUD + Edge Cases", () => {
    it("creates, updates, and deletes a breed with validation and duplicate checks", async () => {
      const { cookieHeader, csrfToken } = await loginAsAdmin();

      // Invalid breed name -> 400
      const invalidRes = await request(app)
        .post("/api/v1/dogs")
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken)
        .send({ name: "   " });
      expect(invalidRes.status).toBe(400);

      // Create breed with empty subBreeds -> 201
      const createRes = await request(app)
        .post("/api/v1/dogs")
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken)
        .send({ name: "Beagle", subBreeds: [] });
      expect(createRes.status).toBe(201);
      const createdId = createRes.body.data._id as string;

      // Duplicate breed (case-insensitive) -> 409
      const dupRes = await request(app)
        .post("/api/v1/dogs")
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken)
        .send({ name: "beagle" });
      expect(dupRes.status).toBe(409);

      // Update breed -> 200
      const updateRes = await request(app)
        .put(`/api/v1/dogs/${createdId}`)
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken)
        .send({ name: "Beagle Hound" });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.name).toBe("Beagle Hound");

      // Delete breed -> 200
      const deleteRes = await request(app)
        .delete(`/api/v1/dogs/${createdId}`)
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken);
      expect(deleteRes.status).toBe(200);

      // Deleting non-existent breed -> 404
      const deleteAgainRes = await request(app)
        .delete(`/api/v1/dogs/${createdId}`)
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken);
      expect(deleteAgainRes.status).toBe(404);

      // Updating non-existent breed -> 404
      const updateMissingRes = await request(app)
        .put(`/api/v1/dogs/${new Types.ObjectId().toString()}`)
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken)
        .send({ name: "Ghost" });
      expect(updateMissingRes.status).toBe(404);
    });

    it("adds, rejects duplicates, updates, and deletes sub-breeds", async () => {
      const { cookieHeader, csrfToken } = await loginAsAdmin();
      const hound = await DogModel.findOne({ normalizedName: "hound" }).lean();
      expect(hound).not.toBeNull();
      const houndId = hound!._id.toString();

      // Duplicate sub-breed (case-insensitive against "Ibizan") -> 409
      const dupSub = await request(app)
        .post(`/api/v1/dogs/${houndId}/sub-breeds`)
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken)
        .send({ name: "ibizan" });
      expect(dupSub.status).toBe(409);

      // Add new sub-breed -> 201
      const addSub = await request(app)
        .post(`/api/v1/dogs/${houndId}/sub-breeds`)
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken)
        .send({ name: "basset" });
      expect(addSub.status).toBe(201);
      const added = (addSub.body.data.subBreeds as Array<{ _id: string; name: string }>).find(
        (s) => s.name === "basset"
      );
      expect(added).toBeDefined();

      // Update sub-breed -> 200
      const updateSub = await request(app)
        .put(`/api/v1/dogs/${houndId}/sub-breeds/${added!._id}`)
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken)
        .send({ name: "basset hound" });
      expect(updateSub.status).toBe(200);

      // Delete sub-breed -> 200
      const deleteSub = await request(app)
        .delete(`/api/v1/dogs/${houndId}/sub-breeds/${added!._id}`)
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", csrfToken);
      expect(deleteSub.status).toBe(200);
      expect(deleteSub.body.data.subBreeds).toHaveLength(2);
    });
  });
});
