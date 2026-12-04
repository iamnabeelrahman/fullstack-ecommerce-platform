import { NextResponse } from "next/server";
import { LeadStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  status: z.nativeEnum(LeadStatus),
  followUpAt: z.string().datetime().optional().nullable(),
  notes: z.string().trim().max(1500).optional(),
});
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "crm:write"))
    return NextResponse.json(
      { error: "You do not have permission to update leads." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose a valid lead status." },
      { status: 400 },
    );
  const data: Prisma.LeadUpdateInput = { status: parsed.data.status };
  if (parsed.data.followUpAt !== undefined)
    data.followUpAt = parsed.data.followUpAt
      ? new Date(parsed.data.followUpAt)
      : null;
  if (parsed.data.notes !== undefined) data.notes = parsed.data.notes;
  const lead = await prisma.lead.update({
    where: { id: (await context.params).id },
    data,
  });
  return NextResponse.json({ lead });
}
