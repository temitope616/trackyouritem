"use client";

import { useState } from "react";
import { Check, Copy, Mail, Phone } from "lucide-react";
import { useCustomerServicePhone } from "@/components/use-customer-service-phone";

export function CustomerServiceContact() {
  const { phone, email, displayPhone, error, loading } = useCustomerServicePhone();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  async function copyNumber() {
    if (!phone) return;
    setCopied(false);
    setCopyError("");
    try {
      await navigator.clipboard.writeText(displayPhone);
      setCopied(true);
    } catch {
      setCopyError("Copy wasn’t available in this browser. You can select the number to copy it.");
    }
  }

  return (
    <section className="customer-contact" id="support" aria-labelledby="customer-contact-title">
      <div className="container customer-contact-inner">
        <div className="customer-contact-photo" aria-hidden="true" />
        <div className="customer-contact-copy">
          <h2 id="customer-contact-title">Customer service</h2>
          <p>Questions about a delivery? Have your tracking number ready when you contact us. Our team is available Monday–Friday, 8am–8pm ET.</p>
        </div>
        <div className="customer-contact-cards">
          {loading ? (
            <div className="customer-contact-card"><span className="customer-contact-muted">Loading contact details…</span></div>
          ) : error ? (
            <div className="customer-contact-card"><span className="customer-contact-muted" role="alert">{error}</span></div>
          ) : !phone && !email ? (
            <div className="customer-contact-card"><span className="customer-contact-muted">Use the support button at the bottom right of a tracking page to send us a message.</span></div>
          ) : (
            <>
              {phone && (
                <div className="customer-contact-card">
                  <span className="customer-contact-icon"><Phone size={20} /></span>
                  <div className="customer-contact-detail">
                    <span className="customer-contact-kicker">Call us</span>
                    <a className="customer-contact-number" href={`tel:${phone}`}>{displayPhone}</a>
                  </div>
                  <div className="customer-contact-actions">
                    <a className="primary-button" href={`tel:${phone}`}>Call now</a>
                    <button className="outline-button" type="button" onClick={() => void copyNumber()}>
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                    <span className="screen-reader-only" role="status">{copied ? "Customer service number copied." : ""}</span>
                  </div>
                </div>
              )}
              {email && (
                <div className="customer-contact-card">
                  <span className="customer-contact-icon"><Mail size={20} /></span>
                  <div className="customer-contact-detail">
                    <span className="customer-contact-kicker">Email us</span>
                    <a className="customer-contact-email" href={`mailto:${email}`}>{email}</a>
                  </div>
                  <div className="customer-contact-actions">
                    <a className="outline-button" href={`mailto:${email}`}>Send email</a>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        {copyError && <p className="customer-contact-copy-error" role="alert">{copyError}</p>}
      </div>
    </section>
  );
}
