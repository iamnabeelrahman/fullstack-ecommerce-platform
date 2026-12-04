import { redirect } from "next/navigation";
import { getCurrentUser, hasPermission, type SessionUser } from "@/lib/auth";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePermission(permission: string): Promise<SessionUser> {
  const user = await requireUser();
  if (!hasPermission(user, permission)) redirect(user.role.code === "CUSTOMER" ? "/account" : "/dashboard");
  return user;
}
