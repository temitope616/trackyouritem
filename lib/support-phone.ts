export type CountryCode = { code: string; name: string };

/** Common dialing codes for the admin dropdown; any other code can be typed in. */
export const COUNTRY_CODES: CountryCode[] = [
  { code: "1", name: "United States / Canada" },
  { code: "44", name: "United Kingdom" },
  { code: "234", name: "Nigeria" },
  { code: "233", name: "Ghana" },
  { code: "254", name: "Kenya" },
  { code: "27", name: "South Africa" },
  { code: "237", name: "Cameroon" },
  { code: "256", name: "Uganda" },
  { code: "255", name: "Tanzania" },
  { code: "250", name: "Rwanda" },
  { code: "251", name: "Ethiopia" },
  { code: "260", name: "Zambia" },
  { code: "263", name: "Zimbabwe" },
  { code: "221", name: "Senegal" },
  { code: "225", name: "Côte d’Ivoire" },
  { code: "20", name: "Egypt" },
  { code: "212", name: "Morocco" },
  { code: "971", name: "United Arab Emirates" },
  { code: "966", name: "Saudi Arabia" },
  { code: "974", name: "Qatar" },
  { code: "972", name: "Israel" },
  { code: "90", name: "Turkey" },
  { code: "91", name: "India" },
  { code: "92", name: "Pakistan" },
  { code: "880", name: "Bangladesh" },
  { code: "86", name: "China" },
  { code: "81", name: "Japan" },
  { code: "82", name: "South Korea" },
  { code: "65", name: "Singapore" },
  { code: "60", name: "Malaysia" },
  { code: "62", name: "Indonesia" },
  { code: "63", name: "Philippines" },
  { code: "66", name: "Thailand" },
  { code: "84", name: "Vietnam" },
  { code: "61", name: "Australia" },
  { code: "64", name: "New Zealand" },
  { code: "49", name: "Germany" },
  { code: "33", name: "France" },
  { code: "34", name: "Spain" },
  { code: "39", name: "Italy" },
  { code: "31", name: "Netherlands" },
  { code: "32", name: "Belgium" },
  { code: "41", name: "Switzerland" },
  { code: "353", name: "Ireland" },
  { code: "351", name: "Portugal" },
  { code: "46", name: "Sweden" },
  { code: "47", name: "Norway" },
  { code: "45", name: "Denmark" },
  { code: "48", name: "Poland" },
  { code: "380", name: "Ukraine" },
  { code: "7", name: "Russia / Kazakhstan" },
  { code: "55", name: "Brazil" },
  { code: "52", name: "Mexico" },
  { code: "54", name: "Argentina" },
  { code: "57", name: "Colombia" },
  { code: "56", name: "Chile" },
];

const BY_LENGTH = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);

/**
 * Builds an international (E.164) number from a country code and the local number.
 * Leading trunk zeros are dropped, so "0803 123 4567" with code 234 becomes +2348031234567.
 */
export function buildPhoneNumber(countryCode: string, localNumber: string): string | null {
  const code = countryCode.replace(/\D/g, "");
  const national = localNumber.replace(/\D/g, "").replace(/^0+/, "");
  if (!/^[1-9]\d{0,3}$/.test(code)) return null;
  if (national.length < 4 || code.length + national.length > 15) return null;
  if (code === "1" && !/^[2-9]\d{2}[2-9]\d{6}$/.test(national)) return null;
  return `+${code}${national}`;
}

/** Splits a stored +E.164 number back into a country code and local number for editing. */
export function splitPhoneNumber(phone: string, knownCode = ""): { countryCode: string; localNumber: string } {
  const digits = phone.replace(/\D/g, "");
  const code = knownCode.replace(/\D/g, "");
  if (code && digits.startsWith(code)) return { countryCode: code, localNumber: digits.slice(code.length) };
  const match = BY_LENGTH.find((country) => digits.startsWith(country.code));
  return match
    ? { countryCode: match.code, localNumber: digits.slice(match.code.length) }
    : { countryCode: "", localNumber: digits };
}

function groupDigits(digits: string) {
  if (digits.length === 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  if (digits.length === 9) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  if (digits.length === 11) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  return digits.replace(/(\d{3})(?=\d{3,})/g, "$1 ");
}

/** Formats a stored +E.164 number for display, e.g. +1 (808) 746-8364 or +234 803 123 4567. */
export function formatPhoneNumber(phone: string, knownCode = ""): string {
  if (!phone) return "";
  const { countryCode, localNumber } = splitPhoneNumber(phone, knownCode);
  if (!countryCode) return phone;
  if (countryCode === "1" && localNumber.length === 10) {
    return `+1 (${localNumber.slice(0, 3)}) ${localNumber.slice(3, 6)}-${localNumber.slice(6)}`;
  }
  return `+${countryCode} ${groupDigits(localNumber)}`;
}

export function isEmailAddress(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
