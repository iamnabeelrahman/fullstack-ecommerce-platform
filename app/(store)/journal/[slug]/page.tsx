import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
export const dynamic = "force-dynamic";
export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    include: { category: true, author: { select: { name: true } } },
  });
  if (!post) notFound();
  return (
    <main className="store-container" style={{ maxWidth: 900 }}>
      <Link className="eyebrow" href="/journal">
        <ArrowLeft size={12} /> Aurelia journal
      </Link>
      <article style={{ marginTop: 18 }}>
        <div className="eyebrow">
          {post.category.name} · {formatDate(post.publishedAt)} ·{" "}
          {post.author.name}
        </div>
        <h1 style={{ fontSize: 44, marginTop: 12 }}>{post.title}</h1>
        <p className="muted" style={{ fontSize: 15 }}>
          {post.excerpt}
        </p>
        <img
          src={post.featuredImage}
          alt=""
          style={{
            width: "100%",
            maxHeight: 480,
            objectFit: "cover",
            borderRadius: 4,
            margin: "18px 0 28px",
          }}
        />
        <div
          style={{
            whiteSpace: "pre-wrap",
            maxWidth: 740,
            fontSize: 15,
            lineHeight: 1.9,
          }}
        >
          {post.content}
        </div>
      </article>
    </main>
  );
}
