import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const adjustmentSchema = z.object({
  productId: z.string().min(1),
  delta: z.coerce
    .number()
    .int()
    .min(-10000)
    .max(10000)
    .refine((value) => value !== 0),
  note: z.string().trim().min(4).max(240),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "inventory:read"))
    return NextResponse.json(
      { error: "You do not have permission to view inventory." },
      { status: 403 },
    );
  const inventory = await prisma.inventory.findMany({
    include: { product: { include: { category: true } } },
    orderBy: [{ quantity: "asc" }, { updatedAt: "desc" }],
  });
  return NextResponse.json({ inventory });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "inventory:write"))
    return NextResponse.json(
      { error: "You do not have permission to adjust stock." },
      { status: 403 },
    );
  const parsed = adjustmentSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Enter a product, a non-zero quantity change and a note." },
      { status: 400 },
    );
  try {
    const movement = await prisma.$transaction(async (tx) => {
      const inventory = await tx.inventory.findUnique({
        where: { productId: parsed.data.productId },
        include: { product: true },
      });
      if (!inventory) throw new Error("Inventory record not found.");
      if (inventory.quantity + parsed.data.delta < inventory.reserved)
        throw new Error(
          "Adjustment cannot reduce available stock below reserved quantity.",
        );
      const minimumBalance = Math.max(
        0,
        inventory.reserved - parsed.data.delta,
      );
      const changed = await tx.inventory.updateMany({
        where: { id: inventory.id, quantity: { gte: minimumBalance } },
        data: { quantity: { increment: parsed.data.delta } },
      });
      if (changed.count !== 1)
        throw new Error(
          "Stock changed during this adjustment. Refresh and try again.",
        );
      return tx.inventoryMovement.create({
        data: {
          inventoryId: inventory.id,
          type: "ADJUSTMENT",
          quantity: parsed.data.delta,
          note: parsed.data.note,
          reference: `ADJ-${crypto.randomUUID().toUpperCase()}`,
          actorId: user.id,
        },
      });
    });
    return NextResponse.json({ ok: true, movement }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Stock adjustment failed.",
      },
      { status: 400 },
    );
  }
}
