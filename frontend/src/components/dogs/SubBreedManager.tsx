"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmation } from "@/components/dogs/DeleteConfirmation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useAddSubBreedMutation,
  useDeleteSubBreedMutation,
  useUpdateSubBreedMutation,
} from "@/services/dogs.service";
import { subBreedFormSchema, type SubBreedFormValues } from "@/features/dogs/schemas";
import type { DogBreed, SubBreed } from "@/features/dogs/types";
import { extractApiErrorMessage } from "@/lib/apiError";

interface SubBreedManagerProps {
  dog: DogBreed;
}

export function SubBreedManager({ dog }: SubBreedManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingTarget, setDeletingTarget] = useState<SubBreed | null>(null);

  const [addSubBreed, { isLoading: isAdding }] = useAddSubBreedMutation();
  const [updateSubBreed, { isLoading: isUpdating }] = useUpdateSubBreedMutation();
  const [deleteSubBreed, { isLoading: isDeleting }] = useDeleteSubBreedMutation();

  const addForm = useForm<SubBreedFormValues>({
    resolver: zodResolver(subBreedFormSchema),
    defaultValues: { name: "" },
  });

  const editForm = useForm<SubBreedFormValues>({
    resolver: zodResolver(subBreedFormSchema),
    defaultValues: { name: "" },
  });

  async function handleAdd(values: SubBreedFormValues) {
    try {
      await addSubBreed({ dogId: dog._id, name: values.name.trim() }).unwrap();
      toast.success(`Added sub-breed "${values.name.trim()}"`);
      addForm.reset({ name: "" });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Failed to add sub-breed"));
    }
  }

  function startEdit(sub: SubBreed) {
    setEditingId(sub._id);
    editForm.reset({ name: sub.name });
  }

  async function handleEdit(values: SubBreedFormValues) {
    if (!editingId) return;
    try {
      await updateSubBreed({
        dogId: dog._id,
        subBreedId: editingId,
        name: values.name.trim(),
      }).unwrap();
      toast.success(`Updated sub-breed to "${values.name.trim()}"`);
      setEditingId(null);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Failed to update sub-breed"));
    }
  }

  async function handleDeleteConfirm() {
    if (!deletingTarget) return;
    try {
      await deleteSubBreed({ dogId: dog._id, subBreedId: deletingTarget._id }).unwrap();
      toast.success(`Deleted sub-breed "${deletingTarget.name}"`);
      setDeletingTarget(null);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Failed to delete sub-breed"));
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={addForm.handleSubmit(handleAdd)} className="flex gap-2" noValidate>
        <div className="flex-1 space-y-1">
          <Input
            aria-label="New sub-breed name"
            placeholder="Add a sub-breed (e.g. boston)..."
            aria-invalid={Boolean(addForm.formState.errors.name)}
            {...addForm.register("name")}
          />
          {addForm.formState.errors.name ? (
            <p role="alert" className="text-xs text-destructive">
              {addForm.formState.errors.name.message}
            </p>
          ) : null}
        </div>
        <Button type="submit" disabled={isAdding}>
          <Plus className="h-4 w-4" />
          <span>{isAdding ? "Adding..." : "Add"}</span>
        </Button>
      </form>

      {dog.subBreeds.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/40 p-4 text-center text-sm text-muted-foreground">
          No sub-breeds yet for <span className="font-medium text-foreground">{dog.name}</span>.
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
          {dog.subBreeds.map((sub) => (
            <li key={sub._id} className="flex items-center justify-between gap-2 px-3 py-2.5">
              {editingId === sub._id ? (
                <form
                  onSubmit={editForm.handleSubmit(handleEdit)}
                  className="flex flex-1 items-start gap-2"
                  noValidate
                >
                  <div className="flex-1 space-y-1">
                    <Input
                      aria-label={`Edit sub-breed ${sub.name}`}
                      aria-invalid={Boolean(editForm.formState.errors.name)}
                      {...editForm.register("name")}
                    />
                    {editForm.formState.errors.name ? (
                      <p role="alert" className="text-xs text-destructive">
                        {editForm.formState.errors.name.message}
                      </p>
                    ) : null}
                  </div>
                  <Button type="submit" size="icon" disabled={isUpdating} aria-label="Save sub-breed">
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => setEditingId(null)}
                    aria-label="Cancel editing"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </form>
              ) : (
                <>
                  <Badge variant="secondary" className="text-sm font-medium capitalize">
                    {sub.name}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => startEdit(sub)}
                      aria-label={`Edit ${sub.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setDeletingTarget(sub)}
                      aria-label={`Delete ${sub.name}`}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <DeleteConfirmation
        open={Boolean(deletingTarget)}
        title="Delete Sub-breed"
        itemName={deletingTarget?.name ?? ""}
        description={`This will remove "${deletingTarget?.name ?? ""}" from "${dog.name}".`}
        isDeleting={isDeleting}
        onCancel={() => setDeletingTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
