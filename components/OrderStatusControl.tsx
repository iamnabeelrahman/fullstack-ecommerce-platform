"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const statuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
export default function OrderStatusControl({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function change(nextStatus: string) {
    setBusy(true);
    const response = await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus }) });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) { window.alert(data.error || "Could not update the order."); return; }
    router.refresh();
  }
  return <select className="select-compact" disabled={busy || status === "CANCELLED"} value={status} onChange={(event) => change(event.target.value)} aria-label="Update order status">{statuses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select>;
}
