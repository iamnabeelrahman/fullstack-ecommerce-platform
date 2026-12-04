import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";

type BrowseProps = {
  q?: string;
  categorySlug?: string;
  collectionSlug?: string;
  sort?: string;
  page?: string;
  featuredOnly?: boolean;
  heading?: string;
  eyebrow?: string;
  description?: string;
  action?: string;
  showCategoryFilter?: boolean;
};
const pageSize = 24;
const supportedSorts = ["newest", "featured", "popular", "price-low", "price-high"] as const;
type SortKey = typeof supportedSorts[number];

export default async function ProductBrowse({
  q = "", categorySlug = "", collectionSlug = "", sort = "newest", page: pageParam = "1", featuredOnly = false,
  heading = "Find your forever piece", eyebrow = "The Aurelia collection",
  description = "One-of-a-kind objects, selected for their history and character.", action = "/products", showCategoryFilter = true,
}: BrowseProps) {
  const normalizedQuery = q.trim().slice(0, 100);
  const safeSort: SortKey = supportedSorts.includes(sort as SortKey) ? sort as SortKey : "newest";
  const where = {
    status: "ACTIVE" as const,
    ...(featuredOnly ? { featured: true } : {}),
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(collectionSlug ? { collections: { some: { slug: collectionSlug } } } : {}),
    ...(normalizedQuery ? { OR: [
      { name: { contains: normalizedQuery, mode: "insensitive" as const } },
      { shortDescription: { contains: normalizedQuery, mode: "insensitive" as const } },
      { description: { contains: normalizedQuery, mode: "insensitive" as const } },
      { sku: { contains: normalizedQuery, mode: "insensitive" as const } },
      { era: { contains: normalizedQuery, mode: "insensitive" as const } },
      { origin: { contains: normalizedQuery, mode: "insensitive" as const } },
      { material: { contains: normalizedQuery, mode: "insensitive" as const } },
    ] } : {}),
  };
  const orderBy = safeSort === "price-low"
    ? [{ price: "asc" as const }]
    : safeSort === "price-high"
      ? [{ price: "desc" as const }]
      : safeSort === "popular"
        ? [{ orderItems: { _count: "desc" as const } }, { featured: "desc" as const }, { createdAt: "desc" as const }]
        : safeSort === "featured" || featuredOnly
          ? [{ featured: "desc" as const }, { updatedAt: "desc" as const }]
          : [{ createdAt: "desc" as const }];
  const [count, categories] = await Promise.all([
    prisma.product.count({ where }),
    showCategoryFilter ? prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }) : Promise.resolve([]),
  ]);
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const requestedPage = Number.parseInt(pageParam, 10);
  const currentPage = Number.isFinite(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1;
  const products = await prisma.product.findMany({ where, include: { category: true, inventory: true }, orderBy, skip: (currentPage - 1) * pageSize, take: pageSize });

  const pageHref = (pageNumber: number) => {
    const params = new URLSearchParams();
    if (normalizedQuery) params.set("q", normalizedQuery);
    if (categorySlug && showCategoryFilter) params.set("category", categorySlug);
    if (collectionSlug) params.set("collection", collectionSlug);
    if (featuredOnly) params.set("featured", "true");
    if (safeSort !== "newest") params.set("sort", safeSort);
    params.set("page", String(pageNumber));
    return `${action}?${params.toString()}`;
  };

  return <main className="market-browse">
    <div className="market-browse-intro"><div className="eyebrow">{eyebrow}</div><h1>{heading}</h1><p>{description}</p></div>
    <div className="browse-toolbar"><div className="browse-result-count">{count} {count === 1 ? "piece" : "pieces"}{normalizedQuery && <> matching <strong>“{normalizedQuery}”</strong></>}</div><form className="browse-filters" action={action}>
      {normalizedQuery && <input type="hidden" name="q" value={normalizedQuery} />}
      {collectionSlug && <input type="hidden" name="collection" value={collectionSlug} />}
      {featuredOnly && <input type="hidden" name="featured" value="true" />}
      <label className="browse-select-label"><SlidersHorizontal size={14} /><span className="sr-only">Sort and filter products</span>
        {showCategoryFilter && <select name="category" aria-label="Filter by category" defaultValue={categorySlug}><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select>}
        <select name="sort" aria-label="Sort products" defaultValue={safeSort}><option value="newest">Recently added</option><option value="featured">Curator picks</option><option value="popular">Most collected</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select>
      </label><button className="browse-filter-button" type="submit">Apply</button>
    </form></div>
    {products.length ? <div className="product-grid market-product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="market-empty"><Search size={20} /><strong>No pieces found just yet.</strong><span>Try a different search or browse the full collection.</span><Link className="market-underlink" href="/products">Clear filters <span aria-hidden="true">→</span></Link></div>}
    {totalPages > 1 && <nav className="browse-pagination" aria-label="Product pages">{currentPage > 1 ? <Link href={pageHref(currentPage - 1)} rel="prev">← Previous</Link> : <span className="pagination-disabled">← Previous</span>}<span>Page {currentPage} of {totalPages}</span>{currentPage < totalPages ? <Link href={pageHref(currentPage + 1)} rel="next">Next →</Link> : <span className="pagination-disabled">Next →</span>}</nav>}
  </main>;
}
