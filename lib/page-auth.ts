import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission, type SessionUser } from "@/lib/auth";
import { loginUrl } from "@/lib/redirects";

export async function requireUser(returnTo = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(loginUrl(returnTo));
  return user;
}

export async function requireCustomer(
  returnTo = "/account",
): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(loginUrl(returnTo));
  if (user.role.code !== "CUSTOMER") redirect("/dashboard");
  return user;
}

export async function requirePermission(
  permission: string,
): Promise<SessionUser> {
  const user = await requireUser();
  if (!hasPermission(user, permission))
    redirect(user.role.code === "CUSTOMER" ? "/account" : "/dashboard");
  return user;
}
