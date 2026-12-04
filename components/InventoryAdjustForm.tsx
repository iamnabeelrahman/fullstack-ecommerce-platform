"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type ProductOption = { id: string; name: string; sku: string };
export default function InventoryAdjustForm({ products }: { products: ProductOption[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/inventory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Adjustment failed.");
      setMessage("Stock balance updated."); event.currentTarget.reset(); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Adjustment failed."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit}>
    <div className="field-group"><label className="field-label">Piece</label><select className="field-select" name="productId" required defaultValue=""><option value="" disabled>Select a product</option>{products.map((product) => <option value={product.id} key={product.id}>{product.sku} · {product.name}</option>)}</select></div>
    <div className="field-group"><label className="field-label">Quantity change</label><input className="field-input" name="delta" type="number" step="1" min="-10000" max="10000" required placeholder="e.g. 4 or -1" /></div>
    <div className="field-group"><label className="field-label">Reason / reference</label><input className="field-input" name="note" minLength={4} required placeholder="Receiving, correction, return…" /></div>
    <button className="btn" disabled={busy} type="submit">{busy ? "Updating…" : "Record adjustment"}</button>
    {message && <p className={message.includes("updated") ? "form-success" : "form-error"}>{message}</p>}
  </form>;
}
