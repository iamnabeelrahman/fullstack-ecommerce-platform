import type { Metadata } from "next";
import ProductBrowse from "@/components/ProductBrowse";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shop Antiques",
  description:
    "Explore antique furniture, lighting, art and collectible objects from Aurelia Antiques.",
};
type ProductsPageProps = {
  searchParams: Promise<{
    q?: string;
    category?: string;
    collection?: string;
    sort?: string;
    featured?: string;
    page?: string;
  }>;
};
export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const curated = params.featured === "true";
  return (
    <ProductBrowse
      q={params.q}
      categorySlug={params.category}
      collectionSlug={params.collection}
      sort={params.sort}
      page={params.page}
      featuredOnly={curated}
      heading={curated ? "Curated antique pieces" : "Find your forever piece"}
      eyebrow={curated ? "Chosen by our curators" : "The Aurelia collection"}
      action="/products"
    />
  );
}
