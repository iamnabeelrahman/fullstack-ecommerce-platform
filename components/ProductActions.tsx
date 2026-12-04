"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProductActions({ id, status, featured }: { id: string; status: string; featured: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function update(payload: { status?: string; featured?: boolean }) {
    setBusy(true);
    try {
      const response = await fetch(`/api/products/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error("Could not update product.");
      router.refresh();
    } finally { setBusy(false); }
  }
  return <div className="table-actions"><select className="select-compact" disabled={busy} value={status} onChange={(event) => update({ status: event.target.value })} aria-label="Change product status"><option value="DRAFT">Draft</option><option value="ACTIVE">Active</option><option value="OUT_OF_STOCK">Out of stock</option><option value="ARCHIVED">Archived</option></select><button className="select-compact" disabled={busy} type="button" onClick={() => update({ featured: !featured })} aria-label="Toggle featured">{featured ? "★" : "☆"}</button></div>;
}
