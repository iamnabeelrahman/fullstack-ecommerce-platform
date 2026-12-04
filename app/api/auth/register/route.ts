import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { customerRedirectPath } from "@/lib/redirects";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email().max(254),
  password: z.string().min(10).max(200),
  returnTo: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      {
        error:
          "Provide a name, valid email and password with at least 10 characters.",
      },
      { status: 400 },
    );
  const email = parsed.data.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing)
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 },
    );
  const role = await prisma.role.findUnique({ where: { code: "CUSTOMER" } });
  if (!role)
    return NextResponse.json(
      {
        error:
          "Customer roles are not configured yet. Run the database seed first.",
      },
      { status: 503 },
    );
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash: await hashPassword(parsed.data.password),
      roleId: role.id,
    },
  });
  const token = await createSessionToken(user.id);
  const redirectTo = customerRedirectPath(parsed.data.returnTo);
  const response = NextResponse.json({ ok: true, redirectTo }, { status: 201 });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
