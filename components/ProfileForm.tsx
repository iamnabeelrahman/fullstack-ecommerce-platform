"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
export default function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string | null }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Profile could not be saved.");
      setMessage("Your details have been saved."); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Profile could not be saved."); }
    finally { setBusy(false); }
  }
  return <form className="panel panel-body account-form" onSubmit={submit}><div className="account-form-intro"><h2>Personal details</h2><p>Keep your contact details up to date so we can reach you about a piece or delivery.</p></div><div className="field-group"><label className="field-label" htmlFor="profile-name">Full name</label><input className="field-input" id="profile-name" name="name" required minLength={2} maxLength={100} defaultValue={name} autoComplete="name" /></div><div className="field-group"><label className="field-label" htmlFor="profile-email">Email address</label><input className="field-input field-readonly" id="profile-email" value={email} readOnly /><small className="field-help">Email is used for sign-in and cannot be changed here.</small></div><div className="field-group"><label className="field-label" htmlFor="profile-phone">Phone number</label><input className="field-input" id="profile-phone" name="phone" type="tel" maxLength={30} defaultValue={phone ?? ""} autoComplete="tel" placeholder="Optional" /></div><div className="profile-form-actions"><button className="btn" type="submit" disabled={busy}>{busy ? "Saving…" : "Save details"}</button>{message && <span className="form-success" role="status">{message}</span>}{error && <span className="form-error" role="alert">{error}</span>}</div></form>;
}
