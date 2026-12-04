import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpenText,
  Compass,
  PackageCheck,
} from "lucide-react";
export const metadata: Metadata = {
  title: "About Aurelia",
  description:
    "The story behind Aurelia Antiques: a considered collection of objects chosen for craft, history and enduring character.",
};
export default function AboutPage() {
  return (
    <main className="editorial-page about-page">
      <section className="editorial-hero about-hero">
        <div className="eyebrow">Aurelia Antiques · New Delhi</div>
        <h1>
          A life already lived.
          <br />
          <em>A place not yet found.</em>
        </h1>
        <p>
          We believe the most compelling rooms are built slowly, around objects
          that carry a little of their past with them.
        </p>
        <span className="editorial-hero-mark">A</span>
      </section>
      <section className="editorial-story-grid">
        <div className="editorial-side-note">
          <span className="eyebrow">Our point of view</span>
          <strong>
            Keep the things
            <br />
            that keep a story.
          </strong>
          <span className="editorial-rule" />
          <small>
            Objects with a past.
            <br />
            Made for your present.
          </small>
        </div>
        <div className="editorial-story-copy">
          <div className="eyebrow">An independent eye</div>
          <h2>Good antiques make a home feel like yours.</h2>
          <p>
            Aurelia is a considered collection of furniture, lighting, art and
            decorative objects gathered for their craft, character and sense of
            place. We look for pieces that still feel alive: a thoughtful line,
            a hand-worked surface, a small detail that rewards another look.
          </p>
          <p>
            Every listing is catalogued individually, with the period, origin,
            material and condition recorded alongside the description. Age
            leaves its mark. We believe you should be able to understand those
            marks before you decide.
          </p>
          <p>
            And because an old object often comes with a few questions, our team
            is here to share further details, photographs and delivery guidance.
          </p>
          <Link className="market-underlink" href="/contact">
            Talk with our team <ArrowRight size={14} />
          </Link>
        </div>
      </section>
      <section className="about-values">
        <div className="eyebrow">The Aurelia approach</div>
        <h2>Look closer. Choose well.</h2>
        <div className="about-value-grid">
          <article>
            <BadgeCheck size={19} />
            <strong>Considered, not crowded</strong>
            <p>
              A focused catalogue of singular pieces, selected one at a time.
            </p>
          </article>
          <article>
            <BookOpenText size={19} />
            <strong>Details in the open</strong>
            <p>
              Period, origin and condition notes help you make an informed
              choice.
            </p>
          </article>
          <article>
            <PackageCheck size={19} />
            <strong>Prepared with care</strong>
            <p>
              We give every object thoughtful handling on its way to a new home.
            </p>
          </article>
          <article>
            <Compass size={19} />
            <strong>A personal conversation</strong>
            <p>
              Ask about dimensions, photographs or a closer look before you
              choose.
            </p>
          </article>
        </div>
      </section>
      <section className="about-bottom-cta">
        <div>
          <div className="eyebrow">The collection is waiting</div>
          <h2>Find the piece that feels like it was always yours.</h2>
        </div>
        <Link className="btn btn-market-primary" href="/products">
          Explore the collection <ArrowRight size={15} />
        </Link>
      </section>
    </main>
  );
}
