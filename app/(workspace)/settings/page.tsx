import { ShieldCheck, Store } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/page-auth";
export const dynamic = "force-dynamic";
export default async function SettingsPage() {
  const user = await requirePermission("settings:read");
  const [settings, roles] = await Promise.all([
    prisma.setting.findMany({ orderBy: { key: "asc" } }),
    prisma.role.findMany({
      include: {
        _count: { select: { users: true } },
        permissions: { include: { permission: true } },
      },
      orderBy: { name: "asc" },
    }),
  ]);
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Configuration</div>
          <h1>Store settings</h1>
          <p>
            Operational values and role-based access are read from the database.
          </p>
        </div>
      </div>
      <div className="page-grid page-grid-wide">
        <section className="panel">
          <div className="panel-head">
            <div>
              <div className="eyebrow">Store configuration</div>
              <h2 className="panel-title">
                <Store size={15} /> Settings
              </h2>
            </div>
          </div>
          {settings.length === 0 ? (
            <div className="empty-state">
              No settings seeded yet. Run the demo seed once the database is
              configured.
            </div>
          ) : (
            <div className="content-list">
              {settings.map((setting) => (
                <div className="list-row" key={setting.id}>
                  <div className="list-row-main">
                    <strong>{setting.key}</strong>
                    <span>{JSON.stringify(setting.value)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <div className="eyebrow">Access control</div>
              <h2 className="panel-title">
                <ShieldCheck size={15} /> Roles & permissions
              </h2>
            </div>
          </div>
          <div className="content-list">
            {roles.map((role) => (
              <div className="list-row" key={role.id}>
                <div className="list-row-main">
                  <strong>
                    {role.name}{" "}
                    <span className="badge">{role._count.users} users</span>
                  </strong>
                  <span>
                    {role.permissions
                      .map((entry) => entry.permission.name)
                      .join(" · ") || "No permissions assigned"}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="panel-body">
            <div className="callout">
              <strong>Signed in as {user.role.name}</strong>Permissions are
              checked by the server for every protected page and API request.
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
