import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "coupons:write"))
    return NextResponse.json(
      { error: "You do not have permission to update coupons." },
      { status: 403 },
    );
  const parsed = z
    .object({ isActive: z.boolean() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Provide a valid coupon status." },
      { status: 400 },
    );
  const coupon = await prisma.coupon.update({
    where: { id: (await context.params).id },
    data: { isActive: parsed.data.isActive },
  });
  return NextResponse.json({ coupon });
}
