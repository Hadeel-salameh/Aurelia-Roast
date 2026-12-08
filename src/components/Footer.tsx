import Emblem from "./Emblem";
import type { LocationDTO } from "@/lib/types";

export default function Footer({ locations }: { locations: LocationDTO[] }) {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer__grid">
          <div className="footer__brand">
            <span className="brandmark">
              <Emblem className="brandmark__seal" tone="gold" />
              <span className="brandmark__type">
                <span className="brandmark__name">Aurelia</span>
                <span className="brandmark__sub">Roast · Est. 2014</span>
              </span>
            </span>
            <p>
              An artisanal small-batch roastery and specialty coffee house. Sourced
              by relationship, roasted to order, poured with intent — in London
              and Dubai.
            </p>
            <p style={{ fontSize: 11, letterSpacing: "0.1em", color: "rgba(247,241,232,0.34)" }}>
              © {new Date().getFullYear()} Aurelia Roast Ltd. All rights reserved.
            </p>
          </div>

          <div className="footer__col">
            <h5>Explore</h5>
            <ul>
              <li><a href="#story">Our Story</a></li>
              <li><a href="#menu">Signature Menu</a></li>
              <li><a href="#roastery">The Roastery</a></li>
              <li><a href="#reviews">Guest Voices</a></li>
              <li><a href="#locations">Locations</a></li>
            </ul>
          </div>

          <div className="footer__col">
            <h5>Houses</h5>
            <ul>
              {locations.map((l) => (
                <li key={l.slug}>
                  <a href="#locations">{l.name}</a>
                  <br />
                  <span style={{ fontSize: 11, opacity: 0.55 }}>
                    {l.district}, {l.city}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h5>Service</h5>
            <ul>
              <li><a href="/orders/lookup">Track an order</a></li>
              <li><a href="/reservations/lookup">Find a reservation</a></li>
              <li><a href="#reserve">Book a table</a></li>
              <li>
                <a href={`mailto:${process.env.NEXT_PUBLIC_BRAND_EMAIL ?? "hello@aureliaroast.com"}`}>
                  {process.env.NEXT_PUBLIC_BRAND_EMAIL ?? "hello@aureliaroast.com"}
                </a>
              </li>
              <li>
                <a href={`tel:${(process.env.NEXT_PUBLIC_BRAND_PHONE ?? "+442079460112").replace(/\s/g, "")}`}>
                  {process.env.NEXT_PUBLIC_BRAND_PHONE ?? "+44 20 7946 0112"}
                </a>
              </li>
              <li><a href="/api/health">API health</a></li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            Built with Next.js App Router · Drizzle ORM · Neon Serverless Postgres
          </span>
          <span>
            Video by{" "}
            <a
              href="https://www.pexels.com/video/video-of-person-pouring-coffee-beans-on-coffee-grinder-7487663/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Los Muertos Crew
            </a>{" "}
            from Pexels
          </span>
        </div>
      </div>
    </footer>
  );
}
