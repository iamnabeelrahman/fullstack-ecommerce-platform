import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(254),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  company: z.string().trim().max(150).optional().or(z.literal("")),
  source: z.string().trim().min(2).max(80),
  value: z.coerce.number().nonnegative().max(100000000).optional(),
  notes: z.string().trim().max(1500).optional(),
});
export async function GET() {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "crm:read"))
    return NextResponse.json(
      { error: "You do not have permission to view leads." },
      { status: 403 },
    );
  const leads = await prisma.lead.findMany({
    include: {
      customer: { select: { name: true, email: true } },
      assignedTo: { select: { name: true } },
      quotations: { select: { id: true, quoteNumber: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ leads });
}
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "crm:write"))
    return NextResponse.json(
      { error: "You do not have permission to create leads." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Check the lead's name, email, source and expected value." },
      { status: 400 },
    );
  const lead = await prisma.lead.create({
    data: {
      reference: `LEAD-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      company: parsed.data.company || null,
      source: parsed.data.source,
      value:
        parsed.data.value === undefined
          ? null
          : new Prisma.Decimal(parsed.data.value.toFixed(2)),
      notes: parsed.data.notes || null,
      status: "NEW",
      assignedToId: user.id,
    },
  });
  return NextResponse.json({ lead }, { status: 201 });
}
