import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about shopping antiques, product condition, delivery, payment, accounts and visiting Aurelia.",
};
const questions = [
  {
    question: "Can I browse or save a basket without an account?",
    answer:
      "Yes. The collection, search, product details and basket are open to everyone. Your basket is saved on this device. You will need a customer account to place an order, and your basket stays with you through sign-in or registration on the same device.",
  },
  {
    question: "How do I understand a piece’s condition?",
    answer:
      "Each listing includes a condition description alongside its period, origin and materials. Age and use can leave marks; if you would like more photographs or a closer explanation before choosing, send us an enquiry about the piece.",
  },
  {
    question: "Can I ask for more photographs or dimensions?",
    answer:
      "Of course. Use the contact form and include the product name or link. Our team can help with additional photographs, dimensions and a closer viewing conversation.",
  },
  {
    question: "How are delivery costs calculated?",
    answer:
      "Shipping and tax use the current store settings and appear in your checkout summary before you place the order. If a piece is unusually large or you have access questions, contact us before ordering so we can talk it through.",
  },
  {
    question: "Which payment options are available?",
    answer:
      "Checkout currently supports cash on delivery and bank transfer. For bank transfer, instructions are shared after the order is received and confirmed. Card payments are not collected through this site.",
  },
  {
    question: "Can I change or cancel an order?",
    answer:
      "Please contact us as soon as possible with your order reference. We will check the order’s current status and explain what options are available; arrangements depend on how far the order has progressed.",
  },
  {
    question: "Can I visit Aurelia House?",
    answer:
      "Yes, visits are by appointment at 12, Sunder Nagar Market, New Delhi. Please use the contact page to arrange a time and let us know which pieces you would like to see.",
  },
];
export default function FaqsPage() {
  return (
    <main className="editorial-page faq-page">
      <div className="service-page-heading">
        <div className="eyebrow">A few useful notes</div>
        <h1>Frequently asked questions</h1>
        <p>
          Thoughtful answers for a thoughtful purchase. If you don’t see what
          you need, we’re happy to help personally.
        </p>
      </div>
      <div className="faq-layout">
        <div className="faq-list">
          {questions.map((item, index) => (
            <details
              className="faq-item"
              key={item.question}
              open={index === 0}
            >
              <summary>
                <span className="faq-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <strong>{item.question}</strong>
                <span className="faq-toggle" aria-hidden="true">
                  +
                </span>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
        <aside className="faq-contact">
          <div className="eyebrow">Still looking for an answer?</div>
          <h2>Let’s talk it through.</h2>
          <p>
            Our team can help with condition, provenance notes, delivery or a
            viewing.
          </p>
          <Link className="btn btn-market-primary" href="/contact">
            Contact Aurelia <ArrowRight size={14} />
          </Link>
        </aside>
      </div>
    </main>
  );
}
