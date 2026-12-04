import StoreHeader from "@/components/StoreHeader";
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <><StoreHeader />{children}<footer className="store-footer">Aurelia Antiques · Carefully sourced objects, thoughtfully described. · New Delhi, India</footer></>;
}
