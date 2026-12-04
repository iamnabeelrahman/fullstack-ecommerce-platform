import { NextResponse } from "next/server";
import { BlogStatus } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({ status: z.nativeEnum(BlogStatus) });
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "content:write"))
    return NextResponse.json(
      { error: "You do not have permission to update posts." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose a valid publication status." },
      { status: 400 },
    );
  const post = await prisma.blogPost.update({
    where: { id: (await context.params).id },
    data: {
      status: parsed.data.status,
      publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
    },
  });
  return NextResponse.json({ post });
}
