type LogoProps = { className?: string };

export function GoogleCalendarLogo({ className }: LogoProps) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      <path fill="#FFFFFF" d="M152.6 47.4H47.4v105.2h105.2z" />
      <path fill="#EA4335" d="M152.6 200 200 152.6h-47.4z" />
      <path fill="#FBBC04" d="M200 47.4h-47.4v105.2H200z" />
      <path fill="#34A853" d="M152.6 152.6H47.4V200h105.2z" />
      <path fill="#188038" d="M0 152.6v31.6A15.8 15.8 0 0 0 15.8 200h31.6v-47.4z" />
      <path fill="#1967D2" d="M200 47.4V15.8A15.8 15.8 0 0 0 184.2 0h-31.6v47.4z" />
      <path fill="#4285F4" d="M152.6 0H15.8A15.8 15.8 0 0 0 0 15.8v136.8h47.4V47.4h105.2z" />
      <text
        x="100"
        y="131"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="700"
        fontSize="78"
        fill="#4285F4"
      >
        31
      </text>
    </svg>
  );
}

export function AppleCalendarLogo({ className }: LogoProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="apple-cal-clip">
          <rect x="1" y="1" width="46" height="46" rx="10.5" />
        </clipPath>
      </defs>
      <g clipPath="url(#apple-cal-clip)">
        <rect x="0" y="0" width="48" height="48" fill="#FFFFFF" />
        <rect x="0" y="0" width="48" height="13" fill="#FF3B30" />
        <rect x="16" y="5" width="16" height="3" rx="1.5" fill="#FFFFFF" opacity="0.85" />
      </g>
      <rect x="1" y="1" width="46" height="46" rx="10.5" fill="none" stroke="#E5E7EB" strokeWidth="1.2" />
      <text
        x="24"
        y="39"
        textAnchor="middle"
        fontFamily="-apple-system, 'SF Pro Display', Helvetica, Arial, sans-serif"
        fontWeight="400"
        fontSize="22"
        fill="#1F2937"
      >
        17
      </text>
    </svg>
  );
}

export function OutlookLogo({ className }: LogoProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      {/* Grille de l'agenda */}
      <rect x="15" y="6" width="29" height="22" rx="2.5" fill="#0364B8" />
      <rect x="15" y="6" width="9.7" height="7.3" fill="#0078D4" />
      <rect x="24.7" y="6" width="9.7" height="7.3" fill="#28A8EA" />
      <rect x="34.3" y="6" width="9.7" height="7.3" fill="#50D9FF" />
      <rect x="15" y="13.3" width="9.7" height="7.3" fill="#0364B8" />
      <rect x="24.7" y="13.3" width="9.7" height="7.3" fill="#0078D4" />
      <rect x="34.3" y="13.3" width="9.7" height="7.3" fill="#28A8EA" />
      <rect x="24.7" y="20.6" width="9.7" height="7.4" fill="#0364B8" />
      <rect x="34.3" y="20.6" width="9.7" height="7.4" fill="#0078D4" />
      {/* Enveloppe */}
      <path d="M15 22 29.5 31 44 22v17.5a2.5 2.5 0 0 1-2.5 2.5h-24a2.5 2.5 0 0 1-2.5-2.5Z" fill="#1490DF" />
      <path d="M15 39.5 29.5 31 44 39.5a2.5 2.5 0 0 1-2.5 2.5h-24a2.5 2.5 0 0 1-2.5-2.5Z" fill="#28A8EA" />
      {/* Tuile "O" */}
      <rect x="3" y="13" width="23" height="23" rx="3" fill="#0F5BB5" />
      <ellipse cx="14.5" cy="24.5" rx="6" ry="7" fill="none" stroke="#FFFFFF" strokeWidth="3" />
    </svg>
  );
}
