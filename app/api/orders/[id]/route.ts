import { NextResponse } from "next/server";
import { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ status: z.nativeEnum(OrderStatus) });

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "orders:write"))
    return NextResponse.json(
      { error: "You do not have permission to update orders." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose a valid order status." },
      { status: 400 },
    );
  try {
    const order = await prisma.$transaction(
      async (tx) => {
        const current = await tx.order.findUnique({
          where: { id: (await context.params).id },
          include: {
            items: { include: { product: { include: { inventory: true } } } },
            payment: true,
          },
        });
        if (!current) throw new Error("Order not found.");
        if (
          current.status === "CANCELLED" &&
          parsed.data.status !== "CANCELLED"
        )
          throw new Error(
            "A cancelled order cannot be reopened from this screen.",
          );
        if (
          parsed.data.status === "CANCELLED" &&
          current.status !== "CANCELLED"
        ) {
          for (const item of current.items) {
            const inventory = item.product.inventory;
            if (!inventory) continue;
            await tx.inventory.update({
              where: { id: inventory.id },
              data: { quantity: { increment: item.quantity } },
            });
            await tx.inventoryMovement.upsert({
              where: {
                reference: `CANCEL-${current.orderNumber}-${item.product.sku}`,
              },
              update: {
                inventoryId: inventory.id,
                type: "RETURN",
                quantity: item.quantity,
                note: `Stock returned after cancellation of ${current.orderNumber}`,
                actorId: user.id,
              },
              create: {
                inventoryId: inventory.id,
                type: "RETURN",
                quantity: item.quantity,
                note: `Stock returned after cancellation of ${current.orderNumber}`,
                reference: `CANCEL-${current.orderNumber}-${item.product.sku}`,
                actorId: user.id,
              },
            });
          }
        }
        const updateData: Prisma.OrderUpdateInput = {
          status: parsed.data.status,
        };
        if (current.payment && parsed.data.status === "REFUNDED") {
          await tx.payment.update({
            where: { orderId: current.id },
            data: { status: PaymentStatus.REFUNDED },
          });
        } else if (
          current.payment &&
          parsed.data.status === "DELIVERED" &&
          current.payment.status === PaymentStatus.PENDING
        ) {
          await tx.payment.update({
            where: { orderId: current.id },
            data: { status: PaymentStatus.PAID, paidAt: new Date() },
          });
        }
        return tx.order.update({ where: { id: current.id }, data: updateData });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Order could not be updated.",
      },
      { status: 400 },
    );
  }
}
