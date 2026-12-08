/**
 * Studio-lit espresso cup. Layered SVG: ambient halo → saucer → handle →
 * body → interior bowl → liquid → animated spiral → speculars → steam.
 * The spiral lives in a circular group that is flattened with `scale(1 .21)`
 * and clipped to the liquid ellipse, so it stays glued to the surface.
 */
const BODY =
  "M156 199c0-13 47-24 104-24s104 11 104 24c0 3-1 6-2 9-6 47-16 92-26 111-5 10-14 15-30 17l-92 0c-16-2-25-7-30-17-10-19-20-64-26-111-1-3-2-6-2-9Z";

export default function CupScene() {
  return (
    <svg
      viewBox="0 0 520 460"
      className="cup"
      role="img"
      aria-label="Studio shot of an artisanal espresso cup with a swirling caramel ribbon, droplets and drifting coffee beans"
    >
      <defs>
        <linearGradient id="cup-body" x1="0.05" y1="0" x2="0.95" y2="0.85">
          <stop offset="0%" stopColor="#FFFEFB" />
          <stop offset="18%" stopColor="#FBF3E8" />
          <stop offset="46%" stopColor="#EAD9C2" />
          <stop offset="72%" stopColor="#CDB299" />
          <stop offset="90%" stopColor="#AE9077" />
          <stop offset="100%" stopColor="#8E7158" />
        </linearGradient>
        <linearGradient id="cup-core" x1="0.2" y1="0" x2="1" y2="0.3">
          <stop offset="0%" stopColor="#3A2110" stopOpacity="0" />
          <stop offset="55%" stopColor="#3A2110" stopOpacity="0.1" />
          <stop offset="86%" stopColor="#2A170C" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#1B0D04" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="cup-spec" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cup-bounce" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE7C9" stopOpacity="0.62" />
          <stop offset="70%" stopColor="#FFE7C9" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cup-rim" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#F8ECDC" />
          <stop offset="62%" stopColor="#DCC2A3" />
          <stop offset="86%" stopColor="#BFA07F" />
          <stop offset="100%" stopColor="#9C8065" />
        </linearGradient>
        <radialGradient id="cup-bowl" cx="42%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#6B3E1C" />
          <stop offset="42%" stopColor="#3B1D0A" />
          <stop offset="100%" stopColor="#120701" />
        </radialGradient>
        <radialGradient id="cup-liquid" cx="38%" cy="24%" r="72%">
          <stop offset="0%" stopColor="#C68B59" />
          <stop offset="30%" stopColor="#7C4A22" />
          <stop offset="72%" stopColor="#3D1E0A" />
          <stop offset="100%" stopColor="#1D0C03" />
        </radialGradient>
        <radialGradient id="cup-gloss" cx="34%" cy="22%" r="52%">
          <stop offset="0%" stopColor="#FFDDAE" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#F0B77A" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#F0B77A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cup-saucer" x1="0.08" y1="0" x2="0.92" y2="1">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="34%" stopColor="#F4E7D4" />
          <stop offset="68%" stopColor="#D6BB9C" />
          <stop offset="88%" stopColor="#B09276" />
          <stop offset="100%" stopColor="#8E7055" />
        </linearGradient>
        <linearGradient id="cup-spiral" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE1B6" />
          <stop offset="34%" stopColor="#E3AC6E" />
          <stop offset="66%" stopColor="#B07847" />
          <stop offset="100%" stopColor="#5E3418" />
        </linearGradient>
        <linearGradient id="cup-handle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="40%" stopColor="#EFE0CB" />
          <stop offset="78%" stopColor="#C4A88B" />
          <stop offset="100%" stopColor="#9C7F63" />
        </linearGradient>
        <radialGradient id="cup-ground" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.72" />
          <stop offset="52%" stopColor="#000000" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cup-halo" cx="50%" cy="44%" r="52%">
          <stop offset="0%" stopColor="#E8BE87" stopOpacity="0.3" />
          <stop offset="60%" stopColor="#C68B59" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#C68B59" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cup-drop" cx="32%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#FFF8EC" />
          <stop offset="30%" stopColor="#DFA96C" />
          <stop offset="76%" stopColor="#8C5222" />
          <stop offset="100%" stopColor="#4A2410" />
        </radialGradient>
        <filter id="cup-b3" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
        <filter id="cup-b7" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="cup-b1" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <clipPath id="cup-liquid-clip">
          <ellipse cx="260" cy="201" rx="94" ry="20" />
        </clipPath>
        <clipPath id="cup-body-clip">
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* ambient */}
      <ellipse cx="258" cy="200" rx="230" ry="196" fill="url(#cup-halo)" />

      {/* handle (behind body) */}
      <g>
        <path
          d="M356 226c38-10 60 4 62 26 2 24-20 40-56 36"
          fill="none"
          stroke="#2A170C"
          strokeOpacity="0.3"
          strokeWidth="16"
          strokeLinecap="round"
          filter="url(#cup-b3)"
          transform="translate(3 6)"
        />
        <path
          d="M356 226c38-10 60 4 62 26 2 24-20 40-56 36"
          fill="none"
          stroke="url(#cup-handle)"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d="M358 224c33-8 52 4 54 24 2 21-17 35-48 32"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.95"
          strokeWidth="3.4"
          strokeLinecap="round"
          filter="url(#cup-b1)"
        />
        <path
          d="M358 232c30-7 46 3 48 20 2 18-15 30-42 28"
          fill="none"
          stroke="#6A4630"
          strokeOpacity="0.35"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      {/* saucer */}
      <g>
        <ellipse cx="260" cy="368" rx="196" ry="46" fill="url(#cup-ground)" filter="url(#cup-b7)" />
        <ellipse cx="260" cy="352" rx="158" ry="37" fill="url(#cup-saucer)" />
        <ellipse
          cx="260"
          cy="350"
          rx="158"
          ry="37"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        <path
          d="M102 352a158 37 0 0 0 316 0c-8 20-76 32-158 32s-150-12-158-32Z"
          fill="#7E6147"
          opacity="0.22"
          filter="url(#cup-b1)"
        />
        <ellipse cx="260" cy="346" rx="116" ry="25" fill="#A68A6D" opacity="0.26" />
        <ellipse cx="260" cy="344" rx="108" ry="22.5" fill="#F3E4D0" opacity="0.72" />
        <ellipse
          cx="260"
          cy="344"
          rx="108"
          ry="22.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.6"
          strokeWidth="1.1"
        />
        <path
          d="M112 346a148 33 0 0 1 296 0"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.42"
          strokeWidth="2"
        />
      </g>

      {/* cup body */}
      <g>
        <path d={BODY} fill="url(#cup-body)" />
        <path d={BODY} fill="url(#cup-core)" />
        <ellipse cx="260" cy="199" rx="104" ry="24" fill="url(#cup-rim)" />
        <ellipse
          cx="260"
          cy="199"
          rx="104"
          ry="24"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.75"
          strokeWidth="1.6"
        />
        <ellipse cx="260" cy="199" rx="97" ry="21.5" fill="url(#cup-bowl)" />
        <path
          d="M163 199a97 21.5 0 0 0 194 0c0 10-43 18-97 18s-97-8-97-18Z"
          fill="#0D0500"
          opacity="0.5"
          filter="url(#cup-b3)"
        />
        <ellipse cx="260" cy="201" rx="94" ry="20" fill="url(#cup-liquid)" />
        <ellipse cx="260" cy="201" rx="94" ry="20" fill="url(#cup-gloss)" />

        {/* crema microfoam */}
        <g clipPath="url(#cup-liquid-clip)" opacity="0.28">
          <ellipse cx="219" cy="196" rx="26" ry="6" fill="#E6C097" />
          <ellipse cx="292" cy="203" rx="30" ry="6.4" fill="#D8AE80" />
          <ellipse cx="252" cy="190" rx="17" ry="4" fill="#EDCA9E" />
          <ellipse cx="272" cy="209" rx="22" ry="4.6" fill="#C79566" />
        </g>

        {/* ---- animated swirl, flattened into the liquid plane ---- */}
        <g clipPath="url(#cup-liquid-clip)">
          <g transform="translate(258 202) scale(1 0.215)">
            <g className="cup__swirl">
              <circle r="17" fill="none" stroke="#2C1407" strokeWidth="16" strokeOpacity="0.55" filter="url(#cup-b3)" />
              <circle r="17" fill="none" stroke="url(#cup-spiral)" strokeWidth="11" />
              <circle r="17" fill="none" stroke="#FFEACB" strokeWidth="2.6" strokeOpacity="0.7" transform="translate(-1.5 -3)" />
              <circle r="38" fill="none" stroke="#2C1407" strokeWidth="18" strokeOpacity="0.5" filter="url(#cup-b3)" />
              <circle r="38" fill="none" stroke="url(#cup-spiral)" strokeWidth="12.5" />
              <circle r="38" fill="none" stroke="#FFEACB" strokeWidth="2.8" strokeOpacity="0.62" transform="translate(-2 -3.5)" />
              <circle r="61" fill="none" stroke="#2C1407" strokeWidth="18" strokeOpacity="0.46" filter="url(#cup-b3)" />
              <circle r="61" fill="none" stroke="url(#cup-spiral)" strokeWidth="13" />
              <circle r="61" fill="none" stroke="#FFEACB" strokeWidth="2.8" strokeOpacity="0.5" transform="translate(-2.5 -4)" />
              <circle r="83" fill="none" stroke="#2C1407" strokeWidth="16" strokeOpacity="0.38" filter="url(#cup-b3)" />
              <circle r="83" fill="none" stroke="url(#cup-spiral)" strokeWidth="12" strokeOpacity="0.95" />
              <path
                d="M-96 0a96 96 0 0 1 192 0 96 96 0 0 1 -96 96"
                fill="none"
                stroke="#3A1B08"
                strokeWidth="14"
                strokeOpacity="0.34"
                filter="url(#cup-b3)"
              />
              <path
                d="M-96 0a96 96 0 0 1 192 0 96 96 0 0 1 -96 96"
                fill="none"
                stroke="url(#cup-spiral)"
                strokeWidth="9"
                strokeOpacity="0.85"
              />
            </g>
          </g>
          <ellipse cx="222" cy="192" rx="42" ry="9" fill="#FFE7C4" opacity="0.3" filter="url(#cup-b3)" />
          <ellipse cx="210" cy="189" rx="16" ry="4" fill="#FFF6E6" opacity="0.55" filter="url(#cup-b1)" />
        </g>

        <ellipse
          cx="260"
          cy="199"
          rx="97"
          ry="21.5"
          fill="none"
          stroke="#4A2C16"
          strokeOpacity="0.55"
          strokeWidth="1.6"
        />
        <path
          d="M163 199a97 21.5 0 0 1 194 0"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />

        {/* body relief, clipped to the ceramic */}
        <g clipPath="url(#cup-body-clip)">
          <path
            d="M182 196c6 44 16 88 26 116"
            stroke="url(#cup-spec)"
            strokeWidth="26"
            strokeLinecap="round"
            fill="none"
            opacity="0.62"
            filter="url(#cup-b1)"
          />
          <path
            d="M196 214c-2 34 6 70 13 94"
            stroke="#FFFFFF"
            strokeOpacity="0.5"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
            filter="url(#cup-b3)"
          />
          <path
            d="M338 208c4 44-6 84-18 108"
            stroke="url(#cup-bounce)"
            strokeWidth="14"
            strokeLinecap="round"
            fill="none"
            filter="url(#cup-b3)"
          />
          <path
            d="M156 226c34 16 174 16 208 0-6 12-52 20-104 20s-98-8-104-20Z"
            fill="#8B5A2E"
            opacity="0.16"
            filter="url(#cup-b3)"
          />
          <path
            d="M200 314c16 8 104 8 120 0 0 8-4 13-11 16l-98 0c-7-3-11-8-11-16Z"
            fill="#4E3018"
            opacity="0.34"
            filter="url(#cup-b1)"
          />
          <g opacity="0.028" stroke="#4A2C16" strokeWidth="1.2" fill="none">
            <path d="M214 206c-3 40-1 78 4 110" />
            <path d="M240 204c-2 42 0 82 2 112" />
            <path d="M286 204c2 42 0 82-2 112" />
            <path d="M312 206c3 40 1 78-4 110" />
          </g>
        </g>

        {/* gilded band + wordmark */}
        <path
          d="M196 274c16 6 40 9 64 9s48-3 64-9"
          fill="none"
          stroke="#C68B59"
          strokeWidth="1.8"
          strokeOpacity="0.62"
        />
        <text
          x="260"
          y="300"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="12.5"
          letterSpacing="4.6"
          fill="#8B6136"
          opacity="0.8"
        >
          AURELIA
        </text>
        <text
          x="260"
          y="312"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="5.6"
          letterSpacing="3"
          fill="#9C7043"
          opacity="0.62"
        >
          ROAST
        </text>

        {/* droplets resting on the surface (perspective ellipses) */}
        <g clipPath="url(#cup-liquid-clip)">
          <g>
            <ellipse cx="316" cy="212" rx="6.5" ry="3" fill="#3A1B08" opacity="0.5" filter="url(#cup-b1)" />
            <ellipse cx="316" cy="210" rx="5.6" ry="2.4" fill="url(#cup-drop)" />
            <ellipse cx="314.4" cy="209" rx="1.7" ry="0.8" fill="#FFFAF0" opacity="0.95" />
          </g>
          <g>
            <ellipse cx="203" cy="206" rx="5" ry="2.4" fill="#3A1B08" opacity="0.5" filter="url(#cup-b1)" />
            <ellipse cx="203" cy="204.6" rx="4.3" ry="1.9" fill="url(#cup-drop)" />
            <ellipse cx="201.8" cy="204" rx="1.3" ry="0.6" fill="#FFFAF0" opacity="0.9" />
          </g>
          <g>
            <ellipse cx="278" cy="217" rx="4" ry="1.9" fill="#3A1B08" opacity="0.45" filter="url(#cup-b1)" />
            <ellipse cx="278" cy="216" rx="3.4" ry="1.5" fill="url(#cup-drop)" />
          </g>
        </g>

        {/* airborne droplets */}
        <g>
          <circle cx="150" cy="248" r="3.4" fill="url(#cup-drop)" />
          <circle cx="148.9" cy="246.7" r="1.05" fill="#FFFDF6" opacity="0.95" />
          <circle cx="368" cy="266" r="2.6" fill="url(#cup-drop)" />
          <circle cx="350" cy="300" r="2" fill="url(#cup-drop)" opacity="0.9" />
        </g>
      </g>

      {/* steam */}
      <g opacity="0.42" className="cup__steam">
        <path
          d="M226 168c-9-16 7-24 0-40 5 15-7 22 2 38"
          stroke="#FFF4E4"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
        <path
          d="M264 160c-8-18 8-26 1-44 6 17-8 24 1 42"
          stroke="#FFF4E4"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M300 170c-7-14 6-22 0-36 5 13-6 20 2 34"
          stroke="#FFF4E4"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.38"
        />
      </g>
    </svg>
  );
}
