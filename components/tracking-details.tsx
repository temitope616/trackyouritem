"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle, ArrowLeft, CalendarDays, Check, ChevronRight, Clock3,
  Headphones, PackageCheck, ShieldCheck, Truck,
} from "lucide-react";
import type { Checkpoint, Shipment, ShipmentStatus } from "@/lib/types";
import { SupportWidget } from "@/components/support-widget";
import { useCustomerServicePhone } from "@/components/use-customer-service-phone";

type Props = { trackingId: string };
type ShipmentResponse = { shipment: Shipment; checkpoints: Checkpoint[] };

const statusCaptions: Record<ShipmentStatus, string> = {
  "In Transit": "Your package is making its way to you.",
  "Out for Delivery": "Your package is with the local delivery team.",
  "On Hold / Paused": "The shipment is temporarily paused.",
  Delivered: "Your package has been delivered.",
};

function formatDate(value: string | null, options: Intl.DateTimeFormatOptions) {
  if (!value) return "To be confirmed";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "To be confirmed" : new Intl.DateTimeFormat("en-US", options).format(date);
}

export function TrackingDetails({ trackingId }: Props) {
  const { phone } = useCustomerServicePhone();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadShipment = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch(`/api/shipments/${encodeURIComponent(trackingId)}`, {
        cache: "no-store",
        signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't load this shipment.");
      const data = result as ShipmentResponse;
      setShipment(data.shipment);
      setCheckpoints(data.checkpoints || []);
      setError("");
    } catch (loadError) {
      if (loadError instanceof Error && loadError.name === "AbortError") return;
      setError(loadError instanceof Error ? loadError.message : "We couldn't load this shipment.");
    } finally {
      setLoading(false);
    }
  }, [trackingId]);

  useEffect(() => {
    const controller = new AbortController();
    void loadShipment(controller.signal);
    return () => controller.abort();
  }, [loadShipment]);

  useEffect(() => {
    const intervalId = window.setInterval(() => { void loadShipment(); }, 15000);
    return () => window.clearInterval(intervalId);
  }, [loadShipment]);

  const sortedCheckpoints = [...checkpoints].sort(
    (first, second) => new Date(second.timestamp).getTime() - new Date(first.timestamp).getTime()
  );

  return (
    <main className="subpage">
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><PackageCheck size={19} strokeWidth={2.2} /></span>
          parcelpilot
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/">Track another package <ArrowLeft size={13} /></Link>
          <a className="nav-admin" href={phone ? `tel:${phone}` : "/#support"}><Headphones size={14} /> Need help?</a>
        </nav>
      </header>

      <div className="subpage-main">
        <div className="breadcrumb"><Link href="/">Home</Link><ChevronRight size={13} /> Track a package</div>
        {loading ? (
          <div className="panel loading-state"><div><div className="loading-spinner" /><p style={{ color: "#89958f", fontSize: 12, marginTop: 14 }}>Finding your shipment…</p></div></div>
        ) : error || !shipment ? (
          <div className="panel error-state">
            <div>
              <span className="empty-icon"><PackageCheck size={22} /></span>
              <h2>We couldn&apos;t find that package</h2>
              <p>{error || "Double-check the tracking number and try again. Tracking numbers are case-insensitive."}</p>
              <Link className="primary-button small-button" href="/">Try another number <ArrowLeft size={13} /></Link>
            </div>
          </div>
        ) : (
          <>
            <div className="track-heading">
              <div><h1>Your delivery, at a glance.</h1><p>Here&apos;s the latest on your package&apos;s journey.</p></div>
              <div className="shipment-id">{shipment.tracking_id}</div>
            </div>

            {shipment.status === "On Hold / Paused" && (
              <section className="hold-alert" role="alert">
                <span className="hold-alert-icon"><AlertTriangle size={18} /></span>
                <div><strong>Your shipment is on hold</strong><p>{shipment.pause_reason || "Please contact support for more information about this pause."}</p></div>
              </section>
            )}

            <div className="tracking-layout">
              <div>
                <section className="panel package-panel">
                  <div className="panel-title">Package overview</div>
                  <div className="package-grid">
                    <div className="package-fact"><div className="fact-label">Recipient</div><div className="fact-value">{shipment.recipient_name}</div></div>
                    <div className="package-fact"><div className="fact-label">Estimated delivery</div><div className="fact-value">{formatDate(shipment.estimated_delivery, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</div></div>
                    <div className="package-fact"><div className="fact-label">From</div><div className="fact-value muted">{shipment.origin_address}</div></div>
                    <div className="package-fact"><div className="fact-label">Delivering to</div><div className="fact-value muted">{shipment.delivery_address}</div></div>
                  </div>
                  <div className="status-bar">
                    <div className="status-bar-left">
                      <span className="status-icon">{shipment.status === "Delivered" ? <Check size={17} /> : shipment.status === "On Hold / Paused" ? <Clock3 size={17} /> : <Truck size={17} />}</span>
                      <div><div className="status-name">{shipment.status}</div><div className="status-caption">{statusCaptions[shipment.status]}</div></div>
                    </div>
                    <span className="connection-note"><span /> Refreshes every 15 seconds</span>
                  </div>
                </section>

                <section className="panel" style={{ marginTop: 15 }}>
                  <div className="panel-title">Shipment journey</div>
                  {sortedCheckpoints.length ? (
                    <div className="timeline-wrap">
                      {sortedCheckpoints.map((checkpoint, index) => (
                        <article className="timeline-item" key={checkpoint.id}>
                          <span className="timeline-marker" style={index === 0 ? undefined : { background: "#77a784", borderColor: "#e1eee3" }} />
                          <div>
                            <div className="timeline-place">{checkpoint.location}</div>
                            <div className="timeline-description">{checkpoint.status_description}</div>
                            <time className="timeline-date" dateTime={checkpoint.timestamp}>
                              {formatDate(checkpoint.timestamp, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}
                            </time>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : <div className="timeline-wrap"><p className="timeline-description">Shipment updates will appear here as your package moves.</p></div>}
                </section>
              </div>

              <aside className="side-stack">
                <section className="panel delivery-card">
                  <h3>Estimated arrival</h3>
                  <div className="delivery-date-large">
                    <span className="calendar-icon"><CalendarDays size={19} /></span>
                    <div><strong>{formatDate(shipment.estimated_delivery, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })}</strong><span>Delivery date</span></div>
                  </div>
                </section>
                <section className="panel carrier-card">
                  <div className="carrier-head"><strong>Shipment details</strong><span>Verified</span></div>
                  <div className="carrier-name"><span className="carrier-logo"><PackageCheck size={16} /></span><span>ParcelPilot delivery</span></div>
                </section>
                <section className="panel info-card"><ShieldCheck size={14} style={{ verticalAlign: "middle", marginRight: 6, color: "#4b8b63" }} /> This page checks for shipment updates every 15 seconds.</section>
              </aside>
            </div>
          </>
        )}
      </div>
      <footer className="footer"><div className="footer-brand"><span className="brand-mark" style={{ width: 25, height: 25, borderRadius: 8 }}><PackageCheck size={14} /></span> parcelpilot</div><span>Thoughtful tracking for every delivery.</span><span>© {new Date().getFullYear()} ParcelPilot</span></footer>
      <SupportWidget />
    </main>
  );
}
