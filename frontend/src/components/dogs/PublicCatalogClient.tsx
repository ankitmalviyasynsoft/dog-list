"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { BreedSearch } from "@/components/dogs/BreedSearch";
import { DogTable } from "@/components/dogs/DogTable";
import { Button } from "@/components/ui/button";
import { useGetMeQuery } from "@/services/auth.service";
import { useGetDogsQuery } from "@/services/dogs.service";
import { resetFilters, setLimit, setPage, setSearch, setSort } from "@/features/dogs/dogsSlice";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { extractApiErrorMessage } from "@/lib/apiError";

export function PublicCatalogClient() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.dogsFilters);

  const { data: meData, isError: isAuthError } = useGetMeQuery();
  const isAdmin = !isAuthError && meData?.data.user.role === "admin";

  const { data, isLoading, isFetching, isError, error, refetch } = useGetDogsQuery(filters);

  const dogs = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="rounded-full border border-border bg-card px-3 py-1 font-medium text-card-foreground">
            <span className="font-semibold text-primary">{meta?.totalBreeds ?? "—"}</span> Total
            Breeds
          </span>
          <span className="rounded-full border border-border bg-card px-3 py-1 font-medium text-card-foreground">
            <span className="font-semibold text-primary">{meta?.totalSubBreeds ?? "—"}</span> Total
            Sub-breeds
          </span>
        </div>

        {isAdmin ? (
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Manage in Dashboard</span>
            </Button>
          </Link>
        ) : null}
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
        isLoading={isLoading}
        isFetching={isFetching}
        errorMessage={isError ? extractApiErrorMessage(error, "Failed to load dog breeds") : null}
        isAdmin={false}
        hasSearchFilter={filters.search.length > 0}
        onRetry={() => void refetch()}
        onResetSearch={() => dispatch(resetFilters())}
        onPageChange={(page) => dispatch(setPage(page))}
      />
    </div>
  );
}
