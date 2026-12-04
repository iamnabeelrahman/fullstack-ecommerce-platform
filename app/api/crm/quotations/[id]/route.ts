import { NextResponse } from "next/server";
import { QuotationStatus } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({ status: z.nativeEnum(QuotationStatus) });
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "crm:write"))
    return NextResponse.json(
      { error: "You do not have permission to update quotations." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose a valid quote status." },
      { status: 400 },
    );
  const quotation = await prisma.quotation.update({
    where: { id: (await context.params).id },
    data: { status: parsed.data.status },
  });
  return NextResponse.json({ quotation });
}
