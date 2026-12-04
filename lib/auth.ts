import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { UserStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "aurelia_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: { code: string; name: string };
  permissions: string[];
};

function authKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET must be set to a random value at least 32 characters long.",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(authKey());
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, authKey(), {
      algorithms: ["HS256"],
    });
    if (!payload.sub) return null;
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });
    if (!user || user.status !== UserStatus.ACTIVE) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: { code: user.role.code, name: user.role.name },
      permissions: user.role.permissions.map((entry) => entry.permission.code),
    };
  } catch {
    return null;
  }
}

export function hasPermission(user: SessionUser, permission: string) {
  return user.permissions.includes(permission);
}
