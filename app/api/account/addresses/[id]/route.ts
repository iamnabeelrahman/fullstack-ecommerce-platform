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
  country: z.string().trim().min(2).max(80),
  isDefault: z.boolean().optional(),
});
const updateSchema = addressSchema
  .partial()
  .extend({ makeDefault: z.boolean().optional() })
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one address update.",
  );
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json(
      { error: "Sign in to update saved addresses." },
      { status: 401 },
    );
  if (user.role.code !== "CUSTOMER")
    return NextResponse.json(
      { error: "Customer account required." },
      { status: 403 },
    );
  const { id } = await params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Check the address details and try again." },
      { status: 400 },
    );
  const current = await prisma.address.findFirst({
    where: { id, userId: user.id },
  });
  if (!current)
    return NextResponse.json({ error: "Address not found." }, { status: 404 });
  const { makeDefault, isDefault, ...fields } = parsed.data;
  const defaultValue = makeDefault ?? isDefault;
  const updateData = {
    ...fields,
    ...(fields.line2 !== undefined ? { line2: fields.line2 || null } : {}),
    ...(defaultValue !== undefined ? { isDefault: defaultValue } : {}),
  };
  try {
    const address = await prisma.$transaction(async (tx) => {
      if (defaultValue === true)
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      const updated = await tx.address.update({
        where: { id },
        data: updateData,
      });
      if (defaultValue === false && current.isDefault) {
        const replacement = await tx.address.findFirst({
          where: { userId: user.id, id: { not: id } },
          orderBy: { updatedAt: "desc" },
        });
        if (replacement)
          await tx.address.update({
            where: { id: replacement.id },
            data: { isDefault: true },
          });
      }
      return updated;
    });
    return NextResponse.json({ address });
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

export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json(
      { error: "Sign in to remove saved addresses." },
      { status: 401 },
    );
  if (user.role.code !== "CUSTOMER")
    return NextResponse.json(
      { error: "Customer account required." },
      { status: 403 },
    );
  const { id } = await params;
  const current = await prisma.address.findFirst({
    where: { id, userId: user.id },
  });
  if (!current)
    return NextResponse.json({ error: "Address not found." }, { status: 404 });
  const replacementDefaultId = await prisma.$transaction(async (tx) => {
    await tx.address.delete({ where: { id } });
    if (!current.isDefault) return null;
    const replacement = await tx.address.findFirst({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    });
    if (!replacement) return null;
    await tx.address.update({
      where: { id: replacement.id },
      data: { isDefault: true },
    });
    return replacement.id;
  });
  return NextResponse.json({ ok: true, replacementDefaultId });
}
