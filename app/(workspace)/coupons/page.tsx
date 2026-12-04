import { TicketPercent } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";
import CouponToggle from "@/components/CouponToggle";
import CouponCreateForm from "@/components/CouponCreateForm";
export const dynamic = "force-dynamic";
export default async function CouponsPage() {
  const user = await requirePermission("coupons:read");
  const canEdit = user.permissions.includes("coupons:write");
  const coupons = await prisma.coupon.findMany({
    include: { _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });
  const activeCount = coupons.filter(
    (coupon) => coupon.isActive && coupon.expiresAt > new Date(),
  ).length;
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Collector offers</div>
          <h1>Coupons & offers</h1>
          <p>
            Discount codes with a clear validity window, usage limit and order
            history.
          </p>
        </div>
        <div className="page-heading-actions">
          <span className="badge">
            <TicketPercent size={12} /> {activeCount} currently active
          </span>
        </div>
      </div>
      <div className="page-grid page-grid-wide">
        <section className="panel">
          <div className="table-toolbar">
            <div>
              <strong>{coupons.length} offers</strong>
              <div className="muted">
                Usage reflects linked orders in the database.
              </div>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Offer</th>
                  <th>Minimum spend</th>
                  <th>Usage</th>
                  <th>Expires</th>
                  <th>Status</th>
                  {canEdit && <th>Manage</th>}
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => {
                  const available =
                    coupon.isActive &&
                    coupon.expiresAt > new Date() &&
                    (!coupon.usageLimit ||
                      coupon.usageCount < coupon.usageLimit);
                  return (
                    <tr key={coupon.id}>
                      <td>
                        <strong className="badge">{coupon.code}</strong>
                        <div className="secondary-cell">
                          {coupon._count.orders} linked orders
                        </div>
                      </td>
                      <td>
                        <div className="primary-cell">
                          {coupon.type === "PERCENTAGE"
                            ? `${coupon.value}% off`
                            : `${formatINR(coupon.value)} off`}
                        </div>
                        <div className="secondary-cell">
                          {coupon.description}
                        </div>
                      </td>
                      <td>
                        {coupon.minOrderAmount
                          ? formatINR(coupon.minOrderAmount)
                          : "No minimum"}
                      </td>
                      <td>
                        {coupon.usageCount}
                        {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}
                      </td>
                      <td>{formatDate(coupon.expiresAt)}</td>
                      <td>
                        <span
                          className={`status-pill ${available ? "status-active" : "status-archived"}`}
                        >
                          {available
                            ? "available"
                            : coupon.isActive
                              ? "expired / limit"
                              : "inactive"}
                        </span>
                      </td>
                      {canEdit && (
                        <td>
                          <CouponToggle
                            id={coupon.id}
                            active={coupon.isActive}
                          />
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        {canEdit && (
          <aside className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Create an offer</div>
                <h2 className="panel-title">New coupon</h2>
              </div>
            </div>
            <div className="panel-body">
              <CouponCreateForm />
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
