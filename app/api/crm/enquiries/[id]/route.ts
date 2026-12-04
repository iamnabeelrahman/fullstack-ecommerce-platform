import { NextResponse } from "next/server";
import { EnquiryStatus } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  status: z.nativeEnum(EnquiryStatus),
  note: z.string().trim().max(1000).optional(),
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
      { error: "You do not have permission to update enquiries." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose a valid status." },
      { status: 400 },
    );
  const enquiry = await prisma.enquiry.update({
    where: { id: (await context.params).id },
    data: { status: parsed.data.status },
  });
  if (parsed.data.note) {
    await prisma.enquiryNote.create({
      data: {
        noteKey: `UI-${crypto.randomUUID()}`,
        enquiryId: enquiry.id,
        authorId: user.id,
        body: parsed.data.note,
      },
    });
  }
  return NextResponse.json({ enquiry });
}
