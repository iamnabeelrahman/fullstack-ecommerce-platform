import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED", "OUT_OF_STOCK"]).optional(),
  featured: z.boolean().optional(),
  price: z.coerce.number().positive().max(100000000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "products:write"))
    return NextResponse.json(
      { error: "You do not have permission to manage products." },
      { status: 403 },
    );
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0)
    return NextResponse.json(
      { error: "Provide a valid product update." },
      { status: 400 },
    );
  const product = await prisma.product.update({
    where: { id: (await context.params).id },
    data: parsed.data,
  });
  return NextResponse.json({ product });
}
