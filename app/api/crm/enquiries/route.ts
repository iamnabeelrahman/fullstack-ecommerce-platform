import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(254),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  subject: z.string().trim().min(5).max(180),
  message: z.string().trim().min(12).max(3000),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "crm:read"))
    return NextResponse.json(
      { error: "You do not have permission to view enquiries." },
      { status: 403 },
    );
  const enquiries = await prisma.enquiry.findMany({
    include: {
      assignedTo: { select: { id: true, name: true } },
      customer: { select: { id: true, name: true } },
      notes: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ enquiries });
}

export async function POST(request: Request) {
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Please complete the contact details and message." },
      { status: 400 },
    );
  const currentUser = await getCurrentUser();
  const crmRole = await prisma.role.findUnique({
    where: { code: "CRM_EXECUTIVE" },
    include: { users: { where: { status: "ACTIVE" }, take: 1 } },
  });
  const assignee = crmRole?.users[0] ?? null;
  const reference = `ENQ-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const enquiry = await prisma.enquiry.create({
    data: {
      reference,
      customerName: parsed.data.name,
      customerEmail: parsed.data.email.toLowerCase(),
      customerPhone: parsed.data.phone || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "NEW",
      customerId: currentUser?.role.code === "CUSTOMER" ? currentUser.id : null,
      assignedToId: assignee?.id ?? null,
    },
  });
  return NextResponse.json(
    { ok: true, reference: enquiry.reference },
    { status: 201 },
  );
}
