import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  ClipboardList,
  Gem,
  MessageSquareText,
  PackageCheck,
  ShoppingBag,
  UsersRound,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requirePermission("dashboard:read");
  if (user.role.code === "CUSTOMER")
    return (
      <div className="notice">
        Your customer dashboard is available from{" "}
        <Link href="/account">My account</Link>.
      </div>
    );
  const [
    productCount,
    customerCount,
    orderCount,
    openEnquiries,
    lowStock,
    recentOrders,
    revenue,
    recentEnquiries,
    categoryCount,
  ] = await Promise.all([
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.user.count({ where: { role: { code: "CUSTOMER" } } }),
    prisma.order.count(),
    prisma.enquiry.count({
      where: { status: { in: ["NEW", "OPEN", "WAITING_FOR_CUSTOMER"] } },
    }),
    prisma.inventory.findMany({
      where: { quantity: { lte: 3 } },
      include: { product: true },
      orderBy: { quantity: "asc" },
      take: 5,
    }),
    prisma.order.findMany({
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { product: true } },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.order.aggregate({
      where: { status: { notIn: ["CANCELLED", "REFUNDED"] } },
      _sum: { total: true },
    }),
    prisma.enquiry.findMany({
      where: { status: { in: ["NEW", "OPEN", "WAITING_FOR_CUSTOMER"] } },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.category.count(),
  ]);
  const revenueTotal = Number(revenue._sum.total ?? 0);
  const iconStyles = ["#ecefe5", "#f0e9dd", "#e9eeeb", "#f0e9e6"];

  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <div className="eyebrow">
            {new Intl.DateTimeFormat("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(new Date())}
          </div>
          <h1>A good day to find a story.</h1>
          <p>
            Welcome back, {user.name.split(" ")[0]}. Here is the pulse of your
            collection.
          </p>
        </div>
        <Link className="btn" href="/products">
          <Gem size={15} /> View the collection
        </Link>
      </section>
      <section className="metric-grid">
        {[
          {
            label: "Net order value",
            value: formatINR(revenueTotal),
            foot: "Across non-cancelled orders",
            icon: ArrowUpRight,
          },
          {
            label: "Orders to date",
            value: orderCount.toLocaleString("en-IN"),
            foot: "All order statuses",
            icon: ShoppingBag,
          },
          {
            label: "Active pieces",
            value: productCount.toLocaleString("en-IN"),
            foot: `${categoryCount} catalog categories`,
            icon: Gem,
          },
          {
            label: "Collectors",
            value: customerCount.toLocaleString("en-IN"),
            foot: `${openEnquiries} open enquiries`,
            icon: UsersRound,
          },
        ].map((metric, index) => (
          <article className="panel metric-card" key={metric.label}>
            <div className="metric-top">
              <span>{metric.label}</span>
              <span
                className="metric-icon"
                style={{ background: iconStyles[index] }}
              >
                <metric.icon size={15} />
              </span>
            </div>
            <div className="metric-value">{metric.value}</div>
            <div className="metric-foot">{metric.foot}</div>
          </article>
        ))}
      </section>
      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-head">
            <div>
              <div className="eyebrow">Latest activity</div>
              <h2 className="panel-title">Recent orders</h2>
            </div>
            <Link className="text-link" href="/orders">
              All orders <ArrowRight size={13} />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty-state">
              <strong>No orders yet</strong>Order activity will appear here once
              the store is live.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Collector</th>
                    <th>Placed</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <div className="primary-cell">{order.orderNumber}</div>
                        <div className="secondary-cell">
                          {order.items.length} piece
                          {order.items.length === 1 ? "" : "s"}
                        </div>
                      </td>
                      <td>
                        <div className="primary-cell">{order.user.name}</div>
                        <div className="secondary-cell">{order.user.email}</div>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td className="primary-cell">{formatINR(order.total)}</td>
                      <td>
                        <span
                          className={`status-pill status-${order.status.toLowerCase()}`}
                        >
                          {order.status.toLowerCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
        <div className="dashboard-side-stack">
          <article className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Needs a look</div>
                <h2 className="panel-title">Low stock</h2>
              </div>
              <Link className="text-link" href="/inventory">
                Inventory <ArrowRight size={13} />
              </Link>
            </div>
            <div className="content-list">
              {lowStock.length === 0 ? (
                <div className="empty-state">Stock levels look healthy.</div>
              ) : (
                lowStock.map(({ id, product, quantity, reorderLevel }) => (
                  <div className="list-row" key={id}>
                    <div className="list-row-main">
                      <strong>{product.name}</strong>
                      <span>
                        {product.sku} · Reorder at {reorderLevel}
                      </span>
                    </div>
                    <span className="badge">{quantity} left</span>
                  </div>
                ))
              )}
            </div>
          </article>
          <article className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Collector care</div>
                <h2 className="panel-title">Recent enquiries</h2>
              </div>
              <Link className="text-link" href="/crm">
                Open CRM <ArrowRight size={13} />
              </Link>
            </div>
            <div className="content-list">
              {recentEnquiries.length === 0 ? (
                <div className="empty-state">No active enquiries.</div>
              ) : (
                recentEnquiries.map((enquiry) => (
                  <div className="list-row" key={enquiry.id}>
                    <span className="metric-icon">
                      <MessageSquareText size={15} />
                    </span>
                    <div className="list-row-main">
                      <strong>{enquiry.subject}</strong>
                      <span>
                        {enquiry.customerName} · {formatDate(enquiry.createdAt)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>
        </div>
      </section>
      <div className="dashboard-quick-links">
        <Link href="/orders">
          <ClipboardList size={15} /> Fulfilment queue
        </Link>
        <Link href="/inventory">
          <Boxes size={15} /> Stock movement
        </Link>
        <Link href="/admin/products">
          <PackageCheck size={15} /> Catalog health
        </Link>
        <span className="muted">
          <ArrowDownRight size={13} /> Data is live from PostgreSQL
        </span>
      </div>
      <style>{`.text-link{color:#738064;font-size:10px;font-weight:600;display:flex;align-items:center;gap:5px}.text-link:hover{color:#424e38}.dashboard-side-stack{display:flex;flex-direction:column;gap:16px}.dashboard-quick-links{display:flex;gap:20px;align-items:center;flex-wrap:wrap;padding:17px 3px;font-size:10px;color:#7d766b}.dashboard-quick-links a{display:inline-flex;align-items:center;gap:6px;color:#667259}.dashboard-quick-links span{display:inline-flex;align-items:center;gap:4px;margin-left:auto}`}</style>
    </>
  );
}
