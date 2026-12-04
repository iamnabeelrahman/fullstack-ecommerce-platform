import StoreHeader from "@/components/StoreHeader";
import StoreFooter from "@/components/StoreFooter";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="storefront-shell">
      <StoreHeader />
      {children}
      <StoreFooter />
    </div>
  );
}
