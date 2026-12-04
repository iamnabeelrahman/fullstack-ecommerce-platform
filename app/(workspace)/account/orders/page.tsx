import { redirect } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/page-auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
export const dynamic = "force-dynamic";
export default async function MyOrdersPage() {
  const user = await requireUser();
  if (user.role.code !== "CUSTOMER") redirect("/dashboard");
  const orders = await prisma.order.findMany({ where: { userId: user.id }, include: { items: { include: { product: true } }, payment: true }, orderBy: { createdAt: "desc" } });
  return <><div className="page-heading"><div className="heading-copy"><div className="eyebrow">Your Aurelia</div><h1>Order history</h1><p>Every piece you have reserved, purchased or welcomed into your home.</p></div></div><section className="panel">{orders.length === 0 ? <div className="empty-state"><strong>No orders yet</strong><Link href="/shop">Explore the collection.</Link></div> : orders.map((order) => <article className="customer-order-card" style={{ alignItems: "flex-start" }} key={order.id}><div style={{ flex: 1 }}><div className="primary-cell">{order.orderNumber}</div><div className="secondary-cell">Placed {formatDate(order.createdAt)}</div><div style={{ marginTop: 10 }}>{order.items.map((item) => <div className="secondary-cell" key={item.id}>{item.quantity} × {item.product.name} · {formatINR(item.lineTotal)}</div>)}</div><div className="secondary-cell" style={{ marginTop: 10 }}>Delivering to {order.shippingCity}, {order.shippingState}</div></div><div style={{ textAlign: "right" }}><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status.toLowerCase()}</span><div className="primary-cell" style={{ marginTop: 9 }}>{formatINR(order.total)}</div><div className="secondary-cell">Payment: {order.payment?.status.toLowerCase() ?? "pending"}</div></div></article>)}</section></>;
}
