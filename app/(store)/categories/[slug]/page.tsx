import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductBrowse from "@/components/ProductBrowse";

export const dynamic = "force-dynamic";
type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; page?: string }>;
};
export async function generateMetadata({
  params,
}: Pick<PageProps, "params">): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });
  return category
    ? {
        title: `${category.name} Antiques`,
        description:
          category.description ??
          `Explore antique ${category.name.toLowerCase()} selected by Aurelia.`,
      }
    : { title: "Category not found" };
}
export default async function CategoryPage({
  params,
  searchParams,
}: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });
  if (!category) notFound();
  return (
    <ProductBrowse
      categorySlug={slug}
      sort={query.sort}
      page={query.page}
      heading={category.name}
      eyebrow="Browse the category"
      description={
        category.description ??
        `Discover antique ${category.name.toLowerCase()} from the Aurelia collection.`
      }
      action={`/categories/${slug}`}
      showCategoryFilter={false}
    />
  );
}
