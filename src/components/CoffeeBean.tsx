"use client";

const PALETTES = {
  roasted: {
    hi: "#C48D5A",
    face: "#A06C40",
    mid: "#653C21",
    lo: "#2D170B",
    deep: "#140902",
    rim: "#F0C995",
    gloss: 0.42,
  },
  dark: {
    hi: "#A2764E",
    face: "#7C5530",
    mid: "#4E2C16",
    lo: "#221009",
    deep: "#100702",
    rim: "#D8A671",
    gloss: 0.3,
  },
  golden: {
    hi: "#DDAE76",
    face: "#B8814D",
    mid: "#7E4E29",
    lo: "#3A1D0C",
    deep: "#1A0C03",
    rim: "#FBE2BC",
    gloss: 0.5,
  },
} as const;

type Tone = keyof typeof PALETTES;

type Props = {
  className?: string;
  /** unique suffix so each instance gets its own gradient ids */
  variant?: number;
  tone?: Tone;
};

/**
 * Photoreal-plausible roasted coffee bean: two shaded lobes split by a thin
 * meandering crease, a warm key light from upper-left, a grazing rim light on
 * the lower edge and a soft contact shadow.
 */
export default function CoffeeBean({ className, variant = 0, tone = "roasted" }: Props) {
  const p = PALETTES[tone];
  const uid = `${tone}${variant}`;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`lobe-${uid}`} cx="30%" cy="22%" r="86%">
          <stop offset="0%" stopColor={p.hi} />
          <stop offset="32%" stopColor={p.face} />
          <stop offset="62%" stopColor={p.mid} />
          <stop offset="88%" stopColor={p.lo} />
          <stop offset="100%" stopColor={p.deep} />
        </radialGradient>
        <linearGradient id={`gloss-${uid}`} x1="0.1" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFF9EE" stopOpacity={p.gloss} />
          <stop offset="26%" stopColor="#FFF9EE" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFF9EE" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`rim-${uid}`} x1="0" y1="1" x2="0.5" y2="0">
          <stop offset="0%" stopColor={p.rim} stopOpacity="0" />
          <stop offset="34%" stopColor={p.rim} stopOpacity="0.85" />
          <stop offset="100%" stopColor={p.rim} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`ground-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="40%" stopColor="#000000" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`clip-${uid}`}>
          <ellipse cx="0" cy="0" rx="43" ry="29" />
        </clipPath>
        <filter id={`crease-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id={`hi-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
      </defs>

      <ellipse cx="64" cy="99" rx="42" ry="10" fill={`url(#ground-${uid})`} />

      <g transform="translate(60 60) rotate(-15)">
        <ellipse cx="0" cy="0" rx="43" ry="29" fill={p.lo} />
        <g clipPath={`url(#clip-${uid})`}>
          <ellipse cx="-11" cy="-1" rx="26" ry="30" fill={`url(#lobe-${uid})`} />
          <ellipse cx="12" cy="1" rx="25" ry="29" fill={`url(#lobe-${uid})`} />
          <ellipse cx="12" cy="1" rx="25" ry="29" fill="#120802" opacity="0.16" />
          <ellipse
            cx="-1"
            cy="0"
            rx="9"
            ry="31"
            fill="#120802"
            opacity="0.42"
            filter={`url(#crease-${uid})`}
          />
          <ellipse
            cx="-13"
            cy="-9"
            rx="22"
            ry="19"
            fill={`url(#gloss-${uid})`}
            transform="rotate(-18 -13 -9)"
          />
          <ellipse
            cx="-17"
            cy="-13"
            rx="7.5"
            ry="5.5"
            fill="#FFFDF7"
            opacity="0.3"
            filter={`url(#hi-${uid})`}
            transform="rotate(-22 -17 -13)"
          />
          <ellipse
            cx="19"
            cy="8"
            rx="6"
            ry="4"
            fill="#FFE9C9"
            opacity="0.1"
            filter={`url(#hi-${uid})`}
          />
          <ellipse
            cx="0"
            cy="1"
            rx="40.5"
            ry="26.6"
            fill="none"
            stroke={`url(#rim-${uid})`}
            strokeWidth="2.6"
            opacity="0.62"
          />
          <path
            d="M-0.4-25.4C-4.4-11 4-6.5 2.4 4.5 0.9 15-3.2 19-0.9 24.6"
            fill="none"
            stroke="#0D0601"
            strokeOpacity="0.7"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M1.7-24.6C-2.1-10.8 6.2-6.4 4.4 4.4 2.9 14.6-1.1 18.6 1 24"
            fill="none"
            stroke={p.rim}
            strokeOpacity="0.45"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
          <ellipse cx="-0.4" cy="-25" rx="1.9" ry="1.2" fill="#0D0601" opacity="0.5" />
          <ellipse cx="-0.9" cy="24.2" rx="1.6" ry="1.1" fill="#0D0601" opacity="0.35" />
        </g>
        <ellipse
          cx="0"
          cy="0"
          rx="43"
          ry="29"
          fill="none"
          stroke="#0B0500"
          strokeOpacity="0.42"
          strokeWidth="0.9"
        />
      </g>
    </svg>
  );
}
