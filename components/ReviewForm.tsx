"use client";
import { FormEvent, useState } from "react";
export default function ReviewForm({ productId }: { productId: string }) {
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setMessage(""); const form = new FormData(event.currentTarget); const payload = Object.fromEntries(form.entries());
    try { const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, productId }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not submit review."); setMessage("Thank you. Your review is awaiting moderation."); event.currentTarget.reset(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not submit review."); } finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="callout"><strong>Leave a collector note</strong><div className="field-group" style={{ marginTop: 10 }}><label className="field-label">Rating</label><select className="field-select" name="rating" defaultValue="5"><option value="5">5 — Exceptional</option><option value="4">4 — Lovely</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Disappointing</option></select></div><div className="field-group"><label className="field-label">Title</label><input className="field-input" name="title" required minLength={3} /></div><div className="field-group"><label className="field-label">Your note</label><textarea className="field-textarea" name="body" required minLength={12} /></div><button className="btn btn-secondary" disabled={busy}>{busy ? "Sending…" : "Submit for review"}</button>{message && <p className={message.startsWith("Thank you") ? "form-success" : "form-error"}>{message}</p>}</form>;
}
