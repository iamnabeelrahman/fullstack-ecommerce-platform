"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function PurchaseForm({ productId, stock, customer }: { productId: string; stock: number; customer: { name: string; phone: string | null } | null }) {
  const router = useRouter(); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  if (!customer) return <div className="callout"><strong>Ready to make it yours?</strong><p>Sign in or create a collector account to place an order.</p><a className="btn" href="/login">Sign in to continue</a></div>;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); const form = new FormData(event.currentTarget);
    const payload = {
      items: [{ productId, quantity: Number(form.get("quantity")) }],
      couponCode: String(form.get("couponCode") || "").trim() || undefined,
      shippingAddress: {
        name: String(form.get("name")), phone: String(form.get("phone")), line1: String(form.get("line1")), line2: String(form.get("line2") || ""),
        city: String(form.get("city")), state: String(form.get("state")), postalCode: String(form.get("postalCode")), country: String(form.get("country") || "India"),
      },
      paymentMethod: String(form.get("paymentMethod")),
    };
    try { const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not place order."); setMessage(`Order ${data.orderNumber} placed. Payment is due on confirmation.`); router.push("/account/orders"); router.refresh(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not place order."); } finally { setBusy(false); }
  }
  if (stock < 1) return <div className="callout"><strong>This piece is currently unavailable.</strong><p>Contact our team to ask about similar finds or future availability.</p><a href="/contact" className="btn btn-secondary">Enquire about this piece</a></div>;
  return <form onSubmit={submit} className="checkout-form"><div className="two-col"><div className="field-group"><label className="field-label">Quantity</label><input className="field-input" name="quantity" type="number" min="1" max={Math.min(stock, 10)} defaultValue="1" required /></div><div className="field-group"><label className="field-label">Offer code (optional)</label><input className="field-input" name="couponCode" placeholder="WELCOME10" /></div></div><div className="field-group"><label className="field-label">Deliver to</label><input className="field-input" name="name" required defaultValue={customer.name} placeholder="Full name" /></div><div className="two-col"><div className="field-group"><label className="field-label">Phone</label><input className="field-input" name="phone" required defaultValue={customer.phone ?? ""} /></div><div className="field-group"><label className="field-label">Payment</label><select className="field-select" name="paymentMethod"><option value="CASH_ON_DELIVERY">Pay on delivery</option><option value="BANK_TRANSFER">Bank transfer</option></select></div></div><div className="field-group"><label className="field-label">Address line</label><input className="field-input" name="line1" required minLength={4} placeholder="House / building and street" /></div><div className="field-group"><label className="field-label">Apartment / landmark (optional)</label><input className="field-input" name="line2" /></div><div className="two-col"><div className="field-group"><label className="field-label">City</label><input className="field-input" name="city" required /></div><div className="field-group"><label className="field-label">State</label><input className="field-input" name="state" required /></div></div><div className="two-col"><div className="field-group"><label className="field-label">Postal code</label><input className="field-input" name="postalCode" required minLength={4} /></div><div className="field-group"><label className="field-label">Country</label><input className="field-input" name="country" defaultValue="India" required /></div></div><button className="btn" type="submit" disabled={busy}>{busy ? "Placing order…" : "Place order"}</button>{message && <p className={message.startsWith("Order ") ? "form-success" : "form-error"}>{message}</p>}<p className="secondary-cell" style={{ marginTop: 10 }}>Shipping is free on orders above ₹50,000. Applicable tax and shipping are calculated at checkout.</p></form>;
}
