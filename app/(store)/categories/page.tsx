import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Browse Antique Categories",
  description:
    "Browse antique furniture, art, lighting, ceramics, textiles and more from Aurelia's considered collection.",
};
export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { products: { some: { status: "ACTIVE" } } },
    include: {
      _count: { select: { products: { where: { status: "ACTIVE" } } } },
      products: {
        where: { status: "ACTIVE" },
        orderBy: { featured: "desc" },
        take: 1,
        select: { imageUrl: true },
      },
    },
    orderBy: { name: "asc" },
  });
  return (
    <main className="market-browse categories-page">
      <div className="market-browse-intro">
        <div className="eyebrow">Look closer</div>
        <h1>Browse by category</h1>
        <p>
          From a room-defining cabinet to a small object with a story, discover
          the collection by discipline.
        </p>
      </div>
      <div className="category-directory">
        {categories.map((category, index) => (
          <Link
            className={`category-directory-card category-tile-${index % 4}`}
            href={`/categories/${category.slug}`}
            key={category.id}
          >
            <span
              className="category-directory-image"
              style={
                category.products[0]
                  ? {
                      backgroundImage: `url('${category.products[0].imageUrl}')`,
                    }
                  : undefined
              }
            />
            <span className="category-directory-copy">
              <span className="eyebrow">
                {String(index + 1).padStart(2, "0")} · Aurelia collection
              </span>
              <strong>{category.name}</strong>
              <span>
                {category.description ??
                  "Objects selected for craft, history and enduring character."}
              </span>
              <small>
                {category._count.products} available pieces{" "}
                <ArrowUpRight size={13} />
              </small>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
