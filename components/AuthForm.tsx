"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in.");
      router.replace(result.redirectTo || "/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="eyebrow">{isRegister ? "Join the collection" : "Welcome back"}</div>
      <h1>{isRegister ? "Create your account" : "Sign in to Aurelia"}</h1>
      <p>{isRegister ? "Save your favourite finds and keep track of every order." : "Enter your details to continue to your Aurelia workspace."}</p>
      {isRegister && <div className="field-group"><label className="field-label" htmlFor="name">Full name</label><input className="field-input" id="name" name="name" autoComplete="name" required minLength={2} placeholder="Your name" /></div>}
      <div className="field-group"><label className="field-label" htmlFor="email">Email address</label><input className="field-input" id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></div>
      <div className="field-group"><label className="field-label" htmlFor="password">Password</label><input className="field-input" id="password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 10 : 1} placeholder={isRegister ? "At least 10 characters" : "Your password"} /></div>
      <div className="auth-message form-error">{error}</div>
      <button className="btn" type="submit" disabled={loading}>{loading ? "Please wait…" : isRegister ? "Create account" : "Sign in"}</button>
      <div className="auth-bottom">{isRegister ? <>Already have an account? <Link href="/login">Sign in</Link></> : <>New to Aurelia? <Link href="/register">Create an account</Link></>}</div>
      <div className="auth-bottom"><Link href="/shop">Continue browsing the shop</Link></div>
    </form>
  );
}
