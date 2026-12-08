const REVIEWS = [
  {
    quote:
      "The Aricha Natural is the single best filter coffee I've had in London this year — blueberry jam, jasmine, and not a whisper of bitterness.",
    name: "Amara Okafor",
    role: "Food editor, The Standard",
    initials: "AO",
    rating: 5,
  },
  {
    quote:
      "I've been coming to the Mayfair house every Thursday for four years. The cortado is a ritual, the room smells like a library, and the staff remember my name.",
    name: "Julian Reyes",
    role: "Regular since 2021",
    initials: "JR",
    rating: 5,
  },
  {
    quote:
      "We hosted a 40-person cupping in the Private Library. Elodie walked everyone through the lots herself. Genuinely one of the best brand events we've run.",
    name: "Sofia Lindqvist",
    role: "Head of Brand, Norr Studio",
    initials: "SL",
    rating: 5,
  },
  {
    quote:
      "The DIFC terrace at 7am with a cardamom shakerato and the Burj visible through the rattan — it's the calmest hour of my week.",
    name: "Khalid Al-Mansoori",
    role: "Architect, Dubai",
    initials: "KM",
    rating: 5,
  },
];

const TILES = [
  { tone: "espresso", caption: "The Roasting Floor", sub: "Mayfair · 06:10", cls: "tile--wide", art: 0, img: "roasting-floor" },
  { tone: "sand", caption: "Marble & Brass", sub: "Heritage Salon", cls: "", art: 1, img: "marble-brass" },
  { tone: "mocha", caption: "Courtyard at Dusk", sub: "SoHo", cls: "tile--tall", art: 2, img: "courtyard-dusk" },
  { tone: "gold", caption: "Cupping Table", sub: "Three times per lot", cls: "", art: 3, img: "cupping-table" },
  { tone: "cream", caption: "Lamination Room", sub: "42 layers", cls: "", art: 1, img: "lamination-room" },
  { tone: "dark", caption: "The Private Library", sub: "Twelve seats", cls: "", art: 0, img: "private-library" },
  { tone: "mocha", caption: "Terrace Majlis", sub: "DIFC · 07:00", cls: "tile--wide", art: 2, img: "terrace-majlis" },
  { tone: "gold", caption: "Filter Bar", sub: "Hand-poured", cls: "", art: 3, img: "filter-bar" },
  { tone: "sand", caption: "Sack Room", sub: "Fourteen origins", cls: "", art: 0, img: "sack-room" },
];

export default function ReviewsSection() {
  return (
    <section id="reviews" className="section voices">
      <div className="shell">
        <div className="voices__top">
          <div className="voices__intro reveal">
            <span className="eyebrow">Guest Voices</span>
            <h2 className="display">
              Four thousand
              <br />
              regulars. One
              <br />
              <em>obsession.</em>
            </h2>
            <p className="lede">
              We ask everyone who finishes a cup to tell us the truth. These are
              unedited — verified against a receipt, never bought.
            </p>
            <div className="voices__score">
              <strong>4.9</strong>
              <div>
                <span className="stars" aria-label="4.9 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <svg key={n} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.05 1.1-6.5-4.7-4.6 6.5-.95L12 2.6Z" />
                    </svg>
                  ))}
                </span>
                <span>1,284 verified reviews</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
              <p style={{ fontSize: 11.5, color: "var(--ink-soft)", lineHeight: 1.6 }}>
                Reviews collected in-house after purchase.
                <br />
                Moderation policy available at the counter.
              </p>
            </div>
          </div>

          <div className="voices__list">
            {REVIEWS.map((r, i) => (
              <figure
                className="quote reveal"
                key={r.name}
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                <div className="quote__mark" aria-hidden="true">
                  &ldquo;
                </div>
                <blockquote>{r.quote}</blockquote>
                <figcaption className="quote__who">
                  <div className="quote__id">
                    <span className="quote__avatar">{r.initials}</span>
                    <div>
                      <strong>{r.name}</strong>
                      <span>{r.role}</span>
                    </div>
                  </div>
                  <span className="verified">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M4 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Verified
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="gallery">
          {TILES.map((tile, i) => (
            <div
              className={`tile ${tile.cls}`}
              key={tile.caption}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/img/gallery/${tile.img}.jpg`}
                alt={`${tile.caption} — ${tile.sub}`}
                width={900}
                height={600}
                loading="lazy"
                decoding="async"
                className="tile__img"
              />
              <div className="tile__caption">
                <strong>{tile.caption}</strong>
                <span>{tile.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
