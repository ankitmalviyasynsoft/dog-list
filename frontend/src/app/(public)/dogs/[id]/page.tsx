import { BreedDetailClient } from "@/components/dogs/BreedDetailClient";

export default async function BreedDetailPage({ params }: PageProps<"/dogs/[id]">) {
  const { id } = await params;
  return <BreedDetailClient id={id} />;
}
