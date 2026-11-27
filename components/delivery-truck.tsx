type Props = {
  /** Wheels turn and the body rides on its suspension. */
  moving?: boolean;
  /** Hazard lights blink, for shipments on hold. */
  hazards?: boolean;
  className?: string;
};

const SPOKE_ANGLES = [0, 60, 120, 180, 240, 300];

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r="16" fill="#111418" />
      <g className="truck-wheel-spin">
        <circle r="14.6" fill="none" stroke="#24292f" strokeWidth="2.2" strokeDasharray="2.4 2.2" />
        <circle r="9.4" fill="url(#pp-rim)" />
        <circle r="9.4" fill="none" stroke="#6f7a86" strokeWidth=".8" />
        {SPOKE_ANGLES.map((angle) => (
          <circle key={angle} cx="0" cy="-5.6" r="1.25" fill="#4b545e" transform={`rotate(${angle})`} />
        ))}
        <circle r="3" fill="#596470" />
        <circle r="1.3" fill="#2b3138" />
      </g>
    </g>
  );
}

/** Side view of a box delivery truck. Gradient ids are shared: every instance defines identical gradients. */
export function DeliveryTruck({ moving = false, hazards = false, className = "" }: Props) {
  return (
    <svg
      className={`delivery-truck ${moving ? "is-moving" : ""} ${hazards ? "has-hazards" : ""} ${className}`}
      viewBox="0 0 280 126"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pp-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".7" stopColor="#eef1f4" />
          <stop offset="1" stopColor="#dfe4ea" />
        </linearGradient>
        <linearGradient id="pp-cab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c4470" />
          <stop offset=".55" stopColor="#0e2a47" />
          <stop offset="1" stopColor="#0a1f36" />
        </linearGradient>
        <linearGradient id="pp-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cfe1ef" />
          <stop offset="1" stopColor="#7fa3c0" />
        </linearGradient>
        <radialGradient id="pp-rim" cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor="#e3e8ed" />
          <stop offset="1" stopColor="#8d98a4" />
        </radialGradient>
      </defs>

      <ellipse cx="140" cy="119" rx="128" ry="4.5" fill="#000" opacity=".2" />

      <g className="truck-body">
        {/* Cargo box */}
        <rect x="6" y="6" width="182" height="86" rx="2.5" fill="url(#pp-box)" />
        <rect x="6" y="6" width="182" height="86" rx="2.5" fill="none" stroke="#c4ccd5" strokeWidth="1" />
        <path d="M6 13h182" stroke="#d5dbe2" strokeWidth="1" />
        <path d="M52 8v82M98 8v82M144 8v82" stroke="#e6eaee" strokeWidth="1" />
        <rect x="6" y="70" width="182" height="4" fill="var(--accent)" />
        <rect x="6" y="74" width="182" height="2" fill="var(--navy)" />
        <text x="20" y="42" fontSize="20" fontWeight="500" fill="var(--navy)" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="-.4">
          Parcel<tspan fontWeight="800">Pilot</tspan>
        </text>
        <text x="21" y="56" fontSize="7" fontWeight="700" fill="#6b7785" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="2.2">GROUND DELIVERY</text>
        <rect className="truck-hazard" x="6" y="80" width="3.5" height="9" rx=".6" fill="#c8261b" />

        {/* Chassis, fuel tank, wheel wells */}
        <rect x="4" y="92" width="266" height="6" rx="1.5" fill="#22282e" />
        <rect x="96" y="96" width="34" height="10" rx="3" fill="#3a424b" />
        <rect x="96" y="96" width="34" height="3" rx="1.5" fill="#56606b" />
        <path d="M34 98a24 24 0 0 1 48 0z" fill="#191d22" />
        <path d="M206 98a24 24 0 0 1 48 0z" fill="#191d22" />
        <rect x="84" y="98" width="3" height="12" fill="#14171b" />

        {/* Cab */}
        <path d="M194 26h36c5.6 0 9.6 2.5 12.4 7.3l17 29.4c2.3 4 3.6 8.2 3.6 13V98h-69z" fill="url(#pp-cab)" />
        <path d="M201 33h27.6c3.4 0 5.8 1.5 7.5 4.4L249 61h-48z" fill="url(#pp-glass)" />
        <path d="M206 35.5h8l-8.4 23H201v-17z" fill="#fff" opacity=".28" />
        <path d="M199 66v29" stroke="#071628" strokeWidth="1.2" />
        <path d="M194 26v72" stroke="#081a2e" strokeWidth="3" />
        <rect x="203" y="70" width="11" height="2.6" rx="1.3" fill="#b9c6d3" />
        <rect x="240" y="38" width="3" height="16" rx="1.2" fill="#0a1f36" />
        <rect x="241.5" y="40" width="7" height="12" rx="1.8" fill="#13314f" stroke="#0a1f36" strokeWidth="1" />
        <rect x="259" y="74" width="5" height="12" rx="1" fill="#0a1a2b" />
        <path d="M260 76h3M260 79h3M260 82h3" stroke="#3b4a5a" strokeWidth=".8" />
        <rect className="truck-headlight" x="256" y="66" width="8" height="7" rx="1.6" fill="#fff4cc" />
        <rect className="truck-hazard" x="258.5" y="88" width="5" height="3.5" rx=".8" fill="var(--accent)" />
        <rect x="248" y="93" width="22" height="7" rx="2" fill="#161a1f" />
        <rect x="202" y="96" width="24" height="3" rx="1" fill="#161a1f" />
      </g>

      <Wheel cx={58} cy={103} />
      <Wheel cx={230} cy={103} />
    </svg>
  );
}
