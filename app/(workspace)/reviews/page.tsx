import { Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";
import ReviewStatusControl from "@/components/ReviewStatusControl";
export const dynamic = "force-dynamic";
export default async function ReviewsPage() {
  await requirePermission("reviews:moderate");
  const reviews = await prisma.review.findMany({
    include: { user: { select: { name: true, email: true } }, product: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Collector feedback</div>
          <h1>Product reviews</h1>
          <p>
            Moderate reviews from verified and prospective collectors before
            they appear in the shop.
          </p>
        </div>
        <div className="page-heading-actions">
          <span className="badge">
            <Star size={12} />{" "}
            {reviews.filter((review) => review.status === "PENDING").length}{" "}
            awaiting review
          </span>
        </div>
      </div>
      <section className="panel">
        <div className="table-toolbar">
          <div>
            <strong>{reviews.length} reviews</strong>
            <div className="muted">
              Reviews are associated with a real product and customer account.
            </div>
          </div>
        </div>
        {reviews.length === 0 ? (
          <div className="empty-state">No reviews to moderate.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Review</th>
                  <th>Product</th>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Purchase</th>
                  <th>Received</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review.id}>
                    <td>
                      <div className="primary-cell">{review.title}</div>
                      <div className="secondary-cell">{review.body}</div>
                    </td>
                    <td>{review.product.name}</td>
                    <td>
                      <div>{review.user.name}</div>
                      <div className="secondary-cell">{review.user.email}</div>
                    </td>
                    <td>
                      <span className="primary-cell">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </span>
                    </td>
                    <td>
                      {review.verifiedPurchase ? (
                        <span className="status-pill status-approved">
                          verified
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>{formatDate(review.createdAt)}</td>
                    <td>
                      <ReviewStatusControl
                        id={review.id}
                        status={review.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
