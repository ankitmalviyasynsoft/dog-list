"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  breedFormSchema,
  parseSubBreedsInput,
  type BreedFormValues,
} from "@/features/dogs/schemas";

interface DogFormProps {
  mode: "create" | "edit";
  initialName?: string;
  initialSubBreeds?: string[];
  isSubmitting?: boolean;
  submitError?: string | null;
  onSubmitValues: (values: { name: string; subBreeds: string[] }) => Promise<void> | void;
  onCancel: () => void;
}

export function DogForm({
  mode,
  initialName = "",
  initialSubBreeds = [],
  isSubmitting = false,
  submitError = null,
  onSubmitValues,
  onCancel,
}: DogFormProps) {
  const nameId = useId();
  const subBreedsId = useId();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BreedFormValues>({
    resolver: zodResolver(breedFormSchema),
    defaultValues: {
      name: initialName,
      subBreedsInput: initialSubBreeds.join(", "),
    },
  });

  async function handleValidSubmit(values: BreedFormValues) {
    await onSubmitValues({
      name: values.name.trim(),
      subBreeds: parseSubBreedsInput(values.subBreedsInput),
    });
  }

  return (
    <form onSubmit={handleSubmit(handleValidSubmit)} className="space-y-4" noValidate>
      {submitError ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {submitError}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor={nameId} className="block text-sm font-medium text-foreground">
          Breed Name <span className="text-destructive">*</span>
        </label>
        <Input
          id={nameId}
          placeholder="e.g. Golden Retriever"
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
        {errors.name ? (
          <p role="alert" className="text-xs text-destructive">
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor={subBreedsId} className="block text-sm font-medium text-foreground">
          Sub-breeds (optional, comma-separated)
        </label>
        <Input
          id={subBreedsId}
          placeholder="e.g. miniature, standard, toy"
          aria-invalid={Boolean(errors.subBreedsInput)}
          {...register("subBreedsInput")}
        />
        <p className="text-xs text-muted-foreground">
          Leave empty for breeds without sub-breeds. Duplicate names within a breed are rejected.
        </p>
        {errors.subBreedsInput ? (
          <p role="alert" className="text-xs text-destructive">
            {errors.subBreedsInput.message}
          </p>
        ) : null}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? mode === "create"
              ? "Adding..."
              : "Saving..."
            : mode === "create"
              ? "Add Breed"
              : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
