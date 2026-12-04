import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function WorkspaceIndex() {
  const user = await getCurrentUser();
  redirect(user?.role.code === "CUSTOMER" ? "/account" : "/dashboard");
}
