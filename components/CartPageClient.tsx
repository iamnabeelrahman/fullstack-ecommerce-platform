"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatINR } from "@/lib/format";

export default function CartPageClient({ customer }: { customer: { name: string; phone: string | null } | null }) {
  const { items, setQuantity, removeItem, clear } = useCart(); const router = useRouter();
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!customer) return;
    setBusy(true); setMessage(""); const form = new FormData(event.currentTarget);
    const payload = {
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      couponCode: String(form.get("couponCode") || "").trim() || undefined,
      paymentMethod: String(form.get("paymentMethod")),
      shippingAddress: {
        name: String(form.get("name")), phone: String(form.get("phone")), line1: String(form.get("line1")), line2: String(form.get("line2") || ""),
        city: String(form.get("city")), state: String(form.get("state")), postalCode: String(form.get("postalCode")), country: String(form.get("country") || "India"),
      },
    };
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not place your order.");
      clear(); router.push("/account/orders?placed=" + encodeURIComponent(data.orderNumber)); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not place your order."); }
    finally { setBusy(false); }
  }
  if (items.length === 0) return <section className="empty-state panel"><strong>Your basket is waiting for a story.</strong><p>Add an antique from the collection and it will appear here.</p><Link className="btn" href="/shop"><ArrowLeft size={14} /> Explore the collection</Link></section>;

  return <div className="cart-layout"><section className="panel"><div className="panel-head"><div><div className="eyebrow">Your selection</div><h2 className="panel-title">{items.length} unique piece{items.length === 1 ? "" : "s"}</h2></div><Link className="text-link" href="/shop"><ArrowLeft size={13} /> Keep browsing</Link></div><div className="cart-items">{items.map((item) => <article className="cart-item" key={item.productId}><img src={item.imageUrl} alt="" /><div className="cart-item-copy"><Link href={`/shop/${item.slug}`}><strong>{item.name}</strong></Link><span>{formatINR(item.price)} each · {item.stock} available</span><div className="cart-quantity"><button type="button" onClick={() => setQuantity(item.productId, item.quantity - 1)} aria-label="Decrease quantity"><Minus size={12} /></button><span>{item.quantity}</span><button type="button" onClick={() => setQuantity(item.productId, item.quantity + 1)} aria-label="Increase quantity" disabled={item.quantity >= item.stock}><Plus size={12} /></button></div></div><strong className="cart-line-total">{formatINR(item.price * item.quantity)}</strong><button className="remove-cart" type="button" onClick={() => removeItem(item.productId)} aria-label={`Remove ${item.name}`}><Trash2 size={15} /></button></article>)}</div><div className="cart-summary-row"><span>Items subtotal</span><strong>{formatINR(subtotal)}</strong></div><p className="secondary-cell" style={{ padding: "0 20px 18px" }}>Shipping and tax are calculated from the store settings at checkout. Free insured shipping from ₹50,000.</p></section>
    <aside className="panel"><div className="panel-head"><div><div className="eyebrow">Secure your find</div><h2 className="panel-title">Delivery details</h2></div></div><div className="panel-body">{!customer ? <div className="callout"><strong>Sign in as a collector to check out.</strong><p>Your basket stays available while you move through the site, but is not saved across a full page refresh.</p><Link className="btn" href="/login">Sign in</Link><div className="secondary-cell" style={{ marginTop: 9 }}>New collector? <Link href="/register">Create an account</Link></div></div> : <form onSubmit={checkout}><div className="field-group"><label className="field-label">Recipient</label><input className="field-input" name="name" required defaultValue={customer.name} /></div><div className="two-col"><div className="field-group"><label className="field-label">Phone</label><input className="field-input" name="phone" required defaultValue={customer.phone ?? ""} /></div><div className="field-group"><label className="field-label">Payment method</label><select className="field-select" name="paymentMethod"><option value="CASH_ON_DELIVERY">Pay on delivery</option><option value="BANK_TRANSFER">Bank transfer</option></select></div></div><div className="field-group"><label className="field-label">Address line</label><input className="field-input" name="line1" required minLength={4} /></div><div className="field-group"><label className="field-label">Apartment / landmark</label><input className="field-input" name="line2" /></div><div className="two-col"><div className="field-group"><label className="field-label">City</label><input className="field-input" name="city" required /></div><div className="field-group"><label className="field-label">State</label><input className="field-input" name="state" required /></div></div><div className="two-col"><div className="field-group"><label className="field-label">Postal code</label><input className="field-input" name="postalCode" required minLength={4} /></div><div className="field-group"><label className="field-label">Country</label><input className="field-input" name="country" required defaultValue="India" /></div></div><div className="field-group"><label className="field-label">Coupon code</label><input className="field-input" name="couponCode" placeholder="Optional" /></div><div className="field-group"><label className="field-label">Items subtotal</label><div className="cart-checkout-total">{formatINR(subtotal)}</div></div><button className="btn" type="submit" disabled={busy}>{busy ? "Placing order…" : "Place order"}</button>{message && <p className="form-error">{message}</p>}<p className="secondary-cell" style={{ marginTop: 10 }}>Payment remains pending until your selected method is confirmed; no online card charge is made.</p></form>}</div></aside></div>;
}
