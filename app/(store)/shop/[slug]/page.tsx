import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import ReviewForm from "@/components/ReviewForm";
import AddToCartButton from "@/components/AddToCartButton";

type ProductPageProps = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    select: {
      name: true,
      shortDescription: true,
      imageUrl: true,
      era: true,
      origin: true,
    },
  });
  if (!product) return { title: "Antique piece not found" };
  return {
    title: `${product.name} | Aurelia Antiques`,
    description:
      `${product.shortDescription} ${product.era}, ${product.origin}.`.slice(
        0,
        160,
      ),
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description: product.shortDescription,
      images: [{ url: product.imageUrl, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, user] = await Promise.all([
    prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      include: {
        category: true,
        collections: true,
        inventory: true,
        reviews: {
          where: { status: "APPROVED" },
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
          take: 4,
        },
      },
    }),
    getCurrentUser(),
  ]);
  if (!product) notFound();
  const isCustomer = user?.role.code === "CUSTOMER";
  const stock = Math.max(
    0,
    (product.inventory?.quantity ?? 0) - (product.inventory?.reserved ?? 0),
  );
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: [product.imageUrl],
    description: product.shortDescription,
    sku: product.sku,
    category: product.category.name,
    brand: { "@type": "Brand", name: "Aurelia Antiques" },
    itemCondition: "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      price: product.price.toString(),
      priceCurrency: "INR",
      availability:
        stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };
  return (
    <main className="market-product-detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema).replace(/</g, "\\u003c"),
        }}
      />
      <div className="product-breadcrumb">
        <Link href="/products">
          <ArrowLeft size={13} /> The collection
        </Link>
        <span>/</span>
        <Link href={`/categories/${product.category.slug}`}>
          {product.category.name}
        </Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>
      <div className="product-detail product-detail-market">
        <div className="product-gallery">
          <img
            className="product-detail-image"
            src={product.imageUrl}
            alt={product.name}
          />
          <div className="gallery-caption">
            <span>
              <ShieldCheck size={15} /> Individually considered
            </span>
            <span>From the Aurelia collection</span>
          </div>
        </div>
        <div className="product-detail-copy product-detail-market-copy">
          <div className="eyebrow">
            {product.category.name} <span>·</span> {product.era}
          </div>
          <h1>{product.name}</h1>
          <p className="product-subtitle">{product.shortDescription}</p>
          <div className="price">{formatINR(product.price)}</div>
          <p className="product-description">{product.description}</p>
          <div className="product-detail-facts">
            <div>
              <span>Period</span>
              <strong>{product.era}</strong>
            </div>
            <div>
              <span>Origin</span>
              <strong>{product.origin}</strong>
            </div>
            <div>
              <span>Material</span>
              <strong>{product.material}</strong>
            </div>
            <div>
              <span>Condition</span>
              <strong>{product.condition}</strong>
            </div>
            <div className="fact-wide">
              <span>Dimensions</span>
              <strong>
                {product.dimensions ?? "Please enquire for dimensions"}
              </strong>
            </div>
          </div>
          <div className="stock-notice">
            <Check size={15} />{" "}
            {stock > 0
              ? `${stock} ${stock === 1 ? "piece" : "pieces"} available`
              : "Currently unavailable — ask us about similar finds"}
          </div>
          <div className="product-detail-actions">
            <AddToCartButton
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                imageUrl: product.imageUrl,
                price: product.price.toNumber(),
                stock,
              }}
            />
            <Link className="btn btn-market-outline" href="/cart">
              View basket <ArrowRight size={14} />
            </Link>
          </div>
          <div className="product-assurance">
            <div>
              <ShieldCheck size={16} />
              <span>
                <strong>Condition described honestly</strong>
                <small>Age and wear are part of an antique’s story.</small>
              </span>
            </div>
            <div>
              <PackageCareIcon />
              <span>
                <strong>Prepared with care</strong>
                <small>
                  Questions about delivery?{" "}
                  <Link href="/shipping">Read our shipping notes.</Link>
                </small>
              </span>
            </div>
            <div>
              <span className="assurance-letter">A</span>
              <span>
                <strong>Personal service</strong>
                <small>
                  <Link href="/contact">
                    Ask us for more details or a viewing.
                  </Link>
                </small>
              </span>
            </div>
          </div>
          {product.collections.length > 0 && (
            <p className="product-collection-note">
              In the edit:{" "}
              {product.collections.map((collection) => (
                <Link
                  href={`/products?collection=${collection.slug}`}
                  key={collection.id}
                >
                  {collection.name}
                </Link>
              ))}
            </p>
          )}
          {product.reviews.length > 0 && (
            <section className="market-reviews">
              <h2>Collector notes</h2>
              {product.reviews.map((review) => (
                <article className="market-review" key={review.id}>
                  <strong>
                    {"★".repeat(review.rating)} · {review.title}
                  </strong>
                  <p>{review.body}</p>
                  <small>— {review.user.name}</small>
                </article>
              ))}
            </section>
          )}
          {isCustomer && (
            <section className="market-review-form">
              <ReviewForm productId={product.id} />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

function PackageCareIcon() {
  return <span className="package-care-icon">✳</span>;
}
