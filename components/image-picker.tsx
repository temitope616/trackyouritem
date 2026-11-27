"use client";

import { ChangeEvent, useId, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { resizeImageForUpload } from "@/lib/resize-image";

type Props = {
  /** The photo already saved on the shipment, if any. */
  currentUrl: string | null;
  /** undefined = keep the saved photo, null = remove it, string = new photo (data URL). */
  value: string | null | undefined;
  onChange: (value: string | null | undefined) => void;
  disabled?: boolean;
};

export function ImagePicker({ currentUrl, value, onChange, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const preview = value === undefined ? currentUrl : value;

  async function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setProcessing(true);
    try {
      onChange(await resizeImageForUpload(file));
    } catch (resizeError) {
      setError(resizeError instanceof Error ? resizeError.message : "That image couldn't be used.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="image-picker">
      <div className="image-picker-preview">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview or our own API route
          <img src={preview} alt="Shipment photo preview" />
        ) : (
          <span><ImagePlus size={22} /> No photo</span>
        )}
      </div>
      <div className="image-picker-actions">
        <input ref={inputRef} id={inputId} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void selectFile(event)} hidden />
        <button className="outline-button" type="button" disabled={disabled || processing} onClick={() => inputRef.current?.click()}>
          <ImagePlus size={14} /> {processing ? "Processing…" : preview ? "Replace photo" : "Upload photo"}
        </button>
        {preview && (
          <button className="outline-button danger-text" type="button" disabled={disabled || processing} onClick={() => onChange(currentUrl ? null : undefined)}>
            <Trash2 size={14} /> Remove
          </button>
        )}
        {value !== undefined && currentUrl && (
          <button className="text-button" type="button" disabled={disabled || processing} onClick={() => onChange(undefined)}>Undo</button>
        )}
        <span className="field-hint">JPEG, PNG, or WebP. Large photos are resized automatically. Shown on the public tracking page.</span>
        {error && <span className="form-error" role="alert">{error}</span>}
      </div>
    </div>
  );
}
