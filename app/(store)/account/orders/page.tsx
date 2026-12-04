import Link from "next/link";
import { requireCustomer } from "@/lib/page-auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
export const dynamic = "force-dynamic";
type OrdersPageProps = { searchParams: Promise<{ placed?: string }> };
export default async function MyOrdersPage({ searchParams }: OrdersPageProps) {
  const [user, params] = await Promise.all([
    requireCustomer("/account/orders"),
    searchParams,
  ]);
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { include: { product: true } }, payment: true },
    orderBy: { createdAt: "desc" },
  });
  const placed = params.placed?.slice(0, 40);
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Your Aurelia</div>
          <h1>Order history</h1>
          <p>
            Every piece you have reserved, purchased or welcomed into your home.
          </p>
        </div>
      </div>
      {placed && (
        <div className="order-confirmation">
          <span className="confirmation-mark">✓</span>
          <div>
            <strong>Your order is with us.</strong>
            <p>
              Thank you for choosing Aurelia. Your reference is <b>{placed}</b>.
              We’ll be in touch with the next steps.
            </p>
          </div>
        </div>
      )}
      <section className="panel">
        {orders.length === 0 ? (
          <div className="empty-state">
            <strong>No orders yet</strong>
            <Link href="/products">Explore the collection.</Link>
          </div>
        ) : (
          orders.map((order) => (
            <article
              className="customer-order-card order-history-card"
              key={order.id}
            >
              <div className="order-history-main">
                <div className="primary-cell">{order.orderNumber}</div>
                <div className="secondary-cell">
                  Placed {formatDate(order.createdAt)}
                </div>
                <div className="order-history-items">
                  {order.items.map((item) => (
                    <div className="secondary-cell" key={item.id}>
                      {item.quantity} × {item.product.name} ·{" "}
                      {formatINR(item.lineTotal)}
                    </div>
                  ))}
                </div>
                <div className="secondary-cell" style={{ marginTop: 10 }}>
                  Delivering to {order.shippingCity}, {order.shippingState}
                </div>
              </div>
              <div className="order-history-total">
                <span
                  className={`status-pill status-${order.status.toLowerCase()}`}
                >
                  {order.status.toLowerCase()}
                </span>
                <div className="primary-cell" style={{ marginTop: 9 }}>
                  {formatINR(order.total)}
                </div>
                <div className="secondary-cell">
                  Payment: {order.payment?.status.toLowerCase() ?? "pending"}
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </>
  );
}
