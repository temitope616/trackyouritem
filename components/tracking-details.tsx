"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, ChevronRight, Copy, Mail, Phone } from "lucide-react";
import type { Checkpoint, Shipment } from "@/lib/types";
import { ShipmentProgress } from "@/components/shipment-progress";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SupportWidget } from "@/components/support-widget";
import { TrackingSearch } from "@/components/tracking-search";
import { useCustomerServicePhone } from "@/components/use-customer-service-phone";
import { formatDeliveryDate, STATUS_CAPTION, STATUS_HEADLINE, STATUS_SLUG } from "@/lib/shipment-status";

type Props = { trackingId: string };
type ShipmentResponse = { shipment: Shipment; checkpoints: Checkpoint[] };

function formatLocal(value: string, options: Intl.DateTimeFormatOptions) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en-US", options).format(date);
}

export function TrackingDetails({ trackingId }: Props) {
  const { phone, email, displayPhone } = useCustomerServicePhone();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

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

  const historyByDay = useMemo(() => {
    const sorted = [...checkpoints].sort(
      (first, second) => new Date(second.timestamp).getTime() - new Date(first.timestamp).getTime()
    );
    const groups = new Map<string, Checkpoint[]>();
    for (const checkpoint of sorted) {
      const day = formatLocal(checkpoint.timestamp, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
      groups.set(day, [...(groups.get(day) || []), checkpoint]);
    }
    return [...groups.entries()];
  }, [checkpoints]);

  const latest = historyByDay[0]?.[1][0];

  async function copyTrackingNumber() {
    if (!shipment) return;
    try {
      await navigator.clipboard.writeText(shipment.tracking_id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const estimate = shipment && formatDeliveryDate(shipment.estimated_delivery, { weekday: "long", month: "long", day: "numeric" });

  return (
    <>
      <SiteHeader />
      <main className="track-page">
        <div className="track-bar">
          <div className="container track-bar-inner">
            <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={13} /> <span>Tracking</span></nav>
            <TrackingSearch variant="compact" />
          </div>
        </div>

        <div className="container track-content">
          {loading ? (
            <div className="panel loading-state"><div><div className="loading-spinner" /><p>Looking up tracking number {trackingId}…</p></div></div>
          ) : error || !shipment ? (
            <div className="panel error-state">
              <div>
                <h1>We couldn&apos;t find that tracking number</h1>
                <p>{error || "Double-check the tracking number and try again."}</p>
                <p className="error-number">{trackingId}</p>
                <Link className="primary-button" href="/">Try another number</Link>
              </div>
            </div>
          ) : (
            <>
              <section className={`status-card state-${STATUS_SLUG[shipment.status]}`} aria-labelledby="status-headline">
                <div className="status-card-head">
                  <div className="status-main">
                    <span className={`status-badge s-${STATUS_SLUG[shipment.status]}`}>{shipment.status === "On Hold / Paused" ? "On hold" : shipment.status}</span>
                    <h1 id="status-headline">{STATUS_HEADLINE[shipment.status]}</h1>
                    <p>{STATUS_CAPTION[shipment.status]}</p>
                  </div>
                  <div className="status-estimate">
                    {shipment.status === "Delivered" ? (
                      <>
                        <span className="label">Delivered on</span>
                        <strong>{latest ? formatLocal(latest.timestamp, { weekday: "long", month: "long", day: "numeric" }) : "—"}</strong>
                        {latest && <span className="status-estimate-sub">at {formatLocal(latest.timestamp, { hour: "numeric", minute: "2-digit" })}</span>}
                      </>
                    ) : (
                      <>
                        <span className="label">Estimated delivery</span>
                        <strong>{estimate || "Pending"}</strong>
                        <span className="status-estimate-sub">{estimate ? "By end of day" : "An estimate will appear after the next scan"}</span>
                      </>
                    )}
                  </div>
                </div>

                {shipment.status === "On Hold / Paused" && (
                  <div className="hold-alert" role="alert">
                    <AlertTriangle size={18} />
                    <div><strong>Reason for hold</strong><p>{shipment.pause_reason || "Please contact customer service for more information about this hold."}</p></div>
                  </div>
                )}

                <ShipmentProgress status={shipment.status} />

                <div className="status-card-foot">
                  <div className="tracking-number-row">
                    <span className="label">Tracking number</span>
                    <span className="tracking-number">{shipment.tracking_id}</span>
                    <button type="button" className="text-button" onClick={() => void copyTrackingNumber()}>
                      {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  {latest && (
                    <span className="last-update">
                      <span className="live-dot" aria-hidden="true" />
                      Last update {formatLocal(latest.timestamp, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} · {latest.location}
                    </span>
                  )}
                </div>
              </section>

              <div className="track-grid">
                <section className="panel history-panel" aria-labelledby="history-title">
                  <h2 className="panel-title" id="history-title">Travel history</h2>
                  {historyByDay.length ? historyByDay.map(([day, events]) => (
                    <div className="history-day" key={day}>
                      <h3>{day}</h3>
                      <ol>
                        {events.map((checkpoint) => (
                          <li key={checkpoint.id} className={checkpoint.id === latest?.id ? "latest" : ""}>
                            <time dateTime={checkpoint.timestamp}>{formatLocal(checkpoint.timestamp, { hour: "numeric", minute: "2-digit" })}</time>
                            <span className="history-marker" aria-hidden="true" />
                            <div>
                              <strong>{checkpoint.status_description}</strong>
                              <span>{checkpoint.location}</span>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )) : <p className="panel-empty">Scan events will appear here as your package moves.</p>}
                </section>

                <aside className="side-stack">
                  {shipment.image_url && (
                    <section className="panel photo-panel" aria-labelledby="photo-title">
                      <h2 className="panel-title" id="photo-title">Shipment photo</h2>
                      <a href={shipment.image_url} target="_blank" rel="noopener noreferrer" className="photo-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element -- served by our own API route */}
                        <img src={shipment.image_url} alt={`Photo of shipment ${shipment.tracking_id}`} />
                      </a>
                      <p className="photo-caption">Photo provided by the shipper. Select to view full size.</p>
                    </section>
                  )}

                  <section className="panel details-panel" aria-labelledby="details-title">
                    <h2 className="panel-title" id="details-title">Shipment details</h2>
                    <dl>
                      <div><dt>Ship to</dt><dd><strong>{shipment.recipient_name}</strong>{shipment.delivery_address}</dd></div>
                      <div><dt>Ship from</dt><dd>{shipment.origin_address}</dd></div>
                      <div><dt>Shipped</dt><dd>{formatLocal(shipment.created_at, { month: "long", day: "numeric", year: "numeric" })}</dd></div>
                      <div><dt>Service</dt><dd>ParcelPilot Ground</dd></div>
                    </dl>
                  </section>

                  <section className="panel help-panel">
                    <h2>Need help with this delivery?</h2>
                    {phone ? (
                      <a className="help-phone" href={`tel:${phone}`}><Phone size={15} /> {displayPhone}</a>
                    ) : null}
                    {email ? (
                      <a className="help-email" href={`mailto:${email}?subject=${encodeURIComponent(`Shipment ${shipment.tracking_id}`)}`}><Mail size={15} /> {email}</a>
                    ) : null}
                    <p>Use the support button at the bottom right of this page to send us a message about this shipment.</p>
                  </section>
                </aside>
              </div>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
      <SupportWidget />
    </>
  );
}
