import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyPassword } from "@/lib/password";
import {
  createSessionToken,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { customerRedirectPath } from "@/lib/redirects";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
  returnTo: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Enter a valid email address and password." },
      { status: 400 },
    );
  const email = parsed.data.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });
  if (
    !user ||
    user.status !== "ACTIVE" ||
    !(await verifyPassword(parsed.data.password, user.passwordHash))
  ) {
    return NextResponse.json(
      { error: "Email or password is incorrect." },
      { status: 401 },
    );
  }
  const token = await createSessionToken(user.id);
  const redirectTo =
    user.role.code === "CUSTOMER"
      ? customerRedirectPath(parsed.data.returnTo)
      : "/dashboard";
  const response = NextResponse.json({ ok: true, redirectTo });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
