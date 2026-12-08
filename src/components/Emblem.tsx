type Props = {
  className?: string;
  style?: React.CSSProperties;
  tone?: "gold" | "espresso" | "cream";
};

/**
 * AURELIA ROAST house seal — engraved circular emblem with monogram, laurel
 * sprigs and coffee-bean tips. Pure SVG, no external assets.
 */
export default function Emblem({ className, style, tone = "gold" }: Props) {
  const stroke =
    tone === "gold" ? "#D9A066" : tone === "cream" ? "#FCF9F5" : "#23130A";
  const ink = stroke;

  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Aurelia Roast emblem"
      className={className}
      style={style}
    >
      <defs>
        <linearGradient id="emblem-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0D2A4" />
          <stop offset="48%" stopColor="#D9A066" />
          <stop offset="100%" stopColor="#B27A45" />
        </linearGradient>
        <radialGradient id="emblem-glow" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle
        cx="60"
        cy="60"
        r="56"
        fill="none"
        stroke={stroke}
        strokeWidth="0.85"
        opacity="0.55"
      />
      <circle
        cx="60"
        cy="60"
        r="50"
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        opacity="0.9"
      />
      <circle cx="60" cy="60" r="44" fill="url(#emblem-glow)" />

      {/* tick ring */}
      {Array.from({ length: 48 }).map((_, i) => {
        const angle = (i / 48) * Math.PI * 2;
        const long = i % 4 === 0;
        const r1 = long ? 43.5 : 46;
        const r2 = 48.5;
        const f = (v: number) => Number(v.toFixed(3));
        return (
          <line
            key={i}
            x1={f(60 + Math.cos(angle) * r1)}
            y1={f(60 + Math.sin(angle) * r1)}
            x2={f(60 + Math.cos(angle) * r2)}
            y2={f(60 + Math.sin(angle) * r2)}
            stroke={stroke}
            strokeWidth={long ? 1.1 : 0.6}
            opacity={long ? 0.75 : 0.4}
            strokeLinecap="round"
          />
        );
      })}

      {/* laurel sprigs */}
      <g stroke={stroke} fill="none" strokeWidth="1.1" opacity="0.85">
        <path d="M60 96c-9-6-14-14-14-22" strokeLinecap="round" />
        <path d="M60 96c9-6 14-14 14-22" strokeLinecap="round" />
      </g>
      <g fill={stroke} opacity="0.7">
        {[
          [52.5, 83.5, -35],
          [55.5, 89, -20],
          [67.5, 83.5, 35],
          [64.5, 89, 20],
          [49, 76.5, -48],
          [71, 76.5, 48],
        ].map(([x, y, rot], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx="2.5"
            ry="1.35"
            transform={`rotate(${rot} ${x} ${y})`}
          />
        ))}
      </g>

      {/* monogram */}
      <g
        fontFamily="Cormorant Garamond, serif"
        fill={tone === "gold" ? "url(#emblem-gold)" : ink}
        textAnchor="middle"
      >
        <text
          x="60"
          y="61"
          fontSize="34"
          fontWeight="500"
          letterSpacing="1.5"
        >
          AR
        </text>
      </g>

      {/* bean tips above monogram */}
      <g fill={ink} opacity="0.85">
        <g transform="translate(60 34)">
          <ellipse rx="5.4" ry="7.4" fill="none" stroke={ink} strokeWidth="1.2" />
          <path
            d="M0-6.4C-2.4-2.6 2.4 2.6 0 6.4"
            stroke={ink}
            strokeWidth="1"
            fill="none"
          />
        </g>
      </g>

      <circle cx="60" cy="60" r="56" fill="none" stroke={stroke} strokeWidth="0.5" />
    </svg>
  );
}
