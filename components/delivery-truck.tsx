type Props = {
  /** Wheels turn and the body rides on its suspension. */
  moving?: boolean;
  /** Hazard lights blink, for shipments on hold. */
  hazards?: boolean;
  className?: string;
};

const SPOKE_ANGLES = [0, 72, 144, 216, 288];

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="truck-wheel" transform={`translate(${cx} ${cy})`}>
      <g className="truck-wheel-spin">
        <circle r="15" fill="#15191e" />
        <circle r="13.2" fill="none" stroke="#2a3038" strokeWidth="1.4" />
        <circle r="8.6" fill="#a3adb8" />
        <circle r="8.6" fill="none" stroke="#7d8894" strokeWidth="1" />
        {SPOKE_ANGLES.map((angle) => (
          <rect key={angle} x="-1" y="-7.6" width="2" height="4.6" rx="1" fill="#59636f" transform={`rotate(${angle})`} />
        ))}
        <circle r="2.6" fill="#3a424c" />
      </g>
    </g>
  );
}

export function DeliveryTruck({ moving = false, hazards = false, className = "" }: Props) {
  return (
    <svg
      className={`delivery-truck ${moving ? "is-moving" : ""} ${hazards ? "has-hazards" : ""} ${className}`}
      viewBox="0 0 260 120"
      aria-hidden="true"
    >
      <ellipse cx="128" cy="113" rx="118" ry="4.5" fill="#000" opacity=".22" />
      <g className="truck-body">
        {/* Cargo box */}
        <rect x="8" y="10" width="168" height="78" rx="3" fill="#f6f7f9" />
        <rect x="8" y="10" width="168" height="78" rx="3" fill="none" stroke="#c9d1da" strokeWidth="1.2" />
        <path d="M50 12v74M92 12v74M134 12v74" stroke="#e4e8ed" strokeWidth="1.2" />
        <rect x="8" y="66" width="168" height="9" fill="var(--accent)" />
        <text x="22" y="45" fontSize="21" fontWeight="800" fill="var(--navy)" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="-.5">ParcelPilot</text>
        <text x="23" y="59" fontSize="7.5" fontWeight="700" fill="#6b7785" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="2.4">GROUND DELIVERY</text>
        <rect className="truck-hazard" x="8" y="77" width="3.5" height="9" fill="#d92d20" />

        {/* Chassis and wheel arches */}
        <rect x="6" y="87" width="238" height="7" rx="1.5" fill="#262c33" />
        <circle cx="52" cy="97" r="18.5" fill="#1d2228" />
        <circle cx="206" cy="97" r="18.5" fill="#1d2228" />

        {/* Cab */}
        <path d="M180 28h33c5 0 8.6 2.3 11.1 6.6l14.6 25.2c2.2 3.8 3.3 7.6 3.3 12.2V94h-62z" fill="var(--navy)" />
        <path d="M188 35h23.5c3.2 0 5.5 1.4 7.1 4.2L230 60h-42z" fill="#a8c6dd" />
        <path d="M193 38h7l-7 19h-5z" fill="#fff" opacity=".35" />
        <path d="M186 64v26" stroke="#081b30" strokeWidth="1.4" />
        <rect x="190" y="67" width="10" height="2.6" rx="1.3" fill="#c3cfdb" />
        <rect x="181" y="28" width="5" height="62" fill="#0a2038" />
        <rect className="truck-headlight" x="237.5" y="68" width="5.5" height="8" rx="1.2" fill="#ffe7a1" />
        <rect className="truck-hazard" x="239" y="79" width="4" height="4" rx=".8" fill="var(--accent)" />
        <rect x="231" y="90" width="17" height="6.5" rx="1.5" fill="#1a1f25" />
        <rect x="190" y="92" width="22" height="3" rx="1" fill="#1a1f25" />
      </g>
      <Wheel cx={52} cy={97} />
      <Wheel cx={206} cy={97} />
    </svg>
  );
}
