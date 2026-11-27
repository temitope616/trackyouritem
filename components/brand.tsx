import Link from "next/link";

export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="5" fill="var(--navy)" />
      <path d="M8 11.5 16 7l8 4.5v9L16 25l-8-4.5z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8 11.5 16 16l8-4.5M16 16v9" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M19.5 18.2h6.5m-2.6-2.6 2.6 2.6-2.6 2.6" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BrandLink() {
  return (
    <Link className="brand" href="/" aria-label="ParcelPilot home">
      <BrandMark />
      <span className="brand-word">Parcel<strong>Pilot</strong></span>
    </Link>
  );
}
