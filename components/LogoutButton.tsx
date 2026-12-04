"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function LogoutButton({ className = "logout-button", redirectTo = "/login" }: { className?: string; redirectTo?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function logout() {
    if (busy) return;
    setBusy(true);
    try { await fetch("/api/auth/logout", { method: "POST" }); }
    finally { router.replace(redirectTo); router.refresh(); }
  }
  return <button className={className} onClick={logout} type="button" disabled={busy} aria-label="Sign out"><LogOut size={16} /><span>{busy ? "Signing out…" : "Sign out"}</span></button>;
}
