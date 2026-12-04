import {
  ContactRound,
  FileText,
  MessageSquareText,
  UsersRound,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
import { requirePermission } from "@/lib/page-auth";
import CRMForms from "@/components/CRMForms";
import {
  EnquiryStatusControl,
  LeadStatusControl,
  QuotationStatusControl,
} from "@/components/CRMStatusControls";

export const dynamic = "force-dynamic";

export default async function CRMPage() {
  const user = await requirePermission("crm:read");
  const canEdit = user.permissions.includes("crm:write");
  const [
    enquiries,
    leads,
    quotations,
    openEnquiries,
    activeLeads,
    outstandingQuotes,
  ] = await Promise.all([
    prisma.enquiry.findMany({
      include: {
        assignedTo: { select: { name: true } },
        notes: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.lead.findMany({
      include: {
        assignedTo: { select: { name: true } },
        quotations: { select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.quotation.findMany({
      include: {
        customer: { select: { name: true, email: true } },
        lead: { select: { name: true, reference: true } },
        assignedTo: { select: { name: true } },
        items: { include: { product: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.enquiry.count({
      where: { status: { in: ["NEW", "OPEN", "WAITING_FOR_CUSTOMER"] } },
    }),
    prisma.lead.count({ where: { status: { notIn: ["WON", "LOST"] } } }),
    prisma.quotation.count({ where: { status: { in: ["DRAFT", "SENT"] } } }),
  ]);
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Relationships & follow-up</div>
          <h1>CRM desk</h1>
          <p>
            Bring enquiries, collector prospects and tailored quotations into
            one follow-up view.
          </p>
        </div>
        <div className="page-heading-actions">
          <span className="badge">
            <ContactRound size={12} /> {openEnquiries} open enquiries
          </span>
        </div>
      </div>
      <section
        className="metric-grid"
        style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}
      >
        <article className="panel metric-card">
          <div className="metric-top">
            Open enquiries
            <span className="metric-icon">
              <MessageSquareText size={15} />
            </span>
          </div>
          <div className="metric-value">{openEnquiries}</div>
          <div className="metric-foot">Need a personal response</div>
        </article>
        <article className="panel metric-card">
          <div className="metric-top">
            Active leads
            <span className="metric-icon">
              <UsersRound size={15} />
            </span>
          </div>
          <div className="metric-value">{activeLeads}</div>
          <div className="metric-foot">Not yet won or closed</div>
        </article>
        <article className="panel metric-card">
          <div className="metric-top">
            Open quotations
            <span className="metric-icon">
              <FileText size={15} />
            </span>
          </div>
          <div className="metric-value">{outstandingQuotes}</div>
          <div className="metric-foot">Draft or awaiting a response</div>
        </article>
      </section>
      <div className="page-grid page-grid-wide">
        <div className="dashboard-side-stack">
          <section className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Collector care</div>
                <h2 className="panel-title">
                  Enquiries <span className="badge">{enquiries.length}</span>
                </h2>
              </div>
            </div>
            {enquiries.length === 0 ? (
              <div className="empty-state">No enquiries recorded.</div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Enquiry</th>
                      <th>Collector</th>
                      <th>Assigned to</th>
                      <th>Follow-up</th>
                      <th>Status</th>
                      {canEdit && <th>Update</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((enquiry) => (
                      <tr key={enquiry.id}>
                        <td>
                          <div className="primary-cell">{enquiry.subject}</div>
                          <div className="secondary-cell">
                            {enquiry.reference} ·{" "}
                            {formatDate(enquiry.createdAt)}
                          </div>
                        </td>
                        <td>
                          <div>{enquiry.customerName}</div>
                          <div className="secondary-cell">
                            {enquiry.customerEmail}
                          </div>
                        </td>
                        <td>{enquiry.assignedTo?.name ?? "Unassigned"}</td>
                        <td>{formatDate(enquiry.followUpAt)}</td>
                        <td>
                          <span
                            className={`status-pill status-${enquiry.status.toLowerCase()}`}
                          >
                            {enquiry.status.replaceAll("_", " ").toLowerCase()}
                          </span>
                        </td>
                        {canEdit && (
                          <td>
                            <EnquiryStatusControl
                              id={enquiry.id}
                              status={enquiry.status}
                            />
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <section className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Pipeline</div>
                <h2 className="panel-title">
                  Leads <span className="badge">{leads.length}</span>
                </h2>
              </div>
            </div>
            {leads.length === 0 ? (
              <div className="empty-state">No leads recorded.</div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Prospect</th>
                      <th>Source</th>
                      <th>Value</th>
                      <th>Owner</th>
                      <th>Next follow-up</th>
                      {canEdit && <th>Stage</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.id}>
                        <td>
                          <div className="primary-cell">{lead.name}</div>
                          <div className="secondary-cell">
                            {lead.reference} · {lead.company ?? lead.email}
                          </div>
                        </td>
                        <td>{lead.source}</td>
                        <td className="primary-cell">
                          {lead.value ? formatINR(lead.value) : "—"}
                        </td>
                        <td>{lead.assignedTo?.name ?? "Unassigned"}</td>
                        <td>{formatDate(lead.followUpAt)}</td>
                        {canEdit && (
                          <td>
                            <LeadStatusControl
                              id={lead.id}
                              status={lead.status}
                            />
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <section className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">Prepared for collectors</div>
                <h2 className="panel-title">
                  Quotations <span className="badge">{quotations.length}</span>
                </h2>
              </div>
            </div>
            {quotations.length === 0 ? (
              <div className="empty-state">
                No quotations have been created.
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Quote</th>
                      <th>Collector / lead</th>
                      <th>Pieces</th>
                      <th>Value</th>
                      <th>Expiry</th>
                      {canEdit && <th>Status</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {quotations.map((quote) => (
                      <tr key={quote.id}>
                        <td>
                          <div className="primary-cell">
                            {quote.quoteNumber}
                          </div>
                          <div className="secondary-cell">
                            {formatDate(quote.createdAt)}
                          </div>
                        </td>
                        <td>
                          <div>
                            {quote.customer?.name ??
                              quote.lead?.name ??
                              "Prospect"}
                          </div>
                          <div className="secondary-cell">
                            {quote.assignedTo?.name ?? "Unassigned"}
                          </div>
                        </td>
                        <td>{quote.items.length} line items</td>
                        <td className="primary-cell">
                          {formatINR(quote.total)}
                        </td>
                        <td>{formatDate(quote.expiresAt)}</td>
                        {canEdit && (
                          <td>
                            <QuotationStatusControl
                              id={quote.id}
                              status={quote.status}
                            />
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
        {canEdit ? (
          <CRMForms />
        ) : (
          <aside className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Team follow-up</h2>
            </div>
            <div className="panel-body">
              <p className="muted">
                You have read-only access to CRM. Assigned follow-ups remain
                visible in the pipeline.
              </p>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
