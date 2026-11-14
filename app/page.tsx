import Link from "next/link";
import {
  Check, Clock3, Headphones, MapPin,
  PackageCheck, ScanLine, ShieldCheck, Truck,
} from "lucide-react";
import { CustomerServiceContact } from "@/components/customer-service-contact";
import { TrackingSearch } from "@/components/tracking-search";

const journeyStages = [
  { title: "Shipment received", detail: "The sender has shared your tracking details.", icon: ScanLine },
  { title: "Moving through the network", detail: "See the latest scan and its location.", icon: Truck },
  { title: "Out for delivery", detail: "Check the final update as delivery approaches.", icon: MapPin },
];

export default function HomePage() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><PackageCheck size={19} strokeWidth={2.2} /></span>
          parcelpilot
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#support">Customer service</a>
          <Link className="nav-admin" href="/admin">Admin</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> Clear updates. Less guesswork.</div>
          <h1>Know where your delivery <span>stands.</span></h1>
          <p className="hero-description">
            Look up a shipment to review its latest status, delivery estimate, and recorded checkpoints in one place.
          </p>
          <TrackingSearch />
          <div className="hero-footnote"><ShieldCheck size={14} /> Your tracking details are private and secure.</div>
        </div>

        <aside className="journey-card" aria-label="How shipment tracking updates work">
          <div className="journey-card-head">
            <span className="journey-overline">A clearer delivery journey</span>
            <span className="journey-card-icon"><PackageCheck size={19} /></span>
          </div>
          <h2>From the first scan to the front door.</h2>
          <p className="journey-intro">Each update is shown in order, with the time and location provided for that shipment.</p>
          <ol className="journey-stages">
            {journeyStages.map(({ title, detail, icon: Icon }, index) => (
              <li key={title}>
                <span className={`journey-stage-icon ${index === 0 ? "complete" : ""}`}>
                  {index === 0 ? <Check size={14} /> : <Icon size={14} />}
                </span>
                <span className="journey-stage-copy"><strong>{title}</strong><small>{detail}</small></span>
                {index < journeyStages.length - 1 && <span className="journey-connector" aria-hidden="true" />}
              </li>
            ))}
          </ol>
          <div className="journey-note"><Clock3 size={14} /> Updates appear as shipment activity is recorded.</div>
        </aside>
      </section>

      <section className="stats-strip" aria-label="Tracking features">
        <div className="stat-item"><span className="stat-icon"><Clock3 size={17} /></span><div className="stat-copy"><strong>Latest recorded status</strong><span>See where the delivery stands</span></div></div>
        <div className="stat-item"><span className="stat-icon"><MapPin size={17} /></span><div className="stat-copy"><strong>Shipment checkpoints</strong><span>Review location and scan history</span></div></div>
        <div className="stat-item"><span className="stat-icon"><Headphones size={17} /></span><div className="stat-copy"><strong>Customer service</strong><span>Get help with a delivery</span></div></div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <div className="eyebrow"><span className="eyebrow-dot" /> Straightforward by design</div>
          <h2>Everything you need to follow a delivery.</h2>
          <p>Use the tracking number from your sender to find the shipment details they have shared.</p>
        </div>
        <div className="steps-grid">
          <article className="step-card"><div className="step-number">01</div><h3>Find your tracking number</h3><p>Look in the order confirmation or shipping email from the sender.</p></article>
          <article className="step-card"><div className="step-number">02</div><h3>Enter it above</h3><p>We’ll look up the matching shipment record and its latest available details.</p></article>
          <article className="step-card"><div className="step-number">03</div><h3>Check back when you need to</h3><p>See new checkpoints as they are added to the shipment.</p></article>
        </div>
      </section>

      <CustomerServiceContact />

      <footer className="footer">
        <div className="footer-brand"><span className="brand-mark" style={{ width: 25, height: 25, borderRadius: 8 }}><PackageCheck size={14} /></span> parcelpilot</div>
        <span>Clear updates for the deliveries that matter.</span>
        <span>© {new Date().getFullYear()} ParcelPilot</span>
      </footer>
    </main>
  );
}
