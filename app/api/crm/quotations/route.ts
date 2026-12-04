import { NextResponse } from "next/server";
import { Prisma, QuotationStatus } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  customerId: z.string().optional(),
  leadId: z.string().optional(),
  expiresAt: z.string().datetime(),
  notes: z.string().trim().max(1500).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(100),
      }),
    )
    .min(1)
    .max(20),
});
export async function GET() {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "crm:read"))
    return NextResponse.json(
      { error: "You do not have permission to view quotations." },
      { status: 403 },
    );
  const quotations = await prisma.quotation.findMany({
    include: {
      customer: { select: { name: true, email: true } },
      lead: { select: { name: true, reference: true } },
      assignedTo: { select: { name: true } },
      items: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ quotations });
}
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "crm:write"))
    return NextResponse.json(
      { error: "You do not have permission to create quotations." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Add at least one product and a valid expiry date." },
      { status: 400 },
    );
  if (
    new Set(parsed.data.items.map((item) => item.productId)).size !==
    parsed.data.items.length
  )
    return NextResponse.json(
      { error: "Use one line per product and adjust its quantity." },
      { status: 400 },
    );
  const products = await prisma.product.findMany({
    where: { id: { in: parsed.data.items.map((item) => item.productId) } },
  });
  if (products.length !== parsed.data.items.length)
    return NextResponse.json(
      { error: "One or more products could not be found." },
      { status: 400 },
    );
  const lines = parsed.data.items.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId)!,
  }));
  const subtotal = lines.reduce(
    (sum, item) => sum + item.product.price.toNumber() * item.quantity,
    0,
  );
  const quoteNumber = `QT-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const quotation = await prisma.quotation.create({
    data: {
      quoteNumber,
      customerId: parsed.data.customerId || null,
      leadId: parsed.data.leadId || null,
      assignedToId: user.id,
      status: QuotationStatus.DRAFT,
      currency: "INR",
      subtotal: new Prisma.Decimal(subtotal.toFixed(2)),
      discount: new Prisma.Decimal("0.00"),
      total: new Prisma.Decimal(subtotal.toFixed(2)),
      expiresAt: new Date(parsed.data.expiresAt),
      notes: parsed.data.notes || null,
      items: {
        create: lines.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          unitPrice: item.product.price,
          lineTotal: new Prisma.Decimal(
            (item.product.price.toNumber() * item.quantity).toFixed(2),
          ),
        })),
      },
    },
  });
  return NextResponse.json({ quotation }, { status: 201 });
}
