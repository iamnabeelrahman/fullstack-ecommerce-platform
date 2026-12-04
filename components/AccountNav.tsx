import Link from "next/link";
import { ArrowUpRight, MapPinned, PackageOpen, UserRound } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

const links = [
  { href: "/account", label: "Overview", icon: UserRound },
  { href: "/account/orders", label: "Orders", icon: PackageOpen },
  { href: "/account/profile", label: "Profile", icon: UserRound },
  { href: "/account/addresses", label: "Addresses", icon: MapPinned },
];
export default function AccountNav() {
  return (
    <nav className="account-nav" aria-label="Your account">
      {links.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href}>
          <Icon size={15} />
          <span>{label}</span>
          <ArrowUpRight className="account-nav-arrow" size={12} />
        </Link>
      ))}
      <LogoutButton className="account-logout" redirectTo="/" />
    </nav>
  );
}
