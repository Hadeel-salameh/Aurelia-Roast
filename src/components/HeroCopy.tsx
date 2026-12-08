import Emblem from "./Emblem";

/** Hero copy block — everything reveals 3.0s after load, staggered. */
export default function HeroCopy() {
  return (
    <>
      <Emblem className="hero__emblem hero__reveal" style={{ "--d": "0ms" } as React.CSSProperties} />

      <p className="eyebrow hero__eyebrow hero__reveal" style={{ "--d": "90ms" } as React.CSSProperties}>
        Small-Batch Roastery · Est. 2014
      </p>

      <h1 className="hero__title hero__reveal" style={{ "--d": "170ms" } as React.CSSProperties}>
        Aurelia
        <br />
        <em>Roast</em>
      </h1>

      <p className="hero__sub hero__reveal" style={{ "--d": "260ms" } as React.CSSProperties}>
        Single origins. Small batches. Poured with intent.
      </p>

      <div className="hero__ctas hero__reveal" style={{ "--d": "350ms" } as React.CSSProperties}>
        <a href="#menu" className="btn btn--primary">
          <span>Explore Menu</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
        <a href="#roastery" className="btn btn--onDark">
          <span>Shop Roastery Beans</span>
        </a>
      </div>

      <dl className="hero__meta hero__reveal" style={{ "--d": "440ms" } as React.CSSProperties}>
        <div>
          <dt>24kg</dt>
          <dd>Max batch</dd>
        </div>
        <div>
          <dt>6</dt>
          <dd>Live single origins</dd>
        </div>
        <div>
          <dt>4.9 / 5</dt>
          <dd>1,284 guest reviews</dd>
        </div>
        <div>
          <dt>3</dt>
          <dd>Flagship houses</dd>
        </div>
      </dl>
    </>
  );
}
