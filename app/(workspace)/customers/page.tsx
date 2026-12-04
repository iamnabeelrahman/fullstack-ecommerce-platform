import { UsersRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  await requirePermission("customers:read");
  const [customers, count, orderTotals] = await Promise.all([
    prisma.user.findMany({
      where: { role: { code: "CUSTOMER" } },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        _count: { select: { orders: true, reviews: true } },
        addresses: {
          where: { isDefault: true },
          take: 1,
          select: { city: true, state: true, postalCode: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.user.count({ where: { role: { code: "CUSTOMER" } } }),
    prisma.order.groupBy({ by: ["userId"], _count: { _all: true } }),
  ]);
  const orderCount = new Map(
    orderTotals.map((row) => [row.userId, row._count._all]),
  );
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Collectors & community</div>
          <h1>Customers</h1>
          <p>
            Every customer record is connected to its addresses, orders, reviews
            and service history.
          </p>
        </div>
        <div className="page-heading-actions">
          <span className="badge">
            <UsersRound size={12} /> {count} collectors
          </span>
        </div>
      </div>
      <section className="panel">
        <div className="table-toolbar">
          <div>
            <strong>Collector directory</strong>
            <div className="muted">
              Showing {customers.length} customer records.
            </div>
          </div>
          <span className="muted">
            A customer account is created when someone registers.
          </span>
        </div>
        {customers.length === 0 ? (
          <div className="empty-state">
            <strong>No collectors yet</strong>Registered customers will appear
            here.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Collector</th>
                  <th>Contact</th>
                  <th>Default address</th>
                  <th>Orders</th>
                  <th>Reviews</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => {
                  const address = customer.addresses[0];
                  return (
                    <tr key={customer.id}>
                      <td>
                        <div className="primary-cell">{customer.name}</div>
                        <div className="secondary-cell">
                          {customer.status.toLowerCase()}
                        </div>
                      </td>
                      <td>
                        <div>{customer.email}</div>
                        <div className="secondary-cell">
                          {customer.phone ?? "No phone added"}
                        </div>
                      </td>
                      <td>
                        {address ? (
                          <>
                            <div>
                              {address.city}, {address.state}
                            </div>
                            <div className="secondary-cell">
                              {address.postalCode}
                            </div>
                          </>
                        ) : (
                          <span className="muted">No saved address</span>
                        )}
                      </td>
                      <td className="primary-cell">
                        {orderCount.get(customer.id) ?? 0}
                      </td>
                      <td>{customer._count.reviews}</td>
                      <td>{formatDate(customer.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
