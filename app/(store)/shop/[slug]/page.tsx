import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import PurchaseForm from "@/components/PurchaseForm";
import ReviewForm from "@/components/ReviewForm";
import AddToCartButton from "@/components/AddToCartButton";
export const dynamic = "force-dynamic";
export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, user] = await Promise.all([
    prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      include: {
        category: true,
        collections: true,
        inventory: true,
        reviews: { where: { status: "APPROVED" }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 4 },
      },
    }),
    getCurrentUser(),
  ]);
  if (!product) notFound();
  const isCustomer = user?.role.code === "CUSTOMER" ? { name: user.name, phone: user.phone } : null;
  return <main className="store-container"><Link className="eyebrow" href="/shop"><ArrowLeft size={12} /> Back to the collection</Link><div className="product-detail"><div><img className="product-detail-image" src={product.imageUrl} alt={product.name} /><div className="callout" style={{ marginTop: 14 }}><strong><ShieldCheck size={15} /> Considered provenance</strong><span>Every Aurelia piece is individually inspected and comes with a condition note. Antique objects may show signs of age consistent with their history.</span></div></div><div className="product-detail-copy"><div className="eyebrow">{product.category.name} · {product.era}</div><h1>{product.name}</h1><p className="muted">{product.shortDescription}</p><div className="price">{formatINR(product.price)}</div><p>{product.description}</p><div className="spec-grid"><div><span>Origin</span><strong>{product.origin}</strong></div><div><span>Material</span><strong>{product.material}</strong></div><div><span>Condition</span><strong>{product.condition}</strong></div><div><span>Dimensions</span><strong>{product.dimensions ?? "Please enquire"}</strong></div></div><div className="notice"><Check size={14} /> {product.inventory && product.inventory.quantity > 0 ? `${product.inventory.quantity} available in the collection` : "Currently unavailable — enquiries welcome"}</div><div className="product-detail-actions"><AddToCartButton product={{ id: product.id, slug: product.slug, name: product.name, imageUrl: product.imageUrl, price: product.price.toNumber(), stock: product.inventory?.quantity ?? 0 }} /><span className="secondary-cell">or place an order directly</span></div><div style={{ marginTop: 20 }}><PurchaseForm productId={product.id} stock={product.inventory?.quantity ?? 0} customer={isCustomer} /></div>{product.collections.length > 0 && <p className="secondary-cell" style={{ marginTop: 16 }}>Collected in: {product.collections.map((collection) => collection.name).join(" · ")}</p>}{product.reviews.length > 0 && <section style={{ marginTop: 26 }}><h2>Collector notes</h2>{product.reviews.map((review) => <div className="callout" style={{ marginBottom: 9 }} key={review.id}><strong>{"★".repeat(review.rating)} · {review.title}</strong><span>{review.body}</span><div className="secondary-cell" style={{ marginTop: 5 }}>— {review.user.name}</div></div>)}</section>}{isCustomer && <section style={{ marginTop: 26 }}><ReviewForm productId={product.id} /></section>}</div></div></main>;
}
