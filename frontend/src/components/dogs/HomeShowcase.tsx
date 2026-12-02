"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  Database,
  Dog,
  Layers,
  LayoutDashboard,
  Lock,
  Search,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetMeQuery } from "@/services/auth.service";
import { useGetDogsQuery } from "@/services/dogs.service";
import { resetFilters, setSearch } from "@/features/dogs/dogsSlice";
import { useAppDispatch } from "@/hooks/useAppStore";

const QUICK_EXPLORE_BREEDS = [
  "terrier",
  "spaniel",
  "hound",
  "retriever",
  "poodle",
  "bulldog",
  "pug",
  "husky",
] as const;

export function HomeShowcase() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [heroQuery, setHeroQuery] = useState("");

  const { data: meData, isError: isAuthError } = useGetMeQuery();
  const user = !isAuthError ? meData?.data.user : undefined;

  const { data: dogsData, isLoading } = useGetDogsQuery({
    page: 1,
    limit: 6,
    sortBy: "subBreedCount",
    sortOrder: "desc",
  });

  const meta = dogsData?.meta;
  const topBreeds = dogsData?.data.slice(0, 5) ?? [];

  function handleHeroSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = heroQuery.trim();
    if (trimmed) {
      dispatch(setSearch(trimmed));
    } else {
      dispatch(resetFilters());
    }
    router.push("/dogs");
  }

  function handleQuickExplore(breedName: string) {
    dispatch(setSearch(breedName));
    router.push("/dogs");
  }

  return (
    <div className="space-y-10 py-2">
      <section className="relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-xs sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-chart-1/10"
        />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <span className="h-2 w-2 rounded-full bg-primary" />
              <span>Live MongoDB Registry</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-card-foreground sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
              Explore &amp; Manage Every Dog Breed in One Place
            </h1>

            <p className="max-w-xl text-base text-muted-foreground">
              Browse the curated dog breed and sub-breed directory, filter instantly across
              categories, or sign in as an administrator to create, update, and curate records
              with persistent MongoDB storage.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search breeds from home"
                  placeholder="Search a breed or sub-breed (e.g. poodle, french, ibizan)..."
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  className="h-10 pl-9"
                />
              </div>
              <Button type="submit" size="lg">
                <span>Search Catalog</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dogs"
                onClick={() => {
                  dispatch(resetFilters());
                }}
              >
                <Button variant="outline">
                  <Dog className="h-4 w-4" />
                  <span>Browse Full Catalog</span>
                </Button>
              </Link>

              {user ? (
                <Link href="/dashboard">
                  <Button variant="secondary">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Open Dashboard</span>
                  </Button>
                </Link>
              ) : (
                <Link href="/login">
                  <Button variant="ghost">
                    <Lock className="h-4 w-4" />
                    <span>Admin Sign In</span>
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="bg-background/80 backdrop-blur-xs">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Live Registry Snapshot</CardTitle>
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <CardDescription>Real-time counts &amp; top diverse breeds</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border bg-card p-3">
                    <p className="text-xs font-medium text-muted-foreground">Total Breeds</p>
                    {isLoading ? (
                      <Skeleton className="mt-1 h-8 w-16" />
                    ) : (
                      <p className="mt-1 text-2xl font-bold text-primary tabular-nums">
                        {meta?.totalBreeds ?? "—"}
                      </p>
                    )}
                  </div>
                  <div className="rounded-lg border border-border bg-card p-3">
                    <p className="text-xs font-medium text-muted-foreground">Total Sub-breeds</p>
                    {isLoading ? (
                      <Skeleton className="mt-1 h-8 w-16" />
                    ) : (
                      <p className="mt-1 text-2xl font-bold text-primary tabular-nums">
                        {meta?.totalSubBreeds ?? "—"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Most Diverse Breeds
                  </p>
                  {isLoading ? (
                    <div className="space-y-2">
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <Skeleton key={idx} className="h-9 w-full" />
                      ))}
                    </div>
                  ) : topBreeds.length === 0 ? (
                    <p className="rounded-md border border-dashed border-border p-3 text-xs text-muted-foreground">
                      No breeds available yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                      {topBreeds.map((breed) => (
                        <li key={breed._id}>
                          <Link
                            href={`/dogs/${breed._id}`}
                            className="flex items-center justify-between px-3 py-2 text-sm transition-colors hover:bg-accent"
                          >
                            <span className="font-medium capitalize text-card-foreground">
                              {breed.name}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Badge variant="secondary" className="tabular-nums">
                                {breed.subBreeds.length} sub
                              </Badge>
                              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Quick Explore Popular Breeds
          </h2>
          <Link
            href="/dogs"
            onClick={() => dispatch(resetFilters())}
            className="text-xs font-medium text-primary hover:underline underline-offset-4"
          >
            View all breeds
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_EXPLORE_BREEDS.map((breed) => (
            <Button
              key={breed}
              variant="outline"
              size="sm"
              onClick={() => handleQuickExplore(breed)}
              className="capitalize hover:border-primary/50 hover:text-primary"
            >
              {breed}
            </Button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="transition-colors hover:border-primary/40">
          <CardHeader>
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Search className="h-4 w-4" />
            </div>
            <CardTitle>Server-Side Search &amp; Sort</CardTitle>
            <CardDescription>
              Query breeds and sub-breeds with indexed filtering, sort columns, and pagination.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Handles regex escaping and bounded page sizes to keep responses crisp as data grows.
          </CardContent>
        </Card>

        <Card className="transition-colors hover:border-primary/40">
          <CardHeader>
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Layers className="h-4 w-4" />
            </div>
            <CardTitle>Full Breed &amp; Sub-Breed Tree</CardTitle>
            <CardDescription>
              Inspect, add, rename, or remove sub-breeds independently per parent breed.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Enforces case-insensitive uniqueness per breed while allowing shared sub-breed names
            across different breeds.
          </CardContent>
        </Card>

        <Card className="transition-colors hover:border-primary/40">
          <CardHeader>
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Database className="h-4 w-4" />
            </div>
            <CardTitle>Persistent &amp; Protected</CardTitle>
            <CardDescription>
              Changes survive refreshes and restarts in MongoDB, guarded by JWT &amp; CSRF checks.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Public read access for browsing; HttpOnly cookie admin authorization for all mutations.
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
