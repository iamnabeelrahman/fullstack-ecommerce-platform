import { Boxes, CircleAlert, History } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";
import InventoryAdjustForm from "@/components/InventoryAdjustForm";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const user = await requirePermission("inventory:read");
  const canEdit = user.permissions.includes("inventory:write");
  const [inventory, products, movements] = await Promise.all([
    prisma.inventory.findMany({
      include: { product: { include: { category: true } } },
      orderBy: [{ quantity: "asc" }, { updatedAt: "desc" }],
      take: 100,
    }),
    prisma.product.findMany({
      select: { id: true, name: true, sku: true },
      orderBy: { name: "asc" },
    }),
    prisma.inventoryMovement.findMany({
      include: {
        inventory: { include: { product: true } },
        actor: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);
  const totalUnits = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const lowCount = inventory.filter(
    (item) => item.quantity <= item.reorderLevel,
  ).length;
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Stockroom</div>
          <h1>Inventory</h1>
          <p>
            One record per product, with a traceable movement ledger and reorder
            watch.
          </p>
        </div>
        <div className="page-heading-actions">
          <span className="badge">
            <Boxes size={12} /> {totalUnits} units on hand
          </span>
        </div>
      </div>
      <section
        className="metric-grid"
        style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}
      >
        <article className="panel metric-card">
          <div className="metric-top">
            Tracked pieces
            <span className="metric-icon">
              <Boxes size={15} />
            </span>
          </div>
          <div className="metric-value">{inventory.length}</div>
          <div className="metric-foot">Inventory-linked products</div>
        </article>
        <article className="panel metric-card">
          <div className="metric-top">
            Total on hand
            <span className="metric-icon">
              <History size={15} />
            </span>
          </div>
          <div className="metric-value">{totalUnits}</div>
          <div className="metric-foot">Across all store locations</div>
        </article>
        <article className="panel metric-card">
          <div className="metric-top">
            At reorder point
            <span className="metric-icon">
              <CircleAlert size={15} />
            </span>
          </div>
          <div className="metric-value">{lowCount}</div>
          <div className="metric-foot">At or below their reorder level</div>
        </article>
      </section>
      <div className="page-grid page-grid-wide">
        <section className="panel">
          <div className="table-toolbar">
            <div>
              <strong>Stock by piece</strong>
              <div className="muted">
                Reserved units are excluded from available stock.
              </div>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>On hand</th>
                  <th>Reserved</th>
                  <th>Available</th>
                  <th>Reorder at</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => {
                  const available = item.quantity - item.reserved;
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="primary-cell">{item.product.name}</div>
                        <div className="secondary-cell">{item.product.sku}</div>
                      </td>
                      <td>{item.product.category.name}</td>
                      <td>{item.location}</td>
                      <td className="primary-cell">{item.quantity}</td>
                      <td>{item.reserved}</td>
                      <td>
                        <span
                          className={
                            available <= item.reorderLevel ? "form-error" : ""
                          }
                        >
                          {available}
                        </span>
                      </td>
                      <td>
                        {item.reorderLevel}
                        {item.quantity <= item.reorderLevel && (
                          <span className="badge" style={{ marginLeft: 6 }}>
                            Low
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        <div className="dashboard-side-stack">
          {canEdit && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <div className="eyebrow">Stock control</div>
                  <h2 className="panel-title">Record adjustment</h2>
                </div>
              </div>
              <div className="panel-body">
                <InventoryAdjustForm products={products} />
              </div>
            </section>
          )}
          <section className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Audit trail</div>
                <h2 className="panel-title">Recent movements</h2>
              </div>
            </div>
            <div className="content-list">
              {movements.map((movement) => (
                <div className="list-row" key={movement.id}>
                  <div className="list-row-main">
                    <strong>{movement.inventory.product.name}</strong>
                    <span>
                      {movement.type.toLowerCase()} ·{" "}
                      {movement.actor?.name ?? "System"} ·{" "}
                      {formatDate(movement.createdAt)}
                    </span>
                  </div>
                  <span className="badge">
                    {movement.quantity > 0 ? "+" : ""}
                    {movement.quantity}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
