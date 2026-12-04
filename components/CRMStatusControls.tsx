"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

function StatusSelect({ id, status, endpoint, options }: { id: string; status: string; endpoint: string; options: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function update(value: string) {
    setBusy(true);
    try {
      const response = await fetch(`${endpoint}/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: value }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update status.");
      router.refresh();
    } catch (error) { window.alert(error instanceof Error ? error.message : "Could not update status."); }
    finally { setBusy(false); }
  }
  return <select className="select-compact" value={status} disabled={busy} onChange={(event) => update(event.target.value)} aria-label="Update record status">{options.map((option) => <option key={option} value={option}>{option.replaceAll("_", " ")}</option>)}</select>;
}
export function EnquiryStatusControl({ id, status }: { id: string; status: string }) { return <StatusSelect id={id} status={status} endpoint="/api/crm/enquiries" options={["NEW", "OPEN", "WAITING_FOR_CUSTOMER", "RESOLVED", "CLOSED"]} />; }
export function LeadStatusControl({ id, status }: { id: string; status: string }) { return <StatusSelect id={id} status={status} endpoint="/api/crm/leads" options={["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST"]} />; }
export function QuotationStatusControl({ id, status }: { id: string; status: string }) { return <StatusSelect id={id} status={status} endpoint="/api/crm/quotations" options={["DRAFT", "SENT", "ACCEPTED", "REJECTED", "EXPIRED"]} />; }
