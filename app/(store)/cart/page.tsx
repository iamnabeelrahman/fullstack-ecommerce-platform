import type { Metadata } from "next";
import CartPageClient from "@/components/CartPageClient";
export const metadata: Metadata = { title: "Your Basket", description: "Review the antique pieces you've gathered from the Aurelia collection.", robots: { index: false, follow: false } };
export default function CartPage() {
  return <CartPageClient />;
}
