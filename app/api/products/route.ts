import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  name: z.string().trim().min(3).max(180),
  sku: z
    .string()
    .trim()
    .min(3)
    .max(80)
    .regex(/^[A-Za-z0-9_-]+$/),
  price: z.coerce.number().positive().max(100000000),
  categoryId: z.string().min(1),
  shortDescription: z.string().trim().min(10).max(300),
});
const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export async function GET(request: Request) {
  const user = await getCurrentUser();
  const searchParams = new URL(request.url).searchParams;
  const search = searchParams.get("q")?.trim() ?? "";
  const requestedIds = searchParams
    .get("ids")
    ?.split(",")
    .filter(Boolean)
    .slice(0, 50);
  const canViewUnpublished =
    !!user &&
    user.role.code !== "CUSTOMER" &&
    hasPermission(user, "products:read");
  const products = await prisma.product.findMany({
    where: {
      ...(!canViewUnpublished ? { status: "ACTIVE" } : {}),
      ...(requestedIds?.length ? { id: { in: requestedIds } } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { sku: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { category: true, inventory: true, collections: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 100,
  });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "products:write"))
    return NextResponse.json(
      { error: "You do not have permission to manage products." },
      { status: 403 },
    );
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Check the product name, SKU, price, category and description.",
      },
      { status: 400 },
    );
  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
  });
  if (!category)
    return NextResponse.json(
      { error: "Choose a valid category." },
      { status: 400 },
    );
  let slug = slugify(parsed.data.name);
  if (!slug) slug = `piece-${Date.now()}`;
  const slugExists = await prisma.product.findUnique({ where: { slug } });
  if (slugExists) slug = `${slug}-${parsed.data.sku.toLowerCase()}`;
  try {
    const product = await prisma.product.create({
      data: {
        name: parsed.data.name,
        slug,
        sku: parsed.data.sku.toUpperCase(),
        shortDescription: parsed.data.shortDescription,
        description: parsed.data.shortDescription,
        price: parsed.data.price,
        status: "DRAFT",
        condition: "Condition report pending",
        era: "Period to be confirmed",
        origin: "Provenance to be confirmed",
        material: "To be confirmed",
        imageUrl:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80",
        categoryId: category.id,
        specifications: { conditionReport: "Pending" },
        metadata: { createdFrom: "workspace" },
        inventory: {
          create: { quantity: 0, reorderLevel: 1, location: "Main showroom" },
        },
      },
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    )
      return NextResponse.json(
        { error: "That SKU is already in use." },
        { status: 409 },
      );
    throw error;
  }
}
