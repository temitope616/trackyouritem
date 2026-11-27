"use client";

import { FormEvent, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = { variant?: "hero" | "compact"; defaultValue?: string };

export function TrackingSearch({ variant = "hero", defaultValue = "" }: Props) {
  const [trackingId, setTrackingId] = useState(defaultValue);
  const [error, setError] = useState("");
  const router = useRouter();
  const inputId = `tracking-search-${variant}`;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = trackingId.trim().toUpperCase().replace(/\s+/g, "");
    if (!/^[A-Z0-9]{10,50}$/.test(normalized)) {
      setError("Enter a valid tracking number (10–50 letters or numbers).");
      return;
    }

    setError("");
    router.push(`/track/${encodeURIComponent(normalized)}`);
  }

  return (
    <form className={`search-form search-${variant}`} onSubmit={submit} noValidate>
      <label className={variant === "hero" ? "search-label" : "screen-reader-only"} htmlFor={inputId}>Tracking number</label>
      <div className="search-row">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            id={inputId}
            value={trackingId}
            onChange={(event) => { setTrackingId(event.target.value); setError(""); }}
            placeholder={variant === "hero" ? "e.g. 1Z84A2W70392841157" : "Track another package"}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : undefined}
          />
        </div>
        <button className="primary-button search-submit" type="submit">Track</button>
      </div>
      {error && <p className="search-error" id={`${inputId}-error`} role="alert">{error}</p>}
    </form>
  );
}
