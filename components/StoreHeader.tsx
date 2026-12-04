import Link from "next/link";
import { CircleUserRound, Gem, Search } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import CartCount from "@/components/CartCount";

export default async function StoreHeader() {
  const user = await getCurrentUser();
  const accountHref = user ? (user.role.code === "CUSTOMER" ? "/account" : "/dashboard") : "/login";
  const accountLabel = user ? (user.role.code === "CUSTOMER" ? "My account" : "Workspace") : "Account";

  return <>
    <div className="market-announcement"><span>Aurelia House, New Delhi</span><i /> <span>One-of-a-kind objects, thoughtfully chosen</span><Link href="/shipping">Shipping & care</Link></div>
    <header className="market-header">
      <Link className="market-brand" href="/"><span className="market-brand-mark"><Gem size={25} strokeWidth={1.35} /></span><span><strong>AURELIA</strong><small>ANTIQUES · EST. 1987</small></span></Link>
      <form className="market-search" action="/search"><Search size={16} /><input name="q" type="search" placeholder="Search antiques, eras, materials…" aria-label="Search antiques" /><button type="submit">Search</button></form>
      <div className="market-header-actions"><Link className="market-account-link" href={accountHref}><CircleUserRound size={18} /><span>{accountLabel}</span></Link><CartCount /></div>
      <nav className="market-nav" aria-label="Store navigation"><Link href="/products">Shop all</Link><Link href="/categories">Categories</Link><Link href="/products?featured=true">Curated pieces</Link><Link href="/journal">Journal</Link><Link href="/about">Our story</Link><Link href="/contact">Visit & enquire</Link></nav>
    </header>
  </>;
}
