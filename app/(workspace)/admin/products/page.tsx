import Link from "next/link";
import { ArrowUpRight, PackagePlus, Search, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";
import ProductCreateForm from "@/components/ProductCreateForm";
import ProductActions from "@/components/ProductActions";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string; status?: string }>;
}) {
  const user = await requirePermission("products:read");
  const canEdit = user.permissions.includes("products:write");
  const query = searchParams ? await searchParams : {};
  const q = query.q?.trim() ?? "";
  const status = query.status;
  const where = {
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { sku: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status &&
    ["ACTIVE", "DRAFT", "ARCHIVED", "OUT_OF_STOCK"].includes(status)
      ? { status: status as "ACTIVE" | "DRAFT" | "ARCHIVED" | "OUT_OF_STOCK" }
      : {}),
  };
  const [products, categories, total, featuredCount] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true, inventory: true, collections: true },
      orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
      take: 100,
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.count(),
    prisma.product.count({ where: { featured: true, status: "ACTIVE" } }),
  ]);

  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">The collection</div>
          <h1>Product catalogue</h1>
          <p>
            Manage the pieces, provenance and details collectors see in the
            shop.
          </p>
        </div>
        <div className="page-heading-actions">
          <span className="badge">
            <Sparkles size={12} /> {featuredCount} featured
          </span>
          <Link className="btn btn-secondary" href="/products">
            <ArrowUpRight size={14} /> Preview shop
          </Link>
        </div>
      </div>
      <div className="page-grid page-grid-wide">
        <section className="panel">
          <div className="table-toolbar">
            <div>
              <strong>{total} pieces</strong>
              <div className="muted">
                Showing {products.length} catalog records
              </div>
            </div>
            <form className="filter-row" action="/products">
              <input
                className="search-input"
                name="q"
                defaultValue={q}
                placeholder="Search name or SKU…"
              />
              <select
                className="field-select"
                style={{ width: 150 }}
                name="status"
                defaultValue={status ?? ""}
              >
                <option value="">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
                <option value="OUT_OF_STOCK">Out of stock</option>
                <option value="ARCHIVED">Archived</option>
              </select>
              <button className="btn btn-secondary btn-small" type="submit">
                <Search size={13} /> Filter
              </button>
            </form>
          </div>
          {products.length === 0 ? (
            <div className="empty-state">
              <strong>No pieces found</strong>Try another search or create a
              draft product.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Piece</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="stat-row">
                          <img
                            className="product-thumb"
                            src={product.imageUrl}
                            alt=""
                          />
                          <div>
                            <div className="primary-cell">{product.name}</div>
                            <div className="secondary-cell">
                              {product.sku} · {product.era}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{product.category.name}</td>
                      <td className="primary-cell">
                        {formatINR(product.price)}
                      </td>
                      <td>
                        {product.inventory?.quantity ?? 0}{" "}
                        <span className="secondary-cell">in stock</span>
                      </td>
                      <td>
                        <span
                          className={`status-pill status-${product.status.toLowerCase()}`}
                        >
                          {product.status.replaceAll("_", " ").toLowerCase()}
                        </span>
                      </td>
                      <td>
                        {canEdit ? (
                          <ProductActions
                            id={product.id}
                            status={product.status}
                            featured={product.featured}
                          />
                        ) : (
                          <span className="muted">View only</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        {canEdit && (
          <aside className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Quick action</div>
                <h2 className="panel-title">
                  <PackagePlus size={15} /> Add a piece
                </h2>
              </div>
            </div>
            <div className="panel-body">
              <div className="callout" style={{ marginBottom: 16 }}>
                <strong>Start with a draft</strong>Draft products stay out of
                the public shop until a product manager publishes them.
              </div>
              <ProductCreateForm categories={categories} />
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
