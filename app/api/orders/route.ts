import { NextResponse } from "next/server";
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const addressSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  line1: z.string().trim().min(4).max(180),
  line2: z.string().trim().max(180).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(4).max(16),
  country: z.string().trim().min(2).max(80).default("India"),
});
const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .max(50),
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  couponCode: z.string().trim().max(40).optional(),
  paymentMethod: z
    .enum(["CASH_ON_DELIVERY", "BANK_TRANSFER"])
    .default("CASH_ON_DELIVERY"),
});

const decimal = (value: number) =>
  new Prisma.Decimal((Math.round(value * 100) / 100).toFixed(2));

export async function GET() {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const isCustomer = user.role.code === "CUSTOMER";
  if (isCustomer && !hasPermission(user, "orders:own"))
    return NextResponse.json(
      { error: "You do not have permission to view orders." },
      { status: 403 },
    );
  if (!isCustomer && !hasPermission(user, "orders:read"))
    return NextResponse.json(
      { error: "You do not have permission to view orders." },
      { status: 403 },
    );
  const orders = await prisma.order.findMany({
    where: isCustomer ? { userId: user.id } : undefined,
    include: {
      items: { include: { product: true } },
      payment: true,
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json(
      { error: "Sign in to place an order." },
      { status: 401 },
    );
  if (user.role.code !== "CUSTOMER")
    return NextResponse.json(
      { error: "Checkout is available to customer accounts." },
      { status: 403 },
    );
  const parsed = checkoutSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Check the items and delivery address, then try again." },
      { status: 400 },
    );
  const distinctIds = new Set(parsed.data.items.map((item) => item.productId));
  if (distinctIds.size !== parsed.data.items.length)
    return NextResponse.json(
      { error: "Add each piece only once and update its quantity." },
      { status: 400 },
    );
  const shipping = parsed.data.shippingAddress;
  const billing = parsed.data.billingAddress ?? shipping;
  const orderNumber = `AUR-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  try {
    const order = await prisma.$transaction(
      async (tx) => {
        const lines: Array<{
          product: {
            id: string;
            name: string;
            price: Prisma.Decimal;
            sku: string;
          };
          quantity: number;
        }> = [];
        for (const item of parsed.data.items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            include: { inventory: true },
          });
          if (!product || product.status !== "ACTIVE" || !product.inventory)
            throw new Error(
              "One of the selected pieces is no longer available.",
            );
          const available =
            product.inventory.quantity - product.inventory.reserved;
          if (available < item.quantity)
            throw new Error(`There is not enough stock for ${product.name}.`);
          const changed = await tx.inventory.updateMany({
            where: {
              productId: product.id,
              quantity: { gte: item.quantity + product.inventory.reserved },
            },
            data: { quantity: { decrement: item.quantity } },
          });
          if (changed.count !== 1)
            throw new Error(
              `Stock just changed for ${product.name}. Please review your order.`,
            );
          lines.push({ product, quantity: item.quantity });
        }
        const subtotal = lines.reduce(
          (sum, line) => sum + line.product.price.toNumber() * line.quantity,
          0,
        );
        let discount = 0;
        let couponId: string | null = null;
        if (parsed.data.couponCode) {
          const coupon = await tx.coupon.findUnique({
            where: { code: parsed.data.couponCode.toUpperCase() },
          });
          if (
            !coupon ||
            !coupon.isActive ||
            coupon.startsAt > new Date() ||
            coupon.expiresAt < new Date() ||
            (coupon.usageLimit !== null &&
              coupon.usageCount >= coupon.usageLimit)
          ) {
            throw new Error("That offer code is invalid or has expired.");
          }
          if (
            coupon.minOrderAmount &&
            subtotal < coupon.minOrderAmount.toNumber()
          )
            throw new Error(
              "Your order does not meet this offer's minimum spend.",
            );
          discount =
            coupon.type === "PERCENTAGE"
              ? (subtotal * coupon.value.toNumber()) / 100
              : coupon.value.toNumber();
          if (coupon.maxDiscount)
            discount = Math.min(discount, coupon.maxDiscount.toNumber());
          discount = Math.min(Math.round(discount * 100) / 100, subtotal);
          couponId = coupon.id;
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usageCount: { increment: 1 } },
          });
        }
        const storeSettings = await tx.setting.findMany({
          where: {
            key: {
              in: [
                "store.tax.defaultRate",
                "store.shipping.freeThreshold",
                "store.shipping.flatRate",
              ],
            },
          },
        });
        const settingValues = new Map(
          storeSettings.map((setting) => [setting.key, setting.value]),
        );
        const taxValue = settingValues.get("store.tax.defaultRate");
        const freeThresholdValue = settingValues.get(
          "store.shipping.freeThreshold",
        );
        const flatRateValue = settingValues.get("store.shipping.flatRate");
        const taxRate = typeof taxValue === "number" ? taxValue : 0.05;
        const freeShippingThreshold =
          typeof freeThresholdValue === "number" ? freeThresholdValue : 50000;
        const shippingFlatRate =
          typeof flatRateValue === "number" ? flatRateValue : 650;
        const tax = Math.round((subtotal - discount) * taxRate * 100) / 100;
        const shippingCost =
          subtotal >= freeShippingThreshold ? 0 : shippingFlatRate;
        const total = subtotal - discount + tax + shippingCost;
        const created = await tx.order.create({
          data: {
            orderNumber,
            userId: user.id,
            couponId,
            status: OrderStatus.PENDING,
            currency: "INR",
            subtotal: decimal(subtotal),
            discount: decimal(discount),
            tax: decimal(tax),
            shipping: decimal(shippingCost),
            total: decimal(total),
            shippingName: shipping.name,
            shippingPhone: shipping.phone,
            shippingLine1: shipping.line1,
            shippingLine2: shipping.line2 || null,
            shippingCity: shipping.city,
            shippingState: shipping.state,
            shippingPostalCode: shipping.postalCode,
            shippingCountry: shipping.country,
            billingName: billing.name,
            billingPhone: billing.phone,
            billingLine1: billing.line1,
            billingLine2: billing.line2 || null,
            billingCity: billing.city,
            billingState: billing.state,
            billingPostalCode: billing.postalCode,
            billingCountry: billing.country,
            items: {
              create: lines.map(({ product, quantity }) => ({
                productId: product.id,
                quantity,
                unitPrice: product.price,
                lineTotal: decimal(product.price.toNumber() * quantity),
              })),
            },
            payment: {
              create: {
                method: parsed.data.paymentMethod as PaymentMethod,
                status: PaymentStatus.PENDING,
                amount: decimal(total),
              },
            },
          },
        });
        for (const line of lines) {
          const inventory = await tx.inventory.findUniqueOrThrow({
            where: { productId: line.product.id },
          });
          await tx.inventoryMovement.create({
            data: {
              inventoryId: inventory.id,
              type: "SALE",
              quantity: -line.quantity,
              note: `Reserved for order ${orderNumber}`,
              reference: `CHECKOUT-${orderNumber}-${line.product.sku}`,
              actorId: user.id,
            },
          });
        }
        return created;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    return NextResponse.json(
      {
        ok: true,
        orderNumber: order.orderNumber,
        orderId: order.id,
        subtotal: order.subtotal.toNumber(),
        discount: order.discount.toNumber(),
        tax: order.tax.toNumber(),
        shipping: order.shipping.toNumber(),
        total: order.total.toNumber(),
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Order could not be completed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
