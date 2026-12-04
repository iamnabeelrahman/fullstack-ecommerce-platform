import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
export const dynamic = "force-dynamic";
export default async function JournalPage() {
  const posts = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
    include: { category: true, author: { select: { name: true } } },
    orderBy: { publishedAt: "desc" },
    take: 30,
  });
  return (
    <main className="store-container">
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">The Aurelia journal</div>
          <h1>Notes on collecting.</h1>
          <p>
            Stories about craft, care, provenance and the lives of well-loved
            objects.
          </p>
        </div>
      </div>
      {posts.length === 0 ? (
        <div className="empty-state panel">
          Our journal is being prepared. Please return soon.
        </div>
      ) : (
        <div className="product-grid">
          {posts.map((post) => (
            <article className="product-card" key={post.id}>
              <Link href={`/journal/${post.slug}`}>
                <img
                  className="product-card-image"
                  src={post.featuredImage}
                  alt=""
                  loading="lazy"
                />
              </Link>
              <div className="product-card-copy">
                <div className="eyebrow">
                  {post.category.name} · {formatDate(post.publishedAt)}
                </div>
                <Link href={`/journal/${post.slug}`}>
                  <h3>{post.title}</h3>
                </Link>
                <p>{post.excerpt}</p>
                <Link className="text-link" href={`/journal/${post.slug}`}>
                  Read story <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
