import type { Metadata } from "next";
import ProductBrowse from "@/components/ProductBrowse";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Search the Collection",
  description:
    "Search Aurelia's curated antique collection by name, period, origin, material and more.",
  robots: { index: false, follow: true },
};
type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
};
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  return (
    <ProductBrowse
      q={params.q}
      categorySlug={params.category}
      sort={params.sort}
      page={params.page}
      heading={
        params.q
          ? `Search results for “${params.q.slice(0, 100)}”`
          : "Search the collection"
      }
      eyebrow="Find a piece"
      description="Search product names, periods, origins, materials and descriptions."
      action="/search"
    />
  );
}
