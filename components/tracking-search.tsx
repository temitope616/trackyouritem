"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";

export function TrackingSearch() {
  const [trackingId, setTrackingId] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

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
    <form className="search-form" onSubmit={submit} noValidate>
      <label className="screen-reader-only" htmlFor="tracking-search">Tracking number</label>
      <div className="search-field">
        <Search size={17} color="#96a29b" />
        <input
          id="tracking-search"
          value={trackingId}
          onChange={(event) => { setTrackingId(event.target.value); setError(""); }}
          placeholder="Enter your tracking number"
          autoComplete="off"
          aria-describedby={error ? "tracking-error" : undefined}
        />
      </div>
      <button className="primary-button search-submit" type="submit">Track package <ArrowRight size={15} /></button>
      {error && <p className="search-error" id="tracking-error" role="alert">{error}</p>}
    </form>
  );
}
