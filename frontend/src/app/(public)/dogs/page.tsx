import { PublicCatalogClient } from "@/components/dogs/PublicCatalogClient";

export default function DogsCatalogPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dog Breeds Catalog</h1>
        <p className="text-sm text-muted-foreground">
          Browse all registered breeds and their sub-breeds. Sign in as admin to edit.
        </p>
      </div>

      <PublicCatalogClient />
    </div>
  );
}
