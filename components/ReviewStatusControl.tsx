"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function ReviewStatusControl({ id, status }: { id: string; status: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false);
  async function update(next: string) { setBusy(true); try { const response = await fetch(`/api/reviews/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not update review."); router.refresh(); } catch (error) { window.alert(error instanceof Error ? error.message : "Could not update review."); } finally { setBusy(false); } }
  return <select className="select-compact" disabled={busy} value={status} onChange={(event) => update(event.target.value)} aria-label="Update review status"><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option></select>;
}
