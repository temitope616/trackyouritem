"use client";

import { useEffect, useState } from "react";
import { formatUsPhoneNumber } from "@/lib/support-phone";

export function useCustomerServicePhone() {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/site-settings", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load the customer service number.");
        if (typeof result.phone !== "string") throw new Error("The customer service number response was invalid.");
        if (active) setPhone(result.phone);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load the customer service number.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  return { phone, displayPhone: formatUsPhoneNumber(phone), error, loading };
}
