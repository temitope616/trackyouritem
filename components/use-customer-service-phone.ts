"use client";

import { useEffect, useState } from "react";
import { formatPhoneNumber } from "@/lib/support-phone";

type ContactSettings = { phone: string; email: string; phoneCode: string };

// Several components on a page show the contact details; share one request between them.
let pendingSettings: Promise<ContactSettings> | null = null;

function loadSettings() {
  if (!pendingSettings) {
    pendingSettings = fetch("/api/site-settings", { cache: "no-store" }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load customer service details.");
      if (typeof result.phone !== "string") throw new Error("The customer service response was invalid.");
      return {
        phone: result.phone,
        email: typeof result.email === "string" ? result.email : "",
        phoneCode: typeof result.phone_code === "string" ? result.phone_code : "",
      };
    });
    pendingSettings.catch(() => { pendingSettings = null; });
  }
  return pendingSettings;
}

/** Customer service phone and email set in the admin dashboard. */
export function useCustomerServicePhone() {
  const [settings, setSettings] = useState<ContactSettings>({ phone: "", email: "", phoneCode: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    loadSettings()
      .then((value) => { if (active) setSettings(value); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load customer service details.");
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, []);

  return { phone: settings.phone, email: settings.email, displayPhone: formatPhoneNumber(settings.phone, settings.phoneCode), error, loading };
}
