import { CalendarDays, ShoppingBag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";
import OrderStatusControl from "@/components/OrderStatusControl";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await requirePermission("orders:read");
  const canEdit = user.permissions.includes("orders:write");
  const [orders, total, pending] = await Promise.all([
    prisma.order.findMany({
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { product: true } },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.order.count(),
    prisma.order.count({
      where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING"] } },
    }),
  ]);
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Fulfilment & care</div>
          <h1>Orders</h1>
          <p>
            Track each collector&apos;s purchase from a thoughtful first click
            to safe delivery.
          </p>
        </div>
        <div className="page-heading-actions">
          <span className="badge">
            <CalendarDays size={12} /> {pending} need attention
          </span>
        </div>
      </div>
      <section className="panel">
        <div className="table-toolbar">
          <div>
            <strong>{total} orders</strong>
            <div className="muted">
              Order items, customer records and payment status are linked to the
              database.
            </div>
          </div>
          <span className="metric-icon">
            <ShoppingBag size={16} />
          </span>
        </div>
        {orders.length === 0 ? (
          <div className="empty-state">
            <strong>No orders yet</strong>Customer orders will appear here.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Collector</th>
                  <th>Piece(s)</th>
                  <th>Placed</th>
                  <th>Payment</th>
                  <th>Total</th>
                  <th>Order status</th>
                  {canEdit && <th>Update</th>}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <div className="primary-cell">{order.orderNumber}</div>
                      <div className="secondary-cell">
                        {order.items.length} line item
                        {order.items.length === 1 ? "" : "s"}
                      </div>
                    </td>
                    <td>
                      <div className="primary-cell">{order.user.name}</div>
                      <div className="secondary-cell">{order.user.email}</div>
                    </td>
                    <td>
                      {order.items.slice(0, 2).map((item) => (
                        <div className="secondary-cell" key={item.id}>
                          {item.quantity} × {item.product.name}
                        </div>
                      ))}
                      {order.items.length > 2 && (
                        <span className="badge">
                          +{order.items.length - 2} more
                        </span>
                      )}
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <span
                        className={`status-pill status-${(order.payment?.status ?? "pending").toLowerCase()}`}
                      >
                        {(order.payment?.status ?? "pending")
                          .replaceAll("_", " ")
                          .toLowerCase()}
                      </span>
                    </td>
                    <td className="primary-cell">{formatINR(order.total)}</td>
                    <td>
                      <span
                        className={`status-pill status-${order.status.toLowerCase()}`}
                      >
                        {order.status.toLowerCase()}
                      </span>
                    </td>
                    {canEdit && (
                      <td>
                        <OrderStatusControl
                          id={order.id}
                          status={order.status}
                        />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
