import { NextResponse } from "next/server";
import { ReviewStatus } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "reviews:moderate"))
    return NextResponse.json(
      { error: "You do not have permission to moderate reviews." },
      { status: 403 },
    );
  const parsed = z
    .object({ status: z.nativeEnum(ReviewStatus) })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose a valid review status." },
      { status: 400 },
    );
  const review = await prisma.review.update({
    where: { id: (await context.params).id },
    data: { status: parsed.data.status },
  });
  return NextResponse.json({ review });
}
