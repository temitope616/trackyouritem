import { CustomerServiceContact } from "@/components/customer-service-contact";
import { RoadScene } from "@/components/road-scene";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TrackingSearch } from "@/components/tracking-search";
import { STATUS_GUIDE, STATUS_SLUG } from "@/lib/shipment-status";

const FAQS = [
  {
    question: "Where do I find my tracking number?",
    answer: "Your tracking number is in the shipping confirmation email or text from the sender, and on the shipping label. It is 10 to 50 letters and numbers long, with no spaces.",
  },
  {
    question: "How often is tracking updated?",
    answer: "A new event is added each time your package is scanned or its status changes. A tracking page that is open checks for new events every 15 seconds, so you don’t need to refresh it.",
  },
  {
    question: "My shipment is on hold. What should I do?",
    answer: "The reason for the hold is shown at the top of the tracking page. If it asks for information, or the hold lasts more than two business days, contact customer service with your tracking number.",
  },
  {
    question: "Why did my estimated delivery date change?",
    answer: "Estimates are updated when weather, volume, or a delivery exception affects the route. The tracking page always shows the latest estimate.",
  },
  {
    question: "The tracking number isn’t found.",
    answer: "Check that the number matches your confirmation exactly, without spaces. If it still isn’t found, contact customer service and we’ll look it up for you.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero" id="track">
          <div className="container hero-inner">
            <h1>Track your package</h1>
            <p className="hero-description">Enter your tracking number to see where your shipment is, when it’s expected to arrive, and every scan along the way.</p>
            <div className="hero-search-card">
              <TrackingSearch />
              <p className="hero-help">Can’t find your number? <a href="#faq">See where to look</a></p>
            </div>
          </div>
          <RoadScene />
        </section>

        <div className="container info-grid">
          <section className="content-section" id="statuses" aria-labelledby="statuses-title">
            <h2 id="statuses-title">What your tracking status means</h2>
            <dl className="status-guide">
              {STATUS_GUIDE.map(({ status, description }) => (
                <div className="status-guide-row" key={status}>
                  <dt><span className={`status-badge s-${STATUS_SLUG[status]}`}>{status === "On Hold / Paused" ? "On hold" : status}</span></dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="content-section" id="faq" aria-labelledby="faq-title">
            <h2 id="faq-title">Frequently asked questions</h2>
            <div className="faq-list">
              {FAQS.map(({ question, answer }) => (
                <details className="faq-item" key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <CustomerServiceContact />
      </main>
      <SiteFooter />
    </>
  );
}
