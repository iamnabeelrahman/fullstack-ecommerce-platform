import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(12).max(2000),
});
export async function GET(request: Request) {
  const productId = new URL(request.url).searchParams.get("productId");
  const reviews = await prisma.review.findMany({
    where: { status: "APPROVED", ...(productId ? { productId } : {}) },
    include: {
      user: { select: { name: true } },
      product: { select: { name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ reviews });
}
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json(
      { error: "Sign in to leave a review." },
      { status: 401 },
    );
  if (!hasPermission(user, "reviews:write"))
    return NextResponse.json(
      { error: "Only customer accounts can leave product reviews." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Add a rating, title and a little detail about your experience.",
      },
      { status: 400 },
    );
  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
  });
  if (!product)
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const hasPurchased = await prisma.orderItem.findFirst({
    where: {
      productId: product.id,
      order: { userId: user.id, status: { in: ["DELIVERED", "SHIPPED"] } },
    },
  });
  const review = await prisma.review.upsert({
    where: { userId_productId: { userId: user.id, productId: product.id } },
    update: {
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
      status: "PENDING",
      verifiedPurchase: !!hasPurchased,
    },
    create: {
      userId: user.id,
      productId: product.id,
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
      status: "PENDING",
      verifiedPurchase: !!hasPurchased,
    },
  });
  return NextResponse.json({ ok: true, review }, { status: 201 });
}
