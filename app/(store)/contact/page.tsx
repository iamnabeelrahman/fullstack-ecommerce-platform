import { MapPin, MessageCircle } from "lucide-react";
import ContactForm from "@/components/ContactForm";
export default function ContactPage() {
  return (
    <main className="store-container">
      <div className="page-heading">
        <div className="heading-copy">
          <div className="eyebrow">A personal service</div>
          <h1>Visit, ask, discover.</h1>
          <p>
            Tell us what caught your eye. Our team can share condition notes,
            provenance details and delivery options.
          </p>
        </div>
      </div>
      <div className="page-grid page-grid-wide">
        <section>
          <div className="callout" style={{ marginBottom: 13 }}>
            <strong>
              <MapPin size={15} /> Aurelia House
            </strong>
            12, Sunder Nagar Market
            <br />
            New Delhi, Delhi 110003
            <br />
            By appointment, Tuesday–Saturday
          </div>
          <div className="callout">
            <strong>
              <MessageCircle size={15} /> A note from our team
            </strong>
            Antiques are best understood up close. Ask us for additional
            photographs, dimensions or a video viewing before you decide.
          </div>
        </section>
        <div>
          <div className="eyebrow" style={{ marginBottom: 9 }}>
            Send a note
          </div>
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
