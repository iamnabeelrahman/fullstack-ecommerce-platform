import Link from "next/link";
import { formatINR } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";

type ProductCardProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    imageUrl: string;
    shortDescription: string;
    price: { toNumber(): number };
    category: { name: string };
    inventory?: { quantity: number; reserved: number } | null;
  };
};

export default function ProductCard({ product }: ProductCardProps) {
  const stock = Math.max(0, (product.inventory?.quantity ?? 0) - (product.inventory?.reserved ?? 0));
  return <article className="product-card">
    <Link className="product-card-image-link" href={`/products/${product.slug}`}><img className="product-card-image" src={product.imageUrl} alt={product.name} loading="lazy" /></Link>
    <div className="product-card-copy">
      <div className="eyebrow">{product.category.name}</div>
      <Link href={`/products/${product.slug}`}><h3>{product.name}</h3></Link>
      <p>{product.shortDescription}</p>
      <div className="product-card-price"><span>{formatINR(product.price)}</span><span>{stock > 0 ? `${stock} available` : "Enquire"}</span></div>
      <div className="product-card-actions"><AddToCartButton product={{ id: product.id, slug: product.slug, name: product.name, imageUrl: product.imageUrl, price: product.price.toNumber(), stock }} /></div>
    </div>
  </article>;
}
