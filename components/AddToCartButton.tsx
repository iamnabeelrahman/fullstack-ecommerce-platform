"use client";
import { useState } from "react";
import { Check, ShoppingBasket } from "lucide-react";
import { useCart } from "@/components/CartProvider";
export default function AddToCartButton({
  product,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    imageUrl: string;
    price: number;
    stock: number;
  };
}) {
  const { addItem, ready } = useCart();
  const [added, setAdded] = useState(false);
  if (product.stock < 1) return null;
  return (
    <button
      className="btn btn-secondary btn-small add-cart-button"
      type="button"
      disabled={!ready}
      onClick={() => {
        addItem({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          imageUrl: product.imageUrl,
          price: product.price,
          stock: product.stock,
        });
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
    >
      {added ? <Check size={13} /> : <ShoppingBasket size={13} />}
      {added ? "Added" : ready ? "Add to basket" : "Loading basket…"}
    </button>
  );
}
