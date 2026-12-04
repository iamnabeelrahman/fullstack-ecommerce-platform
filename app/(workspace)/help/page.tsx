import Link from "next/link";
import { CircleHelp, Mail, MessageSquareText } from "lucide-react";
import { requireUser } from "@/lib/page-auth";
export default async function HelpPage() {
  const user = await requireUser();
  return (
    <>
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">Aurelia support</div>
          <h1>How can we help?</h1>
          <p>
            Reach the right person for a question about a piece, order or
            account.
          </p>
        </div>
      </div>
      <div className="page-grid page-grid-wide">
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">
              <MessageSquareText size={15} /> Get in touch
            </h2>
          </div>
          <div className="panel-body">
            <p>
              For product questions, delivery and condition notes, send our team
              a message and we will respond personally.
            </p>
            <Link className="btn" href="/contact">
              Contact Aurelia
            </Link>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">
              <CircleHelp size={15} /> Account assistance
            </h2>
          </div>
          <div className="panel-body">
            <p>
              You are signed in as <strong>{user.email}</strong>. For a secure
              account change, sign out and use the account registration or
              contact form.
            </p>
            <div className="callout">
              <strong>
                <Mail size={14} /> Demo support address
              </strong>
              hello@aurelia.test
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
