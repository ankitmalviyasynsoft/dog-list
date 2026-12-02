"use client";

import { useState } from "react";
import Link from "next/link";
import { Dog, Layers, Lock, Plus } from "lucide-react";
import { toast } from "sonner";
import { BreedSearch } from "@/components/dogs/BreedSearch";
import { DeleteConfirmation } from "@/components/dogs/DeleteConfirmation";
import { DogForm } from "@/components/dogs/DogForm";
import { DogTable } from "@/components/dogs/DogTable";
import { SubBreedManager } from "@/components/dogs/SubBreedManager";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetMeQuery } from "@/services/auth.service";
import {
  useCreateDogMutation,
  useDeleteDogMutation,
  useGetDogByIdQuery,
  useGetDogsQuery,
  useUpdateDogMutation,
} from "@/services/dogs.service";
import { resetFilters, setLimit, setPage, setSearch, setSort } from "@/features/dogs/dogsSlice";
import type { DogBreed } from "@/features/dogs/types";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { extractApiErrorMessage } from "@/lib/apiError";

export function DashboardClient() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.dogsFilters);

  const { data: meData, isLoading: isAuthLoading, isError: isAuthError } = useGetMeQuery();
  const isAdmin = !isAuthError && meData?.data.user.role === "admin";

  const {
    data: dogsData,
    isLoading: isDogsLoading,
    isFetching,
    isError: isDogsError,
    error: dogsError,
    refetch,
  } = useGetDogsQuery(filters, { skip: !isAdmin });

  const [addOpen, setAddOpen] = useState(false);
  const [editingDog, setEditingDog] = useState<DogBreed | null>(null);
  const [managingDogId, setManagingDogId] = useState<string | null>(null);
  const [deletingDog, setDeletingDog] = useState<DogBreed | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { currentData: managingDogData } = useGetDogByIdQuery(managingDogId ?? "", {
    skip: !managingDogId,
  });

  const [createDog, { isLoading: isCreating }] = useCreateDogMutation();
  const [updateDog, { isLoading: isUpdating }] = useUpdateDogMutation();
  const [deleteDog, { isLoading: isDeleting }] = useDeleteDogMutation();

  if (isAuthLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <CardTitle>Administrator Access Required</CardTitle>
          <CardDescription>
            The management dashboard is protected. Sign in as an administrator to create, edit, or
            delete breeds and sub-breeds.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/login">
            <Button>Sign In as Admin</Button>
          </Link>
          <Link href="/dogs">
            <Button variant="outline">Browse Public Catalog</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const dogs = dogsData?.data ?? [];
  const meta = dogsData?.meta;
  const activeManagingDog = managingDogId
    ? (managingDogData?.data ?? dogs.find((d) => d._id === managingDogId) ?? null)
    : null;

  async function handleCreateSubmit(values: { name: string; subBreeds: string[] }) {
    setFormError(null);
    try {
      await createDog(values).unwrap();
      toast.success(`Created breed "${values.name}"`);
      setAddOpen(false);
    } catch (error) {
      setFormError(extractApiErrorMessage(error, "Failed to create breed"));
    }
  }

  async function handleEditSubmit(values: { name: string; subBreeds: string[] }) {
    if (!editingDog) return;
    setFormError(null);
    try {
      await updateDog({ id: editingDog._id, ...values }).unwrap();
      toast.success(`Updated breed "${values.name}"`);
      setEditingDog(null);
    } catch (error) {
      setFormError(extractApiErrorMessage(error, "Failed to update breed"));
    }
  }

  async function handleDeleteConfirm() {
    if (!deletingDog) return;
    try {
      await deleteDog(deletingDog._id).unwrap();
      toast.success(`Deleted breed "${deletingDog.name}"`);
      setDeletingDog(null);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Failed to delete breed"));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Dog Breeds Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Create, edit, search, and manage breeds and sub-breeds. All changes persist in MongoDB.
          </p>
        </div>
        <Button
          onClick={() => {
            setFormError(null);
            setAddOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Add Breed</span>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Total Breeds</CardDescription>
            <Dog className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tabular-nums">{meta?.totalBreeds ?? "—"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Total Sub-breeds</CardDescription>
            <Layers className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tabular-nums">{meta?.totalSubBreeds ?? "—"}</p>
          </CardContent>
        </Card>
      </div>

      <BreedSearch
        search={filters.search}
        sortBy={filters.sortBy}
        sortOrder={filters.sortOrder}
        limit={filters.limit}
        onSearchChange={(val) => dispatch(setSearch(val))}
        onSortChange={(sortBy, sortOrder) => dispatch(setSort({ sortBy, sortOrder }))}
        onLimitChange={(limit) => dispatch(setLimit(limit))}
      />

      <DogTable
        dogs={dogs}
        meta={meta}
        isLoading={isDogsLoading}
        isFetching={isFetching}
        errorMessage={
          isDogsError ? extractApiErrorMessage(dogsError, "Failed to load dog breeds") : null
        }
        isAdmin={true}
        hasSearchFilter={filters.search.length > 0}
        onRetry={() => void refetch()}
        onResetSearch={() => dispatch(resetFilters())}
        onPageChange={(page) => dispatch(setPage(page))}
        onEdit={(dog) => {
          setFormError(null);
          setEditingDog(dog);
        }}
        onManageSubBreeds={(dog) => setManagingDogId(dog._id)}
        onDelete={(dog) => setDeletingDog(dog)}
      />

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Dog Breed"
        description="Add a new breed with optional comma-separated sub-breeds."
      >
        <DogForm
          key="create-dog-form"
          mode="create"
          isSubmitting={isCreating}
          submitError={formError}
          onSubmitValues={handleCreateSubmit}
          onCancel={() => setAddOpen(false)}
        />
      </Dialog>

      <Dialog
        open={Boolean(editingDog)}
        onClose={() => setEditingDog(null)}
        title={editingDog ? `Edit "${editingDog.name}"` : "Edit Dog Breed"}
      >
        {editingDog ? (
          <DogForm
            key={`${editingDog._id}-${editingDog.updatedAt}`}
            mode="edit"
            initialName={editingDog.name}
            initialSubBreeds={editingDog.subBreeds.map((s) => s.name)}
            isSubmitting={isUpdating}
            submitError={formError}
            onSubmitValues={handleEditSubmit}
            onCancel={() => setEditingDog(null)}
          />
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(managingDogId && activeManagingDog)}
        onClose={() => setManagingDogId(null)}
        title={activeManagingDog ? `Sub-breeds: ${activeManagingDog.name}` : "Manage Sub-breeds"}
        description="Add, rename, or delete individual sub-breeds."
      >
        {activeManagingDog ? <SubBreedManager dog={activeManagingDog} /> : null}
      </Dialog>

      <DeleteConfirmation
        open={Boolean(deletingDog)}
        title="Delete Dog Breed"
        itemName={deletingDog?.name ?? ""}
        isDeleting={isDeleting}
        onCancel={() => setDeletingDog(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
