import { redirect } from "next/navigation";
import Link from "next/link";
import { Gem } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { customerRedirectPath } from "@/lib/redirects";
import AuthForm from "@/components/AuthForm";

type LoginPageProps = { searchParams: Promise<{ returnTo?: string }> };
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const returnTo = customerRedirectPath(params.returnTo);
  if (user)
    redirect(
      user.role.code === "CUSTOMER"
        ? customerRedirectPath(params.returnTo)
        : "/dashboard",
    );
  return (
    <main className="auth-page">
      <section className="auth-art">
        <Link className="brand-lockup" href="/">
          <span className="brand-mark">
            <Gem size={22} />
          </span>
          <span>
            <strong>AURELIA</strong>
            <small>ANTIQUES · EST. 1987</small>
          </span>
        </Link>
        <div className="auth-quote">
          <p>“A home is made of objects that remember.”</p>
          <span>Find something with a past.</span>
        </div>
      </section>
      <section className="auth-form-wrap">
        <AuthForm mode="login" returnTo={returnTo} />
      </section>
    </main>
  );
}
