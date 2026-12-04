import Link from "next/link";
import { Bell, BookOpen, Boxes, ChevronRight, CircleHelp, ClipboardList, ContactRound, Gauge, Gem, LayoutGrid, PackageSearch, Settings2, ShoppingBag, Sparkles, UsersRound } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { initials } from "@/lib/format";
import LogoutButton from "@/components/LogoutButton";

const staffLinks = [
  { href: "/dashboard", label: "Overview", icon: Gauge, permission: "dashboard:read" },
  { href: "/admin/products", label: "Products", icon: PackageSearch, permission: "products:read" },
  { href: "/orders", label: "Orders", icon: ShoppingBag, permission: "orders:read" },
  { href: "/customers", label: "Customers", icon: UsersRound, permission: "customers:read" },
  { href: "/inventory", label: "Inventory", icon: Boxes, permission: "inventory:read" },
  { href: "/crm", label: "CRM & enquiries", icon: ContactRound, permission: "crm:read" },
  { href: "/content", label: "Editorial", icon: BookOpen, permission: "content:read" },
  { href: "/coupons", label: "Offers", icon: Sparkles, permission: "coupons:read" },
  { href: "/reviews", label: "Reviews", icon: ClipboardList, permission: "reviews:moderate" },
  { href: "/settings", label: "Store settings", icon: Settings2, permission: "settings:read" },
];

export default function WorkspaceShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const isCustomer = user.role.code === "CUSTOMER";
  const links = isCustomer
    ? [{ href: "/account", label: "My account", icon: LayoutGrid }, { href: "/account/orders", label: "My orders", icon: ShoppingBag }]
    : staffLinks.filter((link) => user.permissions.includes(link.permission));

  return (
    <div className="workspace">
      <aside className="sidebar">
        <Link className="brand-lockup" href={isCustomer ? "/products" : "/dashboard"}>
          <span className="brand-mark"><Gem size={22} strokeWidth={1.5} /></span>
          <span><strong>AURELIA</strong><small>ANTIQUES · EST. 1987</small></span>
        </Link>
        <div className="side-caption">{isCustomer ? "YOUR AURELIA" : "WORKSPACE"}</div>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map(({ href, label, icon: Icon }) => (
            <Link className="side-link" href={href} key={href}><Icon size={17} strokeWidth={1.7} /><span>{label}</span><ChevronRight className="nav-arrow" size={14} /></Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link className="side-link" href="/products"><ShoppingBag size={17} strokeWidth={1.7} /><span>Visit the shop</span><ChevronRight className="nav-arrow" size={14} /></Link>
          <Link className="side-link" href="/help"><CircleHelp size={17} strokeWidth={1.7} /><span>Help & support</span><ChevronRight className="nav-arrow" size={14} /></Link>
          <div className="user-card">
            <div className="avatar">{initials(user.name)}</div>
            <div className="user-meta"><strong>{user.name}</strong><span>{user.role.name}</span></div>
            <LogoutButton />
          </div>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{isCustomer ? "My account" : "Aurelia House"}</strong></div>
          <div className="topbar-actions"><span className="open-status"><i /> Store online</span><button className="icon-button" aria-label="Notifications"><Bell size={17} /></button><div className="top-avatar">{initials(user.name)}</div></div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="workspace-footer"><span>© {new Date().getFullYear()} Aurelia Antiques</span><span>Objects with a past. Made for your present.</span></footer>
      </div>
    </div>
  );
}
