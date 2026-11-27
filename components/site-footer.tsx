import Link from "next/link";
import { BrandLink } from "@/components/brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <BrandLink />
          <p>Shipment status, delivery estimates, and travel history for packages shipped with ParcelPilot.</p>
        </div>
        <div>
          <h3>Tracking</h3>
          <Link href="/#track">Track a package</Link>
          <Link href="/#statuses">Tracking status guide</Link>
        </div>
        <div>
          <h3>Support</h3>
          <Link href="/#support">Customer service</Link>
          <Link href="/#faq">Frequently asked questions</Link>
        </div>
      </div>
      <div className="container footer-legal">
        <span>© {new Date().getFullYear()} ParcelPilot. All rights reserved.</span>
        <span>Delivery dates are estimates and may change.</span>
      </div>
    </footer>
  );
}
