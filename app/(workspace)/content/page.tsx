import Link from "next/link";
import { ArrowUpRight, BookOpen, PenLine } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";
import BlogCreateForm from "@/components/BlogCreateForm";
import BlogStatusControl from "@/components/BlogStatusControl";

export const dynamic = "force-dynamic";
export default async function ContentPage() {
  const user = await requirePermission("content:read");
  const canEdit = user.permissions.includes("content:write");
  const [posts, categories, published, drafts] = await Promise.all([
    prisma.blogPost.findMany({
      include: { category: true, author: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
      take: 100,
    }),
    prisma.blogCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
    prisma.blogPost.count({ where: { status: "DRAFT" } }),
  ]);
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Stories & provenance</div>
          <h1>Editorial</h1>
          <p>
            Publish care guides, collecting notes and the stories behind
            exceptional finds.
          </p>
        </div>
        <div className="page-heading-actions">
          <Link className="btn btn-secondary" href="/journal">
            <ArrowUpRight size={14} /> View journal
          </Link>
        </div>
      </div>
      <section
        className="metric-grid"
        style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}
      >
        <article className="panel metric-card">
          <div className="metric-top">
            All stories
            <span className="metric-icon">
              <BookOpen size={15} />
            </span>
          </div>
          <div className="metric-value">{posts.length}</div>
          <div className="metric-foot">
            Across {categories.length} editorial categories
          </div>
        </article>
        <article className="panel metric-card">
          <div className="metric-top">
            Published
            <span className="metric-icon">
              <PenLine size={15} />
            </span>
          </div>
          <div className="metric-value">{published}</div>
          <div className="metric-foot">Visible in the public journal</div>
        </article>
        <article className="panel metric-card">
          <div className="metric-top">
            Drafts
            <span className="metric-icon">
              <BookOpen size={15} />
            </span>
          </div>
          <div className="metric-value">{drafts}</div>
          <div className="metric-foot">Saved, not yet public</div>
        </article>
      </section>
      <div className="page-grid page-grid-wide">
        <section className="panel">
          <div className="table-toolbar">
            <div>
              <strong>Story library</strong>
              <div className="muted">
                Posts and their categories come from the database.
              </div>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Story</th>
                  <th>Category</th>
                  <th>Author</th>
                  <th>Updated</th>
                  <th>Status</th>
                  {canEdit && <th>Manage</th>}
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <div className="primary-cell">{post.title}</div>
                      <div className="secondary-cell">/{post.slug}</div>
                    </td>
                    <td>{post.category.name}</td>
                    <td>{post.author.name}</td>
                    <td>{formatDate(post.updatedAt)}</td>
                    <td>
                      <span
                        className={`status-pill status-${post.status.toLowerCase()}`}
                      >
                        {post.status.toLowerCase()}
                      </span>
                    </td>
                    {canEdit && (
                      <td>
                        <BlogStatusControl id={post.id} status={post.status} />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        {canEdit && (
          <aside className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">New story</div>
                <h2 className="panel-title">Write a draft</h2>
              </div>
            </div>
            <div className="panel-body">
              <BlogCreateForm categories={categories} />
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
