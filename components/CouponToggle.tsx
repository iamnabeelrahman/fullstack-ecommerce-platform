"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function CouponToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter(); const [busy, setBusy] = useState(false);
  async function toggle() { setBusy(true); try { const response = await fetch(`/api/coupons/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !active }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not update coupon."); router.refresh(); } catch (error) { window.alert(error instanceof Error ? error.message : "Could not update coupon."); } finally { setBusy(false); } }
  return <button className="btn btn-secondary btn-small" disabled={busy} type="button" onClick={toggle}>{active ? "Deactivate" : "Activate"}</button>;
}
