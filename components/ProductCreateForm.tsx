"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type CategoryOption = { id: string; name: string };

export default function ProductCreateForm({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create product.");
      setMessage("Draft product created.");
      event.currentTarget.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create product.");
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit}>
    <div className="field-group"><label className="field-label">Product name</label><input className="field-input" name="name" required minLength={3} placeholder="e.g. Regency rosewood table" /></div>
    <div className="two-col"><div className="field-group"><label className="field-label">SKU</label><input className="field-input" name="sku" required placeholder="AUR-0051" /></div><div className="field-group"><label className="field-label">Price (INR)</label><input className="field-input" name="price" type="number" min="1" step="0.01" required placeholder="48000" /></div></div>
    <div className="field-group"><label className="field-label">Category</label><select className="field-select" name="categoryId" required defaultValue=""><option value="" disabled>Select a category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></div>
    <div className="field-group"><label className="field-label">Short description</label><textarea className="field-textarea" name="shortDescription" required minLength={10} placeholder="A concise note on the piece." /></div>
    <button className="btn" disabled={busy} type="submit">{busy ? "Saving…" : "Create draft"}</button>
    {message && <p className={message.includes("created") ? "form-success" : "form-error"}>{message}</p>}
  </form>;
}
