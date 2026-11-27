"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownToLine, Check, ChevronDown, CirclePause, Headphones,
  Clock3, LogOut, PackageCheck, Phone, Plus, Save, Search, ShieldCheck, Truck,
} from "lucide-react";
import type { Shipment, ShipmentStatus, SupportRequest } from "@/lib/types";
import { COUNTRY_CODES, formatPhoneNumber, splitPhoneNumber } from "@/lib/support-phone";
import { BrandLink } from "@/components/brand";
import { ImagePicker } from "@/components/image-picker";
import { ShipmentEditor } from "@/components/shipment-editor";

type CarrierStyle = "FedEx" | "UPS" | "USPS";
type DateFilter = "all" | "today" | "week" | "custom";
type ShipmentForm = {
  tracking_id: string;
  recipient_name: string;
  delivery_address: string;
  origin_address: string;
  estimated_delivery: string;
};

const STATUSES: ShipmentStatus[] = ["In Transit", "Out for Delivery", "On Hold / Paused", "Delivered"];
const EMPTY_FORM: ShipmentForm = {
  tracking_id: "",
  recipient_name: "",
  delivery_address: "",
  origin_address: "",
  estimated_delivery: "",
};

function randomCharacters(alphabet: string, length: number) {
  const values = new Uint32Array(length);
  window.crypto.getRandomValues(values);
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join("");
}

function generateTrackingId(carrier: CarrierStyle) {
  const digits = "0123456789";
  if (carrier === "FedEx") return randomCharacters(digits, 12);
  if (carrier === "USPS") return `94${randomCharacters(digits, 20)}`;
  return `1Z${randomCharacters("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ", 6)}${randomCharacters(digits, 2)}${randomCharacters(digits, 8)}`;
}

function formatDate(value: string | null, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not set" : new Intl.DateTimeFormat("en-US", options).format(date);
}

function localDateKey(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Turns a stored +E.164 number into the dashboard's country dropdown and local-number fields. */
function contactFields(phone: string, knownCode = "") {
  if (!phone) return { choice: "1", custom: "", local: "" };
  const { countryCode, localNumber } = splitPhoneNumber(phone, knownCode);
  const listed = COUNTRY_CODES.some((country) => country.code === countryCode);
  return listed
    ? { choice: countryCode, custom: "", local: localNumber }
    : { choice: "other", custom: countryCode ? `+${countryCode}` : "", local: localNumber };
}

async function responseJson(response: Response) {
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Something went wrong.");
  return result;
}

export function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loginPasscode, setLoginPasscode] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<ShipmentForm>(EMPTY_FORM);
  const [createImage, setCreateImage] = useState<string | null | undefined>(undefined);
  const [carrier, setCarrier] = useState<CarrierStyle>("FedEx");
  const [formError, setFormError] = useState("");
  const [controlStatus, setControlStatus] = useState<ShipmentStatus>("In Transit");
  const [pauseReason, setPauseReason] = useState("");
  const [checkpointLocation, setCheckpointLocation] = useState("");
  const [checkpointDescription, setCheckpointDescription] = useState("");
  const [savingControl, setSavingControl] = useState(false);
  const [controlMessage, setControlMessage] = useState("");
  const [controlSucceeded, setControlSucceeded] = useState(false);
  const [countryChoice, setCountryChoice] = useState("1");
  const [customCode, setCustomCode] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneMessage, setPhoneMessage] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const loadShipments = useCallback(async () => {
    const result = await responseJson(await fetch("/api/admin/shipments", { cache: "no-store" }));
    const nextShipments = result.shipments as Shipment[];
    setShipments(nextShipments);
    setSelectedId((current) => current && nextShipments.some((shipment) => shipment.id === current) ? current : nextShipments[0]?.id || "");
    setError("");
  }, []);

  const loadSiteSettings = useCallback(async () => {
    const result = await responseJson(await fetch("/api/admin/settings", { cache: "no-store" }));
    if (typeof result.phone !== "string") throw new Error("The customer service settings response was invalid.");
    const fields = contactFields(result.phone, typeof result.phone_code === "string" ? result.phone_code : "");
    setCountryChoice(fields.choice);
    setCustomCode(fields.custom);
    setPhoneInput(fields.local);
    setEmailInput(typeof result.email === "string" ? result.email : "");
    setPhoneError("");
  }, []);

  const loadSupportRequests = useCallback(async () => {
    const result = await responseJson(await fetch("/api/admin/support", { cache: "no-store" }));
    setSupportRequests(result.requests as SupportRequest[]);
  }, []);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const result = await responseJson(await fetch("/api/admin/session", { cache: "no-store" }));
        if (!active) return;
        if (!result.authenticated) {
          setAuthenticated(false);
          setLoading(false);
          return;
        }
        setAuthenticated(true);
        await Promise.all([loadShipments(), loadSiteSettings(), loadSupportRequests()]);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load the dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void checkSession();
    return () => { active = false; };
  }, [loadShipments, loadSiteSettings, loadSupportRequests]);

  const selectedShipment = shipments.find((shipment) => shipment.id === selectedId);

  const selectedStatus = selectedShipment?.status;
  const selectedPauseReason = selectedShipment?.pause_reason;

  useEffect(() => {
    if (!selectedStatus) return;
    setControlStatus(selectedStatus);
    setPauseReason(selectedPauseReason || "");
  }, [selectedId, selectedStatus, selectedPauseReason]);

  useEffect(() => {
    setControlMessage("");
    setControlSucceeded(false);
  }, [selectedId]);

  const filteredShipments = useMemo(() => {
    const query = search.trim().toLowerCase();
    const today = localDateKey(new Date());
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    return shipments.filter((shipment) => {
      const createdDate = localDateKey(shipment.created_at);
      const matchesSearch = !query ||
        shipment.recipient_name.toLowerCase().includes(query) ||
        shipment.tracking_id.toLowerCase().includes(query);
      let matchesDate = true;
      if (dateFilter === "today") matchesDate = createdDate === today;
      if (dateFilter === "week") matchesDate = createdDate >= localDateKey(weekStart) && createdDate <= today;
      if (dateFilter === "custom") {
        matchesDate = (!fromDate || createdDate >= fromDate) && (!toDate || createdDate <= toDate);
      }
      return matchesSearch && matchesDate;
    });
  }, [dateFilter, fromDate, search, shipments, toDate]);

  const shipmentGroups = useMemo(() => {
    const groups = new Map<string, Shipment[]>();
    for (const shipment of shipments) {
      const dateLabel = formatDate(shipment.created_at);
      groups.set(dateLabel, [...(groups.get(dateLabel) || []), shipment]);
    }
    return [...groups.entries()];
  }, [shipments]);

  const counts = useMemo(() => ({
    total: shipments.length,
    moving: shipments.filter((shipment) => shipment.status === "In Transit" || shipment.status === "Out for Delivery").length,
    onHold: shipments.filter((shipment) => shipment.status === "On Hold / Paused").length,
    delivered: shipments.filter((shipment) => shipment.status === "Delivered").length,
  }), [shipments]);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    try {
      await responseJson(await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: loginPasscode }),
      }));
      setAuthenticated(true);
      setLoading(true);
      try {
        await Promise.all([loadShipments(), loadSiteSettings(), loadSupportRequests()]);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Could not load shipments.");
      }
    } catch (loginRequestError) {
      setLoginError(loginRequestError instanceof Error ? loginRequestError.message : "Could not sign in.");
    } finally {
      setLoginBusy(false);
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setShipments([]);
  }

  async function saveCustomerServicePhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPhoneMessage("");
    setPhoneError("");
    setSavingPhone(true);
    try {
      const result = await responseJson(await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country_code: countryChoice === "other" ? customCode : countryChoice,
          local_number: phoneInput,
          email: emailInput,
        }),
      }));
      const fields = contactFields(result.phone, result.phone_code);
      setCountryChoice(fields.choice);
      setCustomCode(fields.custom);
      setPhoneInput(fields.local);
      setEmailInput(result.email);
      const saved = [result.phone && formatPhoneNumber(result.phone, result.phone_code), result.email].filter(Boolean).join(" and ");
      setPhoneMessage(`Customer service details saved: ${saved}.`);
    } catch (saveError) {
      setPhoneError(saveError instanceof Error ? saveError.message : "Could not save the customer service details.");
    } finally {
      setSavingPhone(false);
    }
  }

  function replaceShipment(updated: Shipment) {
    setShipments((current) => current.map((shipment) => shipment.id === updated.id ? updated : shipment));
  }

  function removeShipment(id: string) {
    const remaining = shipments.filter((shipment) => shipment.id !== id);
    setShipments(remaining);
    setSelectedId(remaining[0]?.id || "");
  }

  function updateForm(field: keyof ShipmentForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function createShipment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setCreating(true);
    try {
      const result = await responseJson(await fetch("/api/admin/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, image: createImage || undefined }),
      }));
      setShipments((current) => [result.shipment as Shipment, ...current]);
      setSelectedId(result.shipment.id);
      setCreateOpen(false);
      setForm(EMPTY_FORM);
      setCreateImage(undefined);
    } catch (createError) {
      setFormError(createError instanceof Error ? createError.message : "Could not create shipment.");
    } finally {
      setCreating(false);
    }
  }

  async function saveControl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedShipment) return;
    setControlMessage("");
    setControlSucceeded(false);
    if (controlStatus === "On Hold / Paused" && !pauseReason.trim()) {
      setControlMessage("Add a clear pause reason before putting this shipment on hold.");
      return;
    }
    const hasLocation = Boolean(checkpointLocation.trim());
    const hasDescription = Boolean(checkpointDescription.trim());
    if (hasLocation !== hasDescription) {
      setControlMessage("Enter both a checkpoint location and update, or leave both blank.");
      return;
    }

    setSavingControl(true);
    try {
      const body: {
        status: ShipmentStatus;
        pause_reason?: string;
        checkpoint?: { location: string; status_description: string };
      } = { status: controlStatus };
      if (controlStatus === "On Hold / Paused") body.pause_reason = pauseReason.trim();
      if (hasLocation && hasDescription) {
        body.checkpoint = { location: checkpointLocation.trim(), status_description: checkpointDescription.trim() };
      }
      const result = await responseJson(await fetch(`/api/admin/shipments/${selectedShipment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }));
      setShipments((current) => current.map((shipment) => shipment.id === selectedShipment.id ? result.shipment as Shipment : shipment));
      setCheckpointLocation("");
      setCheckpointDescription("");
      setControlSucceeded(true);
      setControlMessage("Shipment status and checkpoints saved.");
    } catch (saveError) {
      setControlMessage(saveError instanceof Error ? saveError.message : "Could not save shipment changes.");
    } finally {
      setSavingControl(false);
    }
  }

  if (authenticated === null || (authenticated && loading)) {
    return <main className="admin-shell"><header className="topbar"><BrandLink /></header><div className="loading-state"><div><div className="loading-spinner" /><p>Loading secure workspace…</p></div></div></main>;
  }

  if (!authenticated) {
    return (
      <main className="admin-shell">
        <header className="topbar"><BrandLink /><Link href="/" className="text-button">Back to tracking site</Link></header>
        <div className="admin-login-wrap">
          <section className="login-card">
            <span className="login-icon"><ShieldCheck size={21} /></span>
            <h1>Welcome back.</h1>
            <p>Sign in with your admin passcode to manage shipments and keep every delivery moving.</p>
            {loginError && <div className="form-error" role="alert">{loginError}</div>}
            <form onSubmit={submitLogin}>
              <div className="form-field"><label htmlFor="admin-passcode">Admin passcode</label><input id="admin-passcode" type="password" autoComplete="current-password" value={loginPasscode} onChange={(event) => setLoginPasscode(event.target.value)} required /></div>
              <button className="primary-button" type="submit" disabled={loginBusy}>{loginBusy ? "Signing in…" : "Sign in securely"} <ShieldCheck size={14} /></button>
            </form>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <header className="topbar">
        <div className="topbar-left"><BrandLink /><span className="topbar-tag">Operations</span></div>
        <div className="admin-actions"><span className="connection-note"><span /> Secure admin session</span><button className="outline-button" type="button" onClick={logout}><LogOut size={13} /> Sign out</button></div>
      </header>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="sidebar-label">Workspace</div>
          <a className="sidebar-link active" href="#overview"><Activity size={15} /> Overview</a>
          <a className="sidebar-link" href="#shipments"><Truck size={15} /> Shipments</a>
          <a className="sidebar-link" href="#support-requests"><Headphones size={15} /> Support requests</a>
          <a className="sidebar-link" href="#controls"><CirclePause size={15} /> Package controls</a>
          <a className="sidebar-link" href="#site-settings"><Phone size={15} /> Site settings</a>
          <div className="sidebar-label" style={{ marginTop: 28 }}>Quick actions</div>
          <button className="sidebar-link" onClick={() => setCreateOpen(true)} type="button" style={{ width: "100%", border: 0, background: "transparent", cursor: "pointer", textAlign: "left" }}><Plus size={15} /> New shipment</button>
          <div className="admin-sidebar-note"><ShieldCheck size={14} style={{ verticalAlign: "middle", marginRight: 5, color: "#4b8b63" }} /> Tracking pages refresh every 15 seconds.</div>
        </aside>

        <section className="admin-main">
          <div className="admin-top" id="overview">
            <div><h1>Shipment overview</h1><p>Keep an eye on every package and its progress.</p></div>
            <div className="admin-actions"><button className="outline-button" type="button" onClick={() => void Promise.all([loadShipments(), loadSupportRequests()])}><ArrowDownToLine size={13} /> Refresh</button><button className="primary-button" type="button" onClick={() => { setFormError(""); setCreateOpen(true); }}><Plus size={14} /> Create shipment</button></div>
          </div>

          {error && <div className="admin-error-banner" role="alert">{error}</div>}
          <div className="admin-stats">
            <article className="admin-stat"><div className="admin-stat-label">Total shipments</div><div className="admin-stat-value">{counts.total}<PackageCheck size={16} /></div></article>
            <article className="admin-stat"><div className="admin-stat-label">In progress</div><div className="admin-stat-value">{counts.moving}<Truck size={16} /></div></article>
            <article className="admin-stat"><div className="admin-stat-label">On hold</div><div className="admin-stat-value">{counts.onHold}<Clock3 size={16} /></div></article>
            <article className="admin-stat"><div className="admin-stat-label">Delivered</div><div className="admin-stat-value">{counts.delivered}<Check size={16} /></div></article>
          </div>

          <section className="admin-card" id="shipments">
            <div className="admin-card-head">
              <div><h2>All shipments</h2><p>{filteredShipments.length} shipment{filteredShipments.length === 1 ? "" : "s"} match your filters</p></div>
              <div className="admin-filters">
                <div className="filter-search" style={{ display: "flex", alignItems: "center", gap: 7 }}><Search size={13} color="#96a29b" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search recipient or ID" aria-label="Search recipient or tracking ID" style={{ width: "100%", minWidth: 0, border: 0, outline: 0, fontSize: 10 }} /></div>
                <select className="filter-select" value={dateFilter} onChange={(event) => setDateFilter(event.target.value as DateFilter)} aria-label="Filter by creation date">
                  <option value="all">All dates</option><option value="today">Today</option><option value="week">Past week</option><option value="custom">Custom range</option>
                </select>
                {dateFilter === "custom" && <div className="date-range"><input type="date" aria-label="From date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /><span>to</span><input type="date" aria-label="To date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></div>}
              </div>
            </div>
            <div className="table-wrap">
              <table className="shipment-table">
                <thead><tr><th>Recipient</th><th>Tracking number</th><th>Status</th><th>Created</th><th>Est. delivery</th><th>Action</th></tr></thead>
                <tbody>
                  {filteredShipments.length ? filteredShipments.map((shipment) => (
                    <tr key={shipment.id}>
                      <td className="table-name">
                        <div className="table-name-wrap">
                          {/* eslint-disable-next-line @next/next/no-img-element -- served by our own API route */}
                          {shipment.image_url ? <img className="table-thumb" src={shipment.image_url} alt="" /> : <span className="table-thumb empty" aria-hidden="true"><PackageCheck size={14} /></span>}
                          <div>{shipment.recipient_name}<span className="table-sub">{shipment.delivery_address}</span></div>
                        </div>
                      </td>
                      <td>{shipment.tracking_id}</td>
                      <td><span className={`table-status ${shipment.status === "On Hold / Paused" ? "hold" : shipment.status === "Delivered" ? "delivered" : ""}`}><span className="eyebrow-dot" style={{ width: 5, height: 5, boxShadow: "none", background: shipment.status === "On Hold / Paused" ? "#d19748" : shipment.status === "Delivered" ? "#6589a0" : "#62a078" }} />{shipment.status}</span></td>
                      <td>{formatDate(shipment.created_at, { month: "short", day: "numeric" })}</td>
                      <td>{formatDate(shipment.estimated_delivery, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</td>
                      <td><div className="table-action"><button type="button" aria-label={`Manage ${shipment.recipient_name}`} title="Manage shipment" onClick={() => { setSelectedId(shipment.id); document.getElementById("controls")?.scrollIntoView({ behavior: "smooth" }); }}><ChevronDown size={14} /></button></div></td>
                    </tr>
                  )) : <tr><td className="table-empty" colSpan={6}>No shipments match these filters. Create one to get started.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="admin-card" id="support-requests">
            <div className="admin-card-head">
              <div><h2>Customer support requests</h2><p>Latest 100 messages submitted through the public support form.</p></div>
            </div>
            {supportRequests.length ? (
              <div className="support-request-list">
                {supportRequests.map((request) => (
                  <article className="support-request" key={request.id}>
                    <div className="support-request-head">
                      <strong>{request.name}</strong>
                      <time dateTime={request.created_at}>{formatDate(request.created_at, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}</time>
                    </div>
                    <div className="support-request-meta">
                      <a href={`mailto:${request.email}`}>{request.email}</a>
                      <Link href={`/track/${encodeURIComponent(request.tracking_id)}`}>Tracking {request.tracking_id}</Link>
                    </div>
                    <p>{request.message}</p>
                  </article>
                ))}
              </div>
            ) : <div className="table-empty">No customer support requests yet.</div>}
          </section>

          <section className="admin-card" id="controls">
            <div className="admin-card-head"><div><h2>Package controls</h2><p>Update status and checkpoints, edit shipment details and photo, or delete a shipment.</p></div>
              <select className="filter-select shipment-select" aria-label="Select shipment to manage" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                {!shipmentGroups.length && <option value="">No shipments yet</option>}
                {shipmentGroups.map(([date, group]) => <optgroup label={date} key={date}>{group.map((shipment) => <option value={shipment.id} key={shipment.id}>{shipment.recipient_name} · {shipment.tracking_id}</option>)}</optgroup>)}
              </select>
            </div>
            {!selectedShipment ? <div className="table-empty">Create a shipment to use package controls.</div> : (
              <>
              <form onSubmit={saveControl} className="editor-section">
                <div className="editor-section-head"><h3>Status &amp; new checkpoint</h3></div>
                <div className="control-row">
                  <div className="form-field"><label htmlFor="status-control">Current status</label><select id="status-control" value={controlStatus} onChange={(event) => setControlStatus(event.target.value as ShipmentStatus)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div>
                  <button className="primary-button" type="submit" disabled={savingControl}>{savingControl ? "Saving…" : "Save status & checkpoint"} <Check size={13} /></button>
                </div>
                {controlStatus === "On Hold / Paused" && <div className="pause-field"><label htmlFor="pause-reason">Pause reason (required)</label><input id="pause-reason" value={pauseReason} onChange={(event) => setPauseReason(event.target.value)} placeholder="e.g. Customs hold: documentation required" required /></div>}
                <div className="admin-form-grid" style={{ padding: "0 19px 18px" }}>
                  <div className="form-field"><label htmlFor="checkpoint-location">Checkpoint location <span className="field-hint">(optional)</span></label><input id="checkpoint-location" value={checkpointLocation} onChange={(event) => setCheckpointLocation(event.target.value)} placeholder="e.g. Oakland, CA sorting facility" /></div>
                  <div className="form-field"><label htmlFor="checkpoint-description">Status update <span className="field-hint">(optional)</span></label><input id="checkpoint-description" value={checkpointDescription} onChange={(event) => setCheckpointDescription(event.target.value)} placeholder="e.g. Arrived at regional facility" /></div>
                </div>
                {controlMessage && <div className={controlSucceeded ? "form-success" : "form-error"} style={{ margin: "0 19px 17px" }} role="status">{controlMessage}</div>}
              </form>
              <ShipmentEditor key={selectedShipment.id} shipment={selectedShipment} onUpdated={replaceShipment} onDeleted={removeShipment} />
              </>
            )}
          </section>

          <section className="admin-card" id="site-settings">
            <div className="admin-card-head">
              <div><h2>Customer service contact</h2><p>Shown on the homepage, tracking pages, and in the support panel.</p></div>
              <span className="settings-badge"><Phone size={13} /> Phone &amp; email</span>
            </div>
            <form className="settings-form" onSubmit={saveCustomerServicePhone}>
              <div className="settings-copy">
                <strong>Keep your contact details current.</strong>
                <span>Choose the country code, then enter the local number. Add an email address (Gmail or any other) so customers can write to you. You can fill in one or both.</span>
              </div>
              <div className="contact-settings-grid">
                <div className="form-field">
                  <label htmlFor="customer-service-country">Country code</label>
                  <select id="customer-service-country" value={countryChoice} onChange={(event) => { setCountryChoice(event.target.value); setPhoneMessage(""); }}>
                    {COUNTRY_CODES.map((country) => <option key={`${country.code}-${country.name}`} value={country.code}>+{country.code} · {country.name}</option>)}
                    <option value="other">Other code…</option>
                  </select>
                </div>
                {countryChoice === "other" && (
                  <div className="form-field">
                    <label htmlFor="customer-service-custom-code">Dialing code</label>
                    <input id="customer-service-custom-code" inputMode="numeric" value={customCode} onChange={(event) => { setCustomCode(event.target.value.replace(/[^\d+]/g, "")); setPhoneMessage(""); }} placeholder="+356" />
                  </div>
                )}
                <div className="form-field">
                  <label htmlFor="customer-service-phone">Phone number</label>
                  <input
                    id="customer-service-phone"
                    type="tel"
                    autoComplete="tel-national"
                    value={phoneInput}
                    onChange={(event) => { setPhoneInput(event.target.value); setPhoneMessage(""); }}
                    placeholder="e.g. 803 123 4567"
                    aria-describedby="customer-service-phone-hint"
                  />
                  <span className="field-hint" id="customer-service-phone-hint">
                    {phoneInput.trim() ? `Visitors will see ${formatPhoneNumber(`+${(countryChoice === "other" ? customCode : countryChoice).replace(/\D/g, "")}${phoneInput.replace(/\D/g, "").replace(/^0+/, "")}`, countryChoice === "other" ? customCode : countryChoice)}` :"Without the country code. A leading 0 is removed automatically."}
                  </span>
                </div>
                <div className="form-field">
                  <label htmlFor="customer-service-email">Support email</label>
                  <input
                    id="customer-service-email"
                    type="email"
                    autoComplete="email"
                    value={emailInput}
                    onChange={(event) => { setEmailInput(event.target.value); setPhoneMessage(""); }}
                    placeholder="e.g. yourcompany@gmail.com"
                  />
                  <span className="field-hint">Visitors can tap it to email you.</span>
                </div>
              </div>
              <div className="settings-actions">
                <button className="primary-button" type="submit" disabled={savingPhone}>
                  {savingPhone ? "Saving…" : "Save contact details"} <Save size={14} />
                </button>
              </div>
              {phoneError && <div className="form-error" role="alert">{phoneError}</div>}
              {phoneMessage && <div className="form-success" role="status">{phoneMessage}</div>}
            </form>
          </section>
        </section>
      </div>

      {createOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !creating) setCreateOpen(false); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-title">
            <form onSubmit={createShipment}>
              <header className="modal-head"><div><h2 id="create-title">Create a shipment</h2><p>Add delivery details and generate a trackable shipment profile.</p></div><button className="icon-button" type="button" aria-label="Close dialog" onClick={() => setCreateOpen(false)}><span style={{ fontSize: 21 }}>×</span></button></header>
              <div className="modal-body">
                {formError && <div className="form-error" role="alert">{formError}</div>}
                <div className="form-field"><label htmlFor="tracking-id">Tracking number</label><div className="generator-row">
                  <select value={carrier} onChange={(event) => setCarrier(event.target.value as CarrierStyle)} aria-label="Tracking number format"><option>FedEx</option><option>UPS</option><option>USPS</option></select>
                  <input id="tracking-id" value={form.tracking_id} onChange={(event) => updateForm("tracking_id", event.target.value.toUpperCase())} placeholder="Generate or enter a tracking number" required />
                  <button className="outline-button" type="button" onClick={() => updateForm("tracking_id", generateTrackingId(carrier))}>Generate</button>
                </div><span className="field-hint">FedEx: 12 digits · UPS: 18 characters starting 1Z · USPS: 22 digits starting 94</span></div>
                <div className="admin-form-grid">
                  <div className="form-field full"><label htmlFor="recipient-name">Recipient full name</label><input id="recipient-name" value={form.recipient_name} onChange={(event) => updateForm("recipient_name", event.target.value)} placeholder="e.g. Jordan Lee" required /></div>
                  <div className="form-field full"><label htmlFor="delivery-address">Delivery address</label><textarea id="delivery-address" value={form.delivery_address} onChange={(event) => updateForm("delivery_address", event.target.value)} placeholder="Street, city, state, ZIP" required /></div>
                  <div className="form-field full"><label htmlFor="origin-address">Origin address</label><textarea id="origin-address" value={form.origin_address} onChange={(event) => updateForm("origin_address", event.target.value)} placeholder="Where the shipment is coming from" required /></div>
                  <div className="form-field full"><label htmlFor="estimated-delivery">Estimated delivery date</label><input id="estimated-delivery" type="date" value={form.estimated_delivery} onChange={(event) => updateForm("estimated_delivery", event.target.value)} /></div>
                  <div className="form-field full"><span className="form-label">Shipment photo <span className="field-hint">(optional)</span></span><ImagePicker currentUrl={null} value={createImage} onChange={setCreateImage} disabled={creating} /></div>
                </div>
              </div>
              <footer className="modal-footer"><button className="outline-button" type="button" onClick={() => setCreateOpen(false)} disabled={creating}>Cancel</button><button className="primary-button" type="submit" disabled={creating}>{creating ? "Creating…" : "Create shipment"} <PackageCheck size={13} /></button></footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
