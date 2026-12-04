import Link from "next/link";
import { ArrowRight, PackageCheck, ShoppingBag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
import { requireCustomer } from "@/lib/page-auth";
export const dynamic = "force-dynamic";
export default async function AccountPage() {
  const user = await requireCustomer("/account");
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      include: { items: { include: { product: true } }, payment: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.order.count({ where: { userId: user.id } }),
  ]);
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">A personal collection</div>
          <h1>Welcome, {user.name.split(" ")[0]}.</h1>
          <p>Your collection, order history and notes from our team.</p>
        </div>
        <Link className="btn btn-secondary" href="/products">
          <ShoppingBag size={14} /> Browse the collection
        </Link>
      </div>
      <section className="metric-grid account-metrics">
        <article className="panel metric-card">
          <div className="metric-top">
            Your orders
            <span className="metric-icon">
              <ShoppingBag size={15} />
            </span>
          </div>
          <div className="metric-value">{total}</div>
          <div className="metric-foot">Placed through your account</div>
        </article>
        <article className="panel metric-card">
          <div className="metric-top">
            Recently collected
            <span className="metric-icon">
              <PackageCheck size={15} />
            </span>
          </div>
          <div className="metric-value">
            {orders.filter((order) => order.status === "DELIVERED").length}
          </div>
          <div className="metric-foot">Delivered pieces in recent orders</div>
        </article>
      </section>
      <section className="panel">
        <div className="panel-head">
          <div>
            <div className="eyebrow">Your collection</div>
            <h2 className="panel-title">Recent orders</h2>
          </div>
          <Link className="text-link" href="/account/orders">
            Full history <ArrowRight size={13} />
          </Link>
        </div>
        {orders.length === 0 ? (
          <div className="empty-state">
            <strong>Your story starts here</strong>When you find a piece to
            keep, your orders will appear here.
          </div>
        ) : (
          orders.map((order) => (
            <div className="customer-order-card" key={order.id}>
              <div>
                <div className="primary-cell">{order.orderNumber}</div>
                <div className="secondary-cell">
                  {order.items.map((item) => item.product.name).join(" · ")}
                </div>
              </div>
              <div>
                <span
                  className={`status-pill status-${order.status.toLowerCase()}`}
                >
                  {order.status.toLowerCase()}
                </span>
                <div
                  className="secondary-cell"
                  style={{ textAlign: "right", marginTop: 5 }}
                >
                  {formatDate(order.createdAt)}
                </div>
              </div>
              <strong>{formatINR(order.total)}</strong>
            </div>
          ))
        )}
      </section>
    </>
  );
}
