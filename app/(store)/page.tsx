import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpenText,
  Compass,
  PackageCheck,
  Search,
  Sparkles,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Aurelia Antiques — Objects with a past, made for your present",
  description:
    "Discover a considered collection of antique furniture, art, lighting and rare decorative objects, each selected for its history and character.",
  openGraph: {
    type: "website",
    title: "Aurelia Antiques — Objects with a past",
    description:
      "A considered collection of antiques and objects with a story.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aurelia Antiques",
    description:
      "A considered collection of antiques and objects with a story.",
  },
};

async function getTrendingProducts() {
  const sales = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: {
      order: { status: { notIn: ["CANCELLED", "REFUNDED"] } },
      product: { status: "ACTIVE" },
    },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 4,
  });
  const ids = sales.map((row) => row.productId);
  if (!ids.length)
    return prisma.product.findMany({
      where: { status: "ACTIVE", featured: true },
      include: { category: true, inventory: true },
      orderBy: { updatedAt: "desc" },
      take: 4,
    });
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, status: "ACTIVE" },
    include: { category: true, inventory: true },
  });
  const byId = new Map(products.map((product) => [product.id, product]));
  return ids
    .map((id) => byId.get(id))
    .filter((product): product is NonNullable<typeof product> => !!product);
}

export default async function StorefrontHomePage() {
  const [
    categories,
    collections,
    featured,
    trending,
    arrivals,
    rarePiece,
    productCount,
  ] = await Promise.all([
    prisma.category.findMany({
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
      take: 8,
    }),
    prisma.collection.findMany({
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
      take: 4,
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE", featured: true },
      include: { category: true, inventory: true },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
    getTrendingProducts(),
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: { category: true, inventory: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.product.findFirst({
      where: { status: "ACTIVE" },
      include: { category: true, inventory: true },
      orderBy: [{ price: "desc" }, { updatedAt: "desc" }],
    }),
    prisma.product.count({ where: { status: "ACTIVE" } }),
  ]);
  const heroProduct = featured[0] ?? arrivals[0] ?? rarePiece;

  return (
    <main className="market-home">
      <section
        className="market-hero"
        style={
          heroProduct
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(27,25,21,.79) 0%, rgba(27,25,21,.52) 44%, rgba(27,25,21,.12) 100%), url('${heroProduct.imageUrl}')`,
              }
            : undefined
        }
      >
        <div className="market-hero-inner">
          <div className="market-hero-copy">
            <div className="market-kicker">
              <span /> A considered antique marketplace
            </div>
            <h1>
              Let the past
              <br />
              <em>find its place.</em>
            </h1>
            <p>
              Singular objects, selected for the life they have lived — and the
              one they are about to join.
            </p>
            <div className="market-hero-actions">
              <Link className="btn market-hero-button" href="/products">
                Explore the collection <ArrowRight size={15} />
              </Link>
              <Link className="market-hero-textlink" href="/categories">
                Browse by category
              </Link>
            </div>
            <form className="hero-search" action="/search">
              <Search size={17} />
              <input
                aria-label="Search antiques"
                name="q"
                placeholder="Search furniture, lighting, art & more"
              />
              <button type="submit">Find a piece</button>
            </form>
          </div>
          {heroProduct && (
            <Link
              className="hero-piece-note"
              href={`/products/${heroProduct.slug}`}
            >
              <span className="eyebrow">Aurelia pick</span>
              <strong>{heroProduct.name}</strong>
              <span>
                {heroProduct.era} · {heroProduct.origin}
              </span>
              <span className="hero-piece-link">
                Discover the story <ArrowUpRight size={13} />
              </span>
            </Link>
          )}
        </div>
        <div className="hero-index">
          <span>01</span>
          <i /> OBJECTS WITH A PAST
        </div>
      </section>

      <div className="market-trustbar">
        <div>
          <BadgeCheck size={18} />
          <span>
            <strong>Individually considered</strong>
            <small>Selected for craft and character</small>
          </span>
        </div>
        <div>
          <BookOpenText size={18} />
          <span>
            <strong>Honest condition notes</strong>
            <small>Know the details before you choose</small>
          </span>
        </div>
        <div>
          <PackageCheck size={18} />
          <span>
            <strong>Prepared with care</strong>
            <small>Thoughtful handling for every piece</small>
          </span>
        </div>
        <div>
          <Compass size={18} />
          <span>
            <strong>Personal guidance</strong>
            <small>Our team is here to help you look closer</small>
          </span>
        </div>
      </div>

      <div className="market-content">
        <section className="market-section category-section">
          <div className="market-section-heading">
            <div>
              <div className="eyebrow">Start somewhere special</div>
              <h2>Browse the collection</h2>
              <p>Find a piece by the way it catches your eye.</p>
            </div>
            <Link className="market-underlink" href="/categories">
              All categories <ArrowRight size={14} />
            </Link>
          </div>
          <div className="category-tiles">
            {categories.map((category, index) => (
              <Link
                className={`category-tile category-tile-${index % 4}`}
                href={`/categories/${category.slug}`}
                key={category.id}
              >
                <span
                  className="category-tile-image"
                  style={
                    category.products[0]
                      ? {
                          backgroundImage: `url('${category.products[0].imageUrl}')`,
                        }
                      : undefined
                  }
                />
                <span className="category-tile-shade" />
                <span className="category-tile-text">
                  <strong>{category.name}</strong>
                  <small>{category._count.products} pieces</small>
                </span>
                <ArrowUpRight className="category-tile-arrow" size={16} />
              </Link>
            ))}
          </div>
        </section>

        {collections.length > 0 && (
          <section className="market-section collection-section">
            <div className="market-section-heading">
              <div>
                <div className="eyebrow">Collected by feeling</div>
                <h2>Explore our edits</h2>
                <p>Thoughtful groupings for the curious collector.</p>
              </div>
              <Link className="market-underlink" href="/products">
                See every piece <ArrowRight size={14} />
              </Link>
            </div>
            <div className="collection-edits">
              {collections.map((collection, index) => (
                <Link
                  className={`collection-edit collection-edit-${index}`}
                  href={`/products?collection=${collection.slug}`}
                  key={collection.id}
                >
                  <span
                    className="collection-edit-image"
                    style={
                      collection.products[0]
                        ? {
                            backgroundImage: `url('${collection.products[0].imageUrl}')`,
                          }
                        : undefined
                    }
                  />
                  <span className="collection-edit-copy">
                    <span className="eyebrow">The Aurelia edit</span>
                    <strong>{collection.name}</strong>
                    <small>
                      {collection.description ??
                        `${collection._count.products} selected objects`}
                    </small>
                    <span className="collection-cta">
                      Explore edit <ArrowRight size={13} />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {trending.length > 0 && (
          <section className="market-section">
            <div className="market-section-heading">
              <div>
                <div className="eyebrow">In good company</div>
                <h2>Pieces collectors are finding</h2>
                <p>Popular discoveries from the Aurelia collection.</p>
              </div>
              <Link className="market-underlink" href="/products?sort=popular">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div className="product-grid market-product-grid">
              {trending.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <section className="market-section featured-section">
            <div className="market-section-heading">
              <div>
                <div className="eyebrow">Chosen by our curators</div>
                <h2>Objects worth keeping</h2>
                <p>
                  Distinctive finds with thoughtful provenance and enduring
                  presence.
                </p>
              </div>
              <Link className="market-underlink" href="/products?featured=true">
                All curated pieces <ArrowRight size={14} />
              </Link>
            </div>
            <div className="product-grid market-product-grid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {rarePiece && (
          <section className="rare-feature">
            <div
              className="rare-feature-image"
              style={{ backgroundImage: `url('${rarePiece.imageUrl}')` }}
            />
            <div className="rare-feature-copy">
              <div className="eyebrow">
                <Sparkles size={13} /> A rare find
              </div>
              <h2>
                History, held
                <br />
                in the details.
              </h2>
              <p>
                {rarePiece.shortDescription} Every piece is individually
                described, with its period, origin and condition set out for the
                next custodian.
              </p>
              <div className="rare-piece-meta">
                <span>{rarePiece.era}</span>
                <i /> <span>{rarePiece.origin}</span>
                <i /> <span>{rarePiece.material}</span>
              </div>
              <Link
                className="btn rare-feature-button"
                href={`/products/${rarePiece.slug}`}
              >
                Discover this piece <ArrowRight size={14} />
              </Link>
            </div>
          </section>
        )}

        {arrivals.length > 0 && (
          <section className="market-section arrivals-section">
            <div className="market-section-heading">
              <div>
                <div className="eyebrow">Fresh from the finds room</div>
                <h2>Recently added</h2>
                <p>Newly catalogued pieces, ready for a new story.</p>
              </div>
              <Link className="market-underlink" href="/products?sort=newest">
                See all {productCount} available pieces <ArrowRight size={14} />
              </Link>
            </div>
            <div className="product-grid market-product-grid">
              {arrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        <section className="market-promise">
          <div className="promise-mark">A</div>
          <div>
            <div className="eyebrow">The Aurelia promise</div>
            <h2>Old soul. New story.</h2>
            <p>
              We believe a good antique is more than decoration. It carries the
              hand of its maker, the place it came from and the quiet marks of a
              life well lived. Our job is to help you find the one that feels
              like yours.
            </p>
            <Link className="market-underlink" href="/about">
              A little about Aurelia <ArrowRight size={14} />
            </Link>
          </div>
          <div className="promise-stamp">
            SELECTED
            <br />
            WITH CARE
            <br />
            <span>✳</span>
          </div>
        </section>
      </div>
    </main>
  );
}
