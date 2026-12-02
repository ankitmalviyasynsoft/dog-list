"use client";

import { useRef, useState } from "react";
import { ArrowDownAZ, ArrowUpZA, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, type SelectOption } from "@/components/ui/select";
import type { SortField, SortOrder } from "@/features/dogs/types";

interface BreedSearchProps {
  search: string;
  sortBy: SortField;
  sortOrder: SortOrder;
  limit: number;
  onSearchChange: (value: string) => void;
  onSortChange: (sortBy: SortField, sortOrder: SortOrder) => void;
  onLimitChange: (limit: number) => void;
}

const SORT_OPTIONS: readonly SelectOption[] = [
  { value: "name", label: "Sort: Breed Name" },
  { value: "subBreedCount", label: "Sort: Sub-breed Count" },
  { value: "updatedAt", label: "Sort: Recently Updated" },
  { value: "createdAt", label: "Sort: Date Created" },
];

const LIMIT_OPTIONS: readonly SelectOption[] = [
  { value: "10", label: "10 / page" },
  { value: "20", label: "20 / page" },
  { value: "50", label: "50 / page" },
];

export function BreedSearch({
  search,
  sortBy,
  sortOrder,
  limit,
  onSearchChange,
  onSortChange,
  onLimitChange,
}: BreedSearchProps) {
  const [localSearch, setLocalSearch] = useState(search);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleInputChange(value: string) {
    setLocalSearch(value);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      onSearchChange(value.trim());
    }, 250);
  }

  function handleClear() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setLocalSearch("");
    onSearchChange("");
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Search breeds or sub-breeds"
          placeholder="Search breeds or sub-breeds (e.g. poodle, french, ibizan)..."
          value={localSearch}
          onChange={(e) => handleInputChange(e.target.value)}
          className="pl-9 pr-9"
        />
        {localSearch ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          ariaLabel="Sort by"
          value={sortBy}
          options={SORT_OPTIONS}
          onValueChange={(next) => onSortChange(next as SortField, sortOrder)}
        />

        <Button
          variant="outline"
          size="sm"
          onClick={() => onSortChange(sortBy, sortOrder === "asc" ? "desc" : "asc")}
          aria-label={`Toggle sort order, currently ${sortOrder === "asc" ? "ascending" : "descending"}`}
          className="h-9"
        >
          {sortOrder === "asc" ? (
            <>
              <ArrowDownAZ className="h-4 w-4" />
              <span>Asc</span>
            </>
          ) : (
            <>
              <ArrowUpZA className="h-4 w-4" />
              <span>Desc</span>
            </>
          )}
        </Button>

        <Select
          ariaLabel="Rows per page"
          value={String(limit)}
          options={LIMIT_OPTIONS}
          onValueChange={(next) => onLimitChange(Number(next))}
        />
      </div>
    </div>
  );
}
