"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ExternalLink, Save, Trash2 } from "lucide-react";
import { ImagePicker } from "@/components/image-picker";
import type { Shipment } from "@/lib/types";

type Props = {
  shipment: Shipment;
  onUpdated: (shipment: Shipment) => void;
  onDeleted: (id: string) => void;
};

type DetailsForm = {
  tracking_id: string;
  recipient_name: string;
  delivery_address: string;
  origin_address: string;
  estimated_delivery: string;
};

function formFromShipment(shipment: Shipment): DetailsForm {
  return {
    tracking_id: shipment.tracking_id,
    recipient_name: shipment.recipient_name,
    delivery_address: shipment.delivery_address,
    origin_address: shipment.origin_address,
    // Delivery dates are stored as UTC midnight, so the UTC date is the date the admin picked.
    estimated_delivery: shipment.estimated_delivery ? shipment.estimated_delivery.slice(0, 10) : "",
  };
}

async function send(url: string, init: RequestInit) {
  const response = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Something went wrong.");
  return result;
}

function formatEventTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

/** Edits a shipment's details, photo, and checkpoint history. Mount with key={shipment.id}. */
export function ShipmentEditor({ shipment, onUpdated, onDeleted }: Props) {
  const [form, setForm] = useState<DetailsForm>(() => formFromShipment(shipment));
  const [image, setImage] = useState<string | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [removingId, setRemovingId] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const saved = formFromShipment(shipment);
  const dirty = image !== undefined || (Object.keys(form) as (keyof DetailsForm)[]).some((field) => form[field].trim() !== saved[field]);

  function update(field: keyof DetailsForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage(null);
  }

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const body: Record<string, unknown> = {
        tracking_id: form.tracking_id,
        recipient_name: form.recipient_name,
        delivery_address: form.delivery_address,
        origin_address: form.origin_address,
        estimated_delivery: form.estimated_delivery || null,
      };
      if (image !== undefined) body.image = image;
      const result = await send(`/api/admin/shipments/${shipment.id}`, { method: "PATCH", body: JSON.stringify(body) });
      const next = result.shipment as Shipment;
      onUpdated(next);
      setForm(formFromShipment(next));
      setImage(undefined);
      setMessage({ text: "Shipment details saved. The tracking page will show the changes on its next refresh.", ok: true });
    } catch (saveError) {
      setMessage({ text: saveError instanceof Error ? saveError.message : "Could not save the shipment details.", ok: false });
    } finally {
      setSaving(false);
    }
  }

  async function removeCheckpoint(checkpointId: string) {
    if (!window.confirm("Remove this event from the travel history? Customers will no longer see it.")) return;
    setRemovingId(checkpointId);
    setHistoryError("");
    try {
      const result = await send(`/api/admin/shipments/${shipment.id}`, {
        method: "PATCH",
        body: JSON.stringify({ remove_checkpoint_id: checkpointId }),
      });
      onUpdated(result.shipment as Shipment);
    } catch (removeError) {
      setHistoryError(removeError instanceof Error ? removeError.message : "Could not remove that event.");
    } finally {
      setRemovingId("");
    }
  }

  async function deleteShipment() {
    if (!window.confirm(`Delete shipment ${shipment.tracking_id}? Its tracking page will stop working. This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await send(`/api/admin/shipments/${shipment.id}`, { method: "DELETE" });
      onDeleted(shipment.id);
    } catch (deleteError) {
      setMessage({ text: deleteError instanceof Error ? deleteError.message : "Could not delete the shipment.", ok: false });
      setDeleting(false);
    }
  }

  const history = [...shipment.shipment_checkpoints].sort(
    (first, second) => new Date(second.timestamp).getTime() - new Date(first.timestamp).getTime()
  );

  return (
    <div className="shipment-editor">
      <form className="editor-section" onSubmit={saveDetails}>
        <div className="editor-section-head">
          <h3>Shipment details</h3>
          <Link className="text-button" href={`/track/${encodeURIComponent(shipment.tracking_id)}`} target="_blank">
            View tracking page <ExternalLink size={12} />
          </Link>
        </div>
        <div className="admin-form-grid">
          <div className="form-field">
            <label htmlFor="edit-tracking-id">Tracking number</label>
            <input id="edit-tracking-id" value={form.tracking_id} onChange={(event) => update("tracking_id", event.target.value.toUpperCase())} required />
            {form.tracking_id.trim() !== shipment.tracking_id && <span className="field-hint warn">Changing the number breaks links to the old tracking page.</span>}
          </div>
          <div className="form-field">
            <label htmlFor="edit-recipient">Recipient name</label>
            <input id="edit-recipient" value={form.recipient_name} onChange={(event) => update("recipient_name", event.target.value)} required />
          </div>
          <div className="form-field">
            <label htmlFor="edit-delivery">Delivery address</label>
            <textarea id="edit-delivery" value={form.delivery_address} onChange={(event) => update("delivery_address", event.target.value)} required />
          </div>
          <div className="form-field">
            <label htmlFor="edit-origin">Origin address</label>
            <textarea id="edit-origin" value={form.origin_address} onChange={(event) => update("origin_address", event.target.value)} required />
          </div>
          <div className="form-field">
            <label htmlFor="edit-estimate">Estimated delivery date</label>
            <input id="edit-estimate" type="date" value={form.estimated_delivery} onChange={(event) => update("estimated_delivery", event.target.value)} />
          </div>
          <div className="form-field full">
            <span className="form-label">Shipment photo</span>
            <ImagePicker currentUrl={shipment.image_url} value={image} onChange={(value) => { setImage(value); setMessage(null); }} disabled={saving} />
          </div>
        </div>
        <div className="editor-actions">
          {message && <div className={message.ok ? "form-success" : "form-error"} role="status">{message.text}</div>}
          <button className="primary-button" type="submit" disabled={saving || !dirty}>
            <Save size={14} /> {saving ? "Saving…" : "Save details"}
          </button>
        </div>
      </form>

      <div className="editor-section">
        <div className="editor-section-head">
          <h3>Travel history</h3>
          <span className="field-hint">{history.length} event{history.length === 1 ? "" : "s"}</span>
        </div>
        {historyError && <div className="form-error" role="alert">{historyError}</div>}
        {history.length ? (
          <ul className="editor-history">
            {history.map((checkpoint) => (
              <li key={checkpoint.id}>
                <div>
                  <strong>{checkpoint.status_description}</strong>
                  <span>{checkpoint.location} · {formatEventTime(checkpoint.timestamp)}</span>
                </div>
                <button
                  type="button"
                  className="icon-text-button"
                  onClick={() => void removeCheckpoint(checkpoint.id)}
                  disabled={Boolean(removingId)}
                  aria-label={`Remove event: ${checkpoint.status_description}`}
                >
                  <Trash2 size={14} /> {removingId === checkpoint.id ? "Removing…" : "Remove"}
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="field-hint">No events yet. Add one with the status form above.</p>}
      </div>

      <div className="editor-section danger-zone">
        <div>
          <h3>Delete shipment</h3>
          <p>Permanently removes this shipment, its photo, and its travel history.</p>
        </div>
        <button className="danger-button" type="button" onClick={() => void deleteShipment()} disabled={deleting}>
          <Trash2 size={14} /> {deleting ? "Deleting…" : "Delete shipment"}
        </button>
      </div>
    </div>
  );
}
