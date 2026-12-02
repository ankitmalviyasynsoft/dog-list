"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmation } from "@/components/dogs/DeleteConfirmation";
import { DogForm } from "@/components/dogs/DogForm";
import { SubBreedManager } from "@/components/dogs/SubBreedManager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetMeQuery } from "@/services/auth.service";
import {
  useDeleteDogMutation,
  useGetDogByIdQuery,
  useUpdateDogMutation,
} from "@/services/dogs.service";
import { extractApiErrorMessage } from "@/lib/apiError";

interface BreedDetailClientProps {
  id: string;
}

export function BreedDetailClient({ id }: BreedDetailClientProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const { data: meData, isError: isAuthError } = useGetMeQuery();
  const isAdmin = !isAuthError && meData?.data.user.role === "admin";

  const { data, isLoading, isError, error, refetch } = useGetDogByIdQuery(id);
  const [updateDog, { isLoading: isUpdating }] = useUpdateDogMutation();
  const [deleteDog, { isLoading: isDeleting }] = useDeleteDogMutation();

  const dog = data?.data;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (isError || !dog) {
    return (
      <div className="space-y-4">
        <Link href="/dogs">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Catalog</span>
          </Button>
        </Link>
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive"
        >
          <p className="font-medium">
            {extractApiErrorMessage(error, "Dog breed could not be loaded.")}
          </p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  async function handleUpdate(values: { name: string; subBreeds: string[] }) {
    setEditError(null);
    try {
      await updateDog({ id: dog!._id, ...values }).unwrap();
      toast.success(`Updated "${values.name}"`);
      setEditOpen(false);
    } catch (err) {
      setEditError(extractApiErrorMessage(err, "Failed to update breed"));
    }
  }

  async function handleDeleteConfirm() {
    try {
      await deleteDog(dog!._id).unwrap();
      toast.success(`Deleted "${dog!.name}"`);
      setDeleteOpen(false);
      router.push(isAdmin ? "/dashboard" : "/dogs");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to delete breed"));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={isAdmin ? "/dashboard" : "/dogs"}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to {isAdmin ? "Dashboard" : "Catalog"}</span>
          </Button>
        </Link>

        {isAdmin ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditError(null);
                setEditOpen(true);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Breed</span>
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Breed</span>
            </Button>
          </div>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl capitalize">{dog.name}</CardTitle>
          <CardDescription>
            Slug: <code>{dog.slug}</code> · {dog.subBreeds.length} sub-breed
            {dog.subBreeds.length === 1 ? "" : "s"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 text-xs text-muted-foreground sm:grid-cols-2">
            <div>Created: {new Date(dog.createdAt).toLocaleString()}</div>
            <div>Last updated: {new Date(dog.updatedAt).toLocaleString()}</div>
          </div>

          {!isAdmin ? (
            <div className="space-y-2 pt-2">
              <h2 className="text-sm font-semibold text-card-foreground">Associated Sub-breeds</h2>
              {dog.subBreeds.length === 0 ? (
                <p className="text-sm text-muted-foreground">This breed has no sub-breeds.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {dog.subBreeds.map((sub) => (
                    <Badge key={sub._id} variant="secondary" className="capitalize text-sm">
                      {sub.name}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <h2 className="text-sm font-semibold text-card-foreground">Manage Sub-breeds</h2>
              <SubBreedManager dog={dog} />
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} title={`Edit "${dog.name}"`}>
        <DogForm
          key={`${dog._id}-${dog.updatedAt}`}
          mode="edit"
          initialName={dog.name}
          initialSubBreeds={dog.subBreeds.map((s) => s.name)}
          isSubmitting={isUpdating}
          submitError={editError}
          onSubmitValues={handleUpdate}
          onCancel={() => setEditOpen(false)}
        />
      </Dialog>

      <DeleteConfirmation
        open={deleteOpen}
        title="Delete Dog Breed"
        itemName={dog.name}
        isDeleting={isDeleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
