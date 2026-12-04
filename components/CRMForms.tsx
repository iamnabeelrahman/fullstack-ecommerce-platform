"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function CRMForms() {
  const router = useRouter();
  const [leadMessage, setLeadMessage] = useState("");
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>, endpoint: string, setMessage: (message: string) => void) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save record.");
      setMessage("Record created."); event.currentTarget.reset(); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save record."); }
    finally { setBusy(false); }
  }
  return <div className="dashboard-side-stack">
    <section className="panel"><div className="panel-head"><div><div className="eyebrow">New prospect</div><h2 className="panel-title">Add a lead</h2></div></div><div className="panel-body"><form onSubmit={(event) => submit(event, "/api/crm/leads", setLeadMessage)}>
      <div className="field-group"><label className="field-label">Name</label><input className="field-input" name="name" required minLength={2} /></div>
      <div className="field-group"><label className="field-label">Email</label><input className="field-input" name="email" type="email" required /></div>
      <div className="field-group"><label className="field-label">Company (optional)</label><input className="field-input" name="company" /></div>
      <div className="two-col"><div className="field-group"><label className="field-label">Source</label><select className="field-select" name="source"><option>Website enquiry</option><option>Showroom visit</option><option>Collector referral</option><option>Design trade programme</option><option>Instagram</option></select></div><div className="field-group"><label className="field-label">Potential value (₹)</label><input className="field-input" name="value" type="number" min="0" step="1000" /></div></div>
      <button className="btn" disabled={busy} type="submit">Add lead</button>{leadMessage && <p className={leadMessage.includes("created") ? "form-success" : "form-error"}>{leadMessage}</p>}
    </form></div></section>
    <section className="panel"><div className="panel-head"><div><div className="eyebrow">Collector care</div><h2 className="panel-title">Log an enquiry</h2></div></div><div className="panel-body"><form onSubmit={(event) => submit(event, "/api/crm/enquiries", setEnquiryMessage)}>
      <div className="field-group"><label className="field-label">Customer name</label><input className="field-input" name="name" required minLength={2} /></div>
      <div className="two-col"><div className="field-group"><label className="field-label">Email</label><input className="field-input" name="email" type="email" required /></div><div className="field-group"><label className="field-label">Phone</label><input className="field-input" name="phone" /></div></div>
      <div className="field-group"><label className="field-label">Subject</label><input className="field-input" name="subject" required minLength={5} /></div>
      <div className="field-group"><label className="field-label">Message</label><textarea className="field-textarea" name="message" required minLength={12} /></div>
      <button className="btn btn-secondary" disabled={busy} type="submit">Log enquiry</button>{enquiryMessage && <p className={enquiryMessage.includes("created") ? "form-success" : "form-error"}>{enquiryMessage}</p>}
    </form></div></section>
  </div>;
}
