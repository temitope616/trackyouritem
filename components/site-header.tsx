"use client";

import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { BrandLink } from "@/components/brand";
import { useCustomerServicePhone } from "@/components/use-customer-service-phone";

export function SiteHeader() {
  const { phone, email, displayPhone } = useCustomerServicePhone();

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="container utility-inner">
          <span>Package tracking &amp; delivery updates</span>
          <div className="utility-links">
            {phone && <a href={`tel:${phone}`}><Phone size={12} /> {displayPhone}</a>}
            {email && <a className="utility-email" href={`mailto:${email}`}><Mail size={12} /> {email}</a>}
            <Link href="/#support">Help &amp; contact</Link>
          </div>
        </div>
      </div>
      <div className="main-nav">
        <div className="container main-nav-inner">
          <BrandLink />
          <nav className="nav-links" aria-label="Main navigation">
            <Link href="/#track">Track</Link>
            <Link href="/#statuses">Status guide</Link>
            <Link href="/#faq">FAQs</Link>
            <Link href="/#support">Customer service</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
