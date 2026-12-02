import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { Types } from "mongoose";
import { z } from "zod";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { DogModel } from "../models/Dog.model";
import { UserModel } from "../models/User.model";
import { logger } from "../utils/logger";
import { normalizeName, toSlug, trimName } from "../utils/normalize";
import { hashPassword } from "../utils/password";

const dogsJsonSchema = z.record(z.string().min(1), z.array(z.string().min(1)));

const adminSeedInputSchema = z.object({
  email: z.string().trim().email("Admin email must be a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Admin password must be at least 8 characters")
    .max(128, "Admin password must be at most 128 characters"),
});

function readCliFlag(flagName: string): string | undefined {
  const args = process.argv.slice(2);
  const prefix = `--${flagName}=`;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg) continue;
    if (arg.startsWith(prefix)) {
      return arg.slice(prefix.length);
    }
    if (arg === `--${flagName}`) {
      return args[i + 1];
    }
  }
  return undefined;
}

function readPositionalArgs(): { email?: string; password?: string } {
  const args = process.argv.slice(2);
  const positionals: string[] = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg) continue;
    if (arg.startsWith("--")) {
      if (!arg.includes("=") && i + 1 < args.length) {
        i += 1;
      }
      continue;
    }
    positionals.push(arg);
  }

  return {
    email: positionals[0],
    password: positionals[1],
  };
}

async function resolveAdminCredentials(): Promise<{ email: string; password: string } | null> {
  const positional = readPositionalArgs();
  let email = readCliFlag("email") ?? positional.email;
  let password = readCliFlag("password") ?? positional.password;

  if ((!email || !password) && input.isTTY) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!email) {
        email = await rl.question("Admin email to seed (leave blank to skip): ");
      }
      if (email.trim() && !password) {
        password = await rl.question("Admin password (min 8 chars): ");
      }
    } finally {
      rl.close();
    }
  }

  if (!email?.trim() || !password) {
    return null;
  }

  return adminSeedInputSchema.parse({ email, password });
}

async function seedDogs(): Promise<{
  sourceBreeds: number;
  sourceSubBreeds: number;
  insertedBreeds: number;
  skippedExisting: number;
  totalBreedsInDb: number;
  totalSubBreedsInDb: number;
}> {
  const jsonPath = path.resolve(process.cwd(), "data/dogs.json");
  const raw = fs.readFileSync(jsonPath, "utf-8");
  const parsedJson = dogsJsonSchema.parse(JSON.parse(raw));

  const entries = Object.entries(parsedJson);
  let sourceSubBreeds = 0;

  const operations = entries.map(([breedKey, subBreedList]) => {
    const cleanBreed = trimName(breedKey);
    const normalizedBreed = normalizeName(breedKey);
    const slug = toSlug(breedKey);

    const seenSubBreeds = new Set<string>();
    const subBreeds = subBreedList
      .map((sub) => {
        const cleanSub = trimName(sub);
        const normalizedSub = normalizeName(sub);
        return {
          _id: new Types.ObjectId(),
          name: cleanSub,
          normalizedName: normalizedSub,
        };
      })
      .filter((sub) => {
        if (seenSubBreeds.has(sub.normalizedName)) {
          return false;
        }
        seenSubBreeds.add(sub.normalizedName);
        return true;
      });

    sourceSubBreeds += subBreeds.length;

    return {
      updateOne: {
        filter: { normalizedName: normalizedBreed },
        update: {
          $setOnInsert: {
            name: cleanBreed,
            normalizedName: normalizedBreed,
            slug,
            subBreeds,
          },
        },
        upsert: true,
      },
    };
  });

  const result = await DogModel.bulkWrite(operations, { ordered: false });

  const totalBreedsInDb = await DogModel.countDocuments();
  const subAgg = await DogModel.aggregate<{ total: number }>([
    { $project: { count: { $size: "$subBreeds" } } },
    { $group: { _id: null, total: { $sum: "$count" } } },
  ]);
  const totalSubBreedsInDb = subAgg[0]?.total ?? 0;

  return {
    sourceBreeds: entries.length,
    sourceSubBreeds,
    insertedBreeds: result.upsertedCount,
    skippedExisting: result.matchedCount,
    totalBreedsInDb,
    totalSubBreedsInDb,
  };
}

async function seedAdminUser(): Promise<{ status: "created" | "exists" | "skipped"; email?: string }> {
  const credentials = await resolveAdminCredentials();
  if (!credentials) {
    logger.warn(
      'Admin credentials not provided; skipping admin user seed. Pass "--email <email> --password <password>" to create one.'
    );
    return { status: "skipped" };
  }

  const existing = await UserModel.findOne({ email: credentials.email }).lean();
  if (existing) {
    return { status: "exists", email: credentials.email };
  }

  const passwordHash = await hashPassword(credentials.password);
  await UserModel.create({
    email: credentials.email,
    passwordHash,
    role: "admin",
  });

  return { status: "created", email: credentials.email };
}

async function main(): Promise<void> {
  try {
    await connectDatabase();
    await DogModel.syncIndexes();
    await UserModel.syncIndexes();

    const dogSummary = await seedDogs();
    const adminSummary = await seedAdminUser();

    logger.info({ dogSummary, adminSummary }, "Database seed completed");
    console.log(JSON.stringify({ dogSummary, adminSummary }, null, 2));
  } catch (error) {
    logger.error({ err: error }, "Database seed failed");
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

void main();
