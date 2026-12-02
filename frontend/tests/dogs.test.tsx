import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DeleteConfirmation } from "@/components/dogs/DeleteConfirmation";
import { DogForm } from "@/components/dogs/DogForm";
import { DogTable } from "@/components/dogs/DogTable";
import { Select } from "@/components/ui/select";
import {
  breedFormSchema,
  loginFormSchema,
  subBreedFormSchema,
} from "@/features/dogs/schemas";
import type { DogBreed } from "@/features/dogs/types";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

afterEach(() => {
  cleanup();
});

describe("Frontend Zod schemas", () => {
  it("rejects invalid breed names and duplicate sub-breeds", () => {
    expect(breedFormSchema.safeParse({ name: "   ", subBreedsInput: "" }).success).toBe(false);
    expect(breedFormSchema.safeParse({ name: "pug<script>", subBreedsInput: "" }).success).toBe(
      false
    );
    expect(
      breedFormSchema.safeParse({ name: "poodle", subBreedsInput: "toy, Toy" }).success
    ).toBe(false);
    expect(
      breedFormSchema.safeParse({ name: "poodle", subBreedsInput: "miniature, standard, toy" })
        .success
    ).toBe(true);
  });

  it("validates sub-breed and login schemas", () => {
    expect(subBreedFormSchema.safeParse({ name: "" }).success).toBe(false);
    expect(subBreedFormSchema.safeParse({ name: "french" }).success).toBe(true);

    expect(loginFormSchema.safeParse({ email: "not-an-email", password: "123" }).success).toBe(
      false
    );
    expect(
      loginFormSchema.safeParse({ email: "admin@example.com", password: "secret" }).success
    ).toBe(true);
  });
});

describe("DogForm component", () => {
  it("shows validation error on empty submit and submits valid breed data", async () => {
    const user = userEvent.setup();
    const onSubmitValues = vi.fn();

    render(<DogForm mode="create" onSubmitValues={onSubmitValues} onCancel={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Add Breed" }));
    expect(await screen.findByText("Name is required")).toBeInTheDocument();
    expect(onSubmitValues).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Breed Name/i), "Beagle");
    await user.type(screen.getByLabelText(/Sub-breeds/i), "pocket, standard");
    await user.click(screen.getByRole("button", { name: "Add Breed" }));

    await waitFor(() => {
      expect(onSubmitValues).toHaveBeenCalledWith({
        name: "Beagle",
        subBreeds: ["pocket", "standard"],
      });
    });
  });
});

describe("DogTable component", () => {
  const sampleDog: DogBreed = {
    _id: "507f1f77bcf86cd799439011",
    name: "bulldog",
    normalizedName: "bulldog",
    slug: "bulldog",
    subBreeds: [
      { _id: "507f1f77bcf86cd799439012", name: "boston", normalizedName: "boston" },
      { _id: "507f1f77bcf86cd799439013", name: "french", normalizedName: "french" },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  it("renders error state with retry button", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <DogTable
        dogs={[]}
        isLoading={false}
        errorMessage="Network timeout"
        onRetry={onRetry}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Network timeout");
    await user.click(screen.getByRole("button", { name: /Retry/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("renders empty search state with clear search action", async () => {
    const user = userEvent.setup();
    const onResetSearch = vi.fn();

    render(
      <DogTable
        dogs={[]}
        isLoading={false}
        hasSearchFilter={true}
        onResetSearch={onResetSearch}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByText("No dog breeds found")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Clear Search/i }));
    expect(onResetSearch).toHaveBeenCalledOnce();
  });

  it("renders breed rows and triggers admin actions", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <DogTable
        dogs={[sampleDog]}
        meta={{
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          totalBreeds: 1,
          totalSubBreeds: 2,
        }}
        isLoading={false}
        isAdmin={true}
        onPageChange={vi.fn()}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    expect(screen.getByText("bulldog")).toBeInTheDocument();
    expect(screen.getByText("boston")).toBeInTheDocument();
    expect(screen.getByText("french")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit bulldog" }));
    expect(onEdit).toHaveBeenCalledWith(sampleDog);

    await user.click(screen.getByRole("button", { name: "Delete bulldog" }));
    expect(onDelete).toHaveBeenCalledWith(sampleDog);
  });
});

describe("DeleteConfirmation dialog", () => {
  it("renders target name and triggers cancel and confirm callbacks", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <DeleteConfirmation
        open={true}
        title="Delete Dog Breed"
        itemName="pug"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/pug/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Confirm Delete" }));
    expect(onConfirm).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});

describe("Themed Select component", () => {
  it("opens listbox, selects an option, fires onValueChange, and closes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select
        ariaLabel="Sort by"
        value="name"
        options={[
          { value: "name", label: "Sort: Breed Name" },
          { value: "subBreedCount", label: "Sort: Sub-breed Count" },
        ]}
        onValueChange={onValueChange}
      />
    );

    const trigger = screen.getByRole("combobox", { name: "Sort by" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.click(screen.getByRole("option", { name: "Sort: Sub-breed Count" }));
    expect(onValueChange).toHaveBeenCalledWith("subBreedCount");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
