import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const addressSchema = z.object({
  label: z.string().trim().min(2).max(40),
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: z.string().trim().min(7).max(30),
  line1: z.string().trim().min(4).max(180),
  line2: z.string().trim().max(180).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(4).max(16),
  country: z.string().trim().min(2).max(80).default("India"),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json(
      { error: "Sign in to view saved addresses." },
      { status: 401 },
    );
  if (user.role.code !== "CUSTOMER")
    return NextResponse.json(
      { error: "Customer account required." },
      { status: 403 },
    );
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json(
      { error: "Sign in to save an address." },
      { status: 401 },
    );
  if (user.role.code !== "CUSTOMER")
    return NextResponse.json(
      { error: "Customer account required." },
      { status: 403 },
    );
  const parsed = addressSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Check each required address field and try again." },
      { status: 400 },
    );
  try {
    const address = await prisma.$transaction(async (tx) => {
      const existingCount = await tx.address.count({
        where: { userId: user.id },
      });
      const isDefault = parsed.data.isDefault || existingCount === 0;
      if (isDefault)
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      return tx.address.create({
        data: {
          ...parsed.data,
          line2: parsed.data.line2 || null,
          userId: user.id,
          isDefault,
        },
      });
    });
    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    )
      return NextResponse.json(
        {
          error:
            "An address with that label already exists. Choose another label.",
        },
        { status: 409 },
      );
    throw error;
  }
}
