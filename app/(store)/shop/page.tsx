import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
export const dynamic = "force-dynamic";
export default async function ShopPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string }> }) {
  const query = searchParams ? await searchParams : {};
  const q = query.q?.trim() ?? "";
  const selectedCategory = query.category ?? "";
  const [products, categories, featured] = await Promise.all([
    prisma.product.findMany({ where: { status: "ACTIVE", ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { shortDescription: { contains: q, mode: "insensitive" } }] } : {}), ...(selectedCategory ? { category: { slug: selectedCategory } } : {}) }, include: { category: true, inventory: true }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 48 }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findFirst({ where: { status: "ACTIVE", featured: true }, orderBy: { updatedAt: "desc" } }),
  ]);
  return <><section className="store-hero"><div className="store-hero-content"><div className="eyebrow">Curated antiques · New Delhi</div><h1>Objects with a past.<br />Made for your present.</h1><p>Considered finds with craft, character and a story worth keeping. Explore the Aurelia collection.</p><Link className="btn" href="#collection">Explore the collection</Link></div>{featured && <img className="store-hero-image" src={featured.imageUrl} alt={featured.name} />}</section><main className="store-container" id="collection"><div className="store-section-title"><div><div className="eyebrow">The Aurelia collection</div><h2>Find your forever piece</h2><p>{products.length} available pieces, each selected for its history and character.</p></div><form className="filter-row" action="/shop"><input className="search-input" name="q" defaultValue={q} placeholder="Search the collection…" /><select className="field-select" name="category" style={{ width: 200 }} defaultValue={selectedCategory}><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select><button className="btn btn-secondary btn-small" type="submit"><Search size={13} /> Search</button></form></div>{products.length === 0 ? <div className="empty-state panel"><strong>No pieces found</strong>Try another search or select a different category.</div> : <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>}</main></>;
}
