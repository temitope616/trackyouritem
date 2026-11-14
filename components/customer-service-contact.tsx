"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Phone } from "lucide-react";
import { useCustomerServicePhone } from "@/components/use-customer-service-phone";

export function CustomerServiceContact() {
  const { phone, displayPhone, error, loading } = useCustomerServicePhone();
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
      <div className="customer-contact-icon"><Phone size={19} /></div>
      <div className="customer-contact-copy">
        <span className="customer-contact-kicker">US customer service</span>
        <h2 id="customer-contact-title">Prefer to talk?</h2>
        {loading ? (
          <p>Loading the current customer service number…</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : phone ? (
          <a className="customer-contact-number" href={`tel:${phone}`}>{displayPhone}</a>
        ) : (
          <p>Our customer service number will appear here once it’s set by the team.</p>
        )}
      </div>
      {phone && (
        <div className="customer-contact-actions">
          <a className="primary-button" href={`tel:${phone}`}>Call customer service <ArrowUpRight size={15} /></a>
          <button className="outline-button" type="button" onClick={() => void copyNumber()}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy number"}
          </button>
          <span className="screen-reader-only" role="status">{copyError || (copied ? "Customer service number copied." : "")}</span>
        </div>
      )}
      {!phone && !loading && !error && (
        <a className="outline-button customer-contact-admin" href="/admin">Set up customer service <ArrowUpRight size={14} /></a>
      )}
      {copyError && <p className="customer-contact-copy-error" role="alert">{copyError}</p>}
    </section>
  );
}
