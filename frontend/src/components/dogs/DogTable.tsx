"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, Layers, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { DogBreed, PaginationMeta } from "@/features/dogs/types";

interface DogTableProps {
  dogs: DogBreed[];
  meta?: PaginationMeta;
  isLoading: boolean;
  isFetching?: boolean;
  errorMessage?: string | null;
  isAdmin?: boolean;
  hasSearchFilter?: boolean;
  onRetry?: () => void;
  onResetSearch?: () => void;
  onPageChange: (page: number) => void;
  onEdit?: (dog: DogBreed) => void;
  onManageSubBreeds?: (dog: DogBreed) => void;
  onDelete?: (dog: DogBreed) => void;
}

export function DogTable({
  dogs,
  meta,
  isLoading,
  isFetching = false,
  errorMessage = null,
  isAdmin = false,
  hasSearchFilter = false,
  onRetry,
  onResetSearch,
  onPageChange,
  onEdit,
  onManageSubBreeds,
  onDelete,
}: DogTableProps) {
  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
        <div className="space-y-3 p-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-8 text-center"
      >
        <p className="text-sm font-medium text-destructive">{errorMessage}</p>
        {onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </Button>
        ) : null}
      </div>
    );
  }

  if (dogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card p-10 text-center">
        <p className="text-base font-medium text-card-foreground">No dog breeds found</p>
        <p className="text-sm text-muted-foreground">
          {hasSearchFilter
            ? "No breeds or sub-breeds matched your search query."
            : "The registry does not have any breeds yet."}
        </p>
        {hasSearchFilter && onResetSearch ? (
          <Button variant="outline" size="sm" onClick={onResetSearch}>
            Clear Search
          </Button>
        ) : null}
      </div>
    );
  }

  const page = meta?.page ?? 1;
  const limit = meta?.limit ?? 10;
  const total = meta?.total ?? dogs.length;
  const totalPages = meta?.totalPages ?? 1;
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Breed</th>
              <th className="px-4 py-3 font-semibold">Sub-breeds</th>
              <th className="px-4 py-3 font-semibold text-center">Count</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {dogs.map((dog) => (
              <tr key={dog._id} className="hover:bg-muted/40 transition-colors">
                <td className="px-4 py-3 font-medium text-card-foreground">
                  <Link
                    href={`/dogs/${dog._id}`}
                    className="capitalize hover:text-primary hover:underline underline-offset-4"
                  >
                    {dog.name}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {dog.subBreeds.length === 0 ? (
                    <span className="text-xs text-muted-foreground">None</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {dog.subBreeds.slice(0, 5).map((sub) => (
                        <Badge key={sub._id} variant="secondary" className="capitalize">
                          {sub.name}
                        </Badge>
                      ))}
                      {dog.subBreeds.length > 5 ? (
                        <Badge variant="outline">+{dog.subBreeds.length - 5} more</Badge>
                      ) : null}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-center text-muted-foreground tabular-nums">
                  {dog.subBreeds.length}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/dogs/${dog._id}`}>
                      <Button variant="ghost" size="sm" aria-label={`View ${dog.name}`}>
                        <Eye className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">View</span>
                      </Button>
                    </Link>

                    {isAdmin ? (
                      <>
                        {onManageSubBreeds ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onManageSubBreeds(dog)}
                            aria-label={`Manage sub-breeds for ${dog.name}`}
                          >
                            <Layers className="h-3.5 w-3.5" />
                            <span className="hidden md:inline">Sub-breeds</span>
                          </Button>
                        ) : null}
                        {onEdit ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(dog)}
                            aria-label={`Edit ${dog.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        ) : null}
                        {onDelete ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onDelete(dog)}
                            aria-label={`Delete ${dog.name}`}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground sm:flex-row">
        <div>
          Showing <span className="font-semibold text-foreground">{startItem}</span>–
          <span className="font-semibold text-foreground">{endItem}</span> of{" "}
          <span className="font-semibold text-foreground">{total}</span> breeds
          {isFetching ? <span className="ml-2 text-muted-foreground">Updating...</span> : null}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </Button>
          <span className="px-2 font-medium text-foreground tabular-nums">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
