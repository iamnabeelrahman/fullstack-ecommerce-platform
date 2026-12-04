import { redirect } from "next/navigation";
import Link from "next/link";
import { Gem } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role.code === "CUSTOMER" ? "/account" : "/dashboard");
  return (
    <main className="auth-page">
      <section className="auth-art">
        <Link className="brand-lockup" href="/shop"><span className="brand-mark"><Gem size={22} /></span><span><strong>AURELIA</strong><small>ANTIQUES · EST. 1987</small></span></Link>
        <div className="auth-quote"><p>Collect slowly. Keep what speaks to you.</p><span>A considered collection, gathered over time.</span></div>
      </section>
      <section className="auth-form-wrap"><AuthForm mode="register" /></section>
    </main>
  );
}
