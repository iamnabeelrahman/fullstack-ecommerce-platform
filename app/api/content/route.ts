import { NextResponse } from "next/server";
import { BlogStatus } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  title: z.string().trim().min(5).max(180),
  excerpt: z.string().trim().min(20).max(350),
  content: z.string().trim().min(80).max(20000),
  categoryId: z.string().min(1),
});
export async function GET() {
  const user = await getCurrentUser();
  const canViewAll = !!user && hasPermission(user, "content:read");
  const posts = await prisma.blogPost.findMany({
    where: canViewAll
      ? {}
      : { status: BlogStatus.PUBLISHED, publishedAt: { lte: new Date() } },
    include: { category: true, author: { select: { name: true } } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 100,
  });
  return NextResponse.json({ posts });
}
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!hasPermission(user, "content:write"))
    return NextResponse.json(
      { error: "You do not have permission to publish content." },
      { status: 403 },
    );
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Add a title, useful excerpt, body and category." },
      { status: 400 },
    );
  const slug = parsed.data.title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const existing = await prisma.blogPost.findUnique({ where: { slug } });
  const safeSlug = existing
    ? `${slug}-${crypto.randomUUID().slice(0, 6)}`
    : slug;
  const post = await prisma.blogPost.create({
    data: {
      ...parsed.data,
      slug: safeSlug,
      featuredImage:
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1400&q=85",
      status: "DRAFT",
      authorId: user.id,
    },
  });
  return NextResponse.json({ post }, { status: 201 });
}
