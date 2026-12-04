import Link from "next/link";
import { Gem } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import CartCount from "@/components/CartCount";
export default async function StoreHeader() {
  const user = await getCurrentUser();
  return <header className="store-header"><Link className="brand-lockup" href="/shop"><span className="brand-mark"><Gem size={20} strokeWidth={1.5} /></span><span><strong>AURELIA</strong><small>ANTIQUES · EST. 1987</small></span></Link><nav className="store-nav"><Link href="/shop">The collection</Link><Link href="/journal">Journal</Link><Link href="/contact">Visit & enquire</Link><CartCount />{user ? <Link className="btn btn-secondary btn-small" href={user.role.code === "CUSTOMER" ? "/account" : "/dashboard"}>{user.role.code === "CUSTOMER" ? "My account" : "Workspace"}</Link> : <Link className="btn btn-secondary btn-small" href="/login">Sign in</Link>}</nav></header>;
}
