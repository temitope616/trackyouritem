export function normalizeUsPhoneNumber(value: string): string | null {
  const trimmed = value.trim();
  const digits = trimmed.replace(/[\s().-]/g, "");
  const nationalNumber = digits.startsWith("+1")
    ? digits.slice(2)
    : digits.startsWith("1") && digits.length === 11
      ? digits.slice(1)
      : digits;

  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(nationalNumber)) return null;
  return `+1${nationalNumber}`;
}

export function formatUsPhoneNumber(value: string): string {
  const normalized = normalizeUsPhoneNumber(value);
  if (!normalized) return value;
  return `+1 (${normalized.slice(2, 5)}) ${normalized.slice(5, 8)}-${normalized.slice(8)}`;
}
