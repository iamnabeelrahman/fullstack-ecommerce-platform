"use client";
import Link from "next/link";
import { ShoppingBasket } from "lucide-react";
import { useCart } from "@/components/CartProvider";
export default function CartCount() {
  const { count } = useCart();
  return (
    <Link
      className="cart-link"
      href="/cart"
      aria-label={`Basket with ${count} items`}
    >
      <ShoppingBasket size={15} /> Basket <span>{count}</span>
    </Link>
  );
}
