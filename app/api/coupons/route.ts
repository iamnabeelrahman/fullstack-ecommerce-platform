import { NextResponse } from "next/server";
import { CouponType, Prisma } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/),
  description: z.string().trim().min(5).max(180),
  type: z.nativeEnum(CouponType),
  value: z.coerce.number().positive().max(1000000),
  minOrderAmount: z.coerce.number().nonnegative().optional(),
  maxDiscount: z.coerce.number().positive().optional(),
  usageLimit: z.coerce.number().int().positive().optional(),
  expiresAt: z.string().datetime(),
});
export async function GET() {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "coupons:read"))
    return NextResponse.json(
      { error: "You do not have permission to view coupons." },
      { status: 403 },
    );
  return NextResponse.json({
    coupons: await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  });
}
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "coupons:write"))
    return NextResponse.json(
      { error: "You do not have permission to create coupons." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Check the code, discount value and expiry date." },
      { status: 400 },
    );
  try {
    const coupon = await prisma.coupon.create({
      data: {
        code: parsed.data.code.toUpperCase(),
        description: parsed.data.description,
        type: parsed.data.type,
        value: new Prisma.Decimal(parsed.data.value.toFixed(2)),
        minOrderAmount:
          parsed.data.minOrderAmount === undefined
            ? null
            : new Prisma.Decimal(parsed.data.minOrderAmount.toFixed(2)),
        maxDiscount:
          parsed.data.maxDiscount === undefined
            ? null
            : new Prisma.Decimal(parsed.data.maxDiscount.toFixed(2)),
        usageLimit: parsed.data.usageLimit ?? null,
        usageCount: 0,
        startsAt: new Date(),
        expiresAt: new Date(parsed.data.expiresAt),
        isActive: true,
      },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    )
      return NextResponse.json(
        { error: "That coupon code already exists." },
        { status: 409 },
      );
    throw error;
  }
}
