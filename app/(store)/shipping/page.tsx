import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Box,
  MapPinned,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
export const metadata: Metadata = {
  title: "Shipping & Care",
  description:
    "Learn how Aurelia prepares antique pieces for delivery, how shipping is calculated and how to ask for help.",
};
export default function ShippingPage() {
  return (
    <main className="editorial-page service-page">
      <div className="service-page-heading">
        <div className="eyebrow">From our house to yours</div>
        <h1>Shipping & care</h1>
        <p>
          Antiques deserve a little more thought in transit. We handle each
          order with the piece, its materials and its destination in mind.
        </p>
      </div>
      <div className="service-steps">
        <article>
          <span className="service-step-icon">
            <Box size={20} />
          </span>
          <div className="eyebrow">01 · Prepare</div>
          <h2>Handled for the object</h2>
          <p>
            Each piece is checked and prepared for dispatch. Fragile or
            unusually sized objects may need a little more coordination before
            they travel.
          </p>
        </article>
        <article>
          <span className="service-step-icon">
            <MapPinned size={20} />
          </span>
          <div className="eyebrow">02 · Confirm</div>
          <h2>Delivery, made clear</h2>
          <p>
            Shipping and tax are calculated from the current store settings and
            shown in your checkout summary before you place an order. The team
            can help confirm access or delivery questions.
          </p>
        </article>
        <article>
          <span className="service-step-icon">
            <ShieldCheck size={20} />
          </span>
          <div className="eyebrow">03 · Receive</div>
          <h2>Give it a gentle landing</h2>
          <p>
            Antique materials can be sensitive to moisture, direct sunlight and
            abrupt changes in temperature. Ask us for care notes specific to
            your piece.
          </p>
        </article>
      </div>
      <div className="service-note">
        <MessageCircle size={20} />
        <div>
          <strong>Need a closer delivery conversation?</strong>
          <p>
            Before you order, ask about a piece’s dimensions, packing, delivery
            access or condition.
          </p>
          <Link className="market-underlink" href="/contact">
            Speak with Aurelia <ArrowRight size={14} />
          </Link>
        </div>
      </div>
      <div className="shipping-faq-link">
        <span>Have another question?</span>
        <Link href="/faqs">
          Visit our FAQs <ArrowRight size={13} />
        </Link>
      </div>
    </main>
  );
}
