import type { Metadata } from "next";
import AccountNav from "@/components/AccountNav";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="account-layout">
      <div className="account-intro">
        <div className="eyebrow">Your Aurelia</div>
        <p>A quieter place to keep your collection close.</p>
      </div>
      <AccountNav />
      <div className="account-content">{children}</div>
    </main>
  );
}
