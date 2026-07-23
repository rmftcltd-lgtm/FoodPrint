import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      <header className="landing">
        <nav className="landing__nav">
          <Link href="/" className="fp-brand">
            Foodprint
          </Link>
          <Link href="/app" className="landing__nav-cta">
            Open app
          </Link>
        </nav>

        <section className="landing__hero">
          <div className="landing__copy">
            <p className="fp-brand" style={{ fontSize: "1.15rem", marginBottom: "0.75rem", opacity: 0.9 }}>
              Foodprint
            </p>
            <h1>Eat responsibly. Save the planet.</h1>
            <p>
              Food production drives about 26% of global greenhouse gas emissions.
              Foodprint helps you see the carbon cost of meals, barcodes, and recipes.
            </p>
            <div className="landing__actions">
              <Link href="/onboarding" className="btn btn-primary">
                Start tracking
              </Link>
              <Link href="/app" className="btn btn-ghost">
                Jump to dashboard
              </Link>
            </div>
          </div>

          <div className="landing__visual" aria-hidden="true">
            <div className="landing__plate" />
            <div className="landing__orb landing__orb--a" />
            <div className="landing__orb landing__orb--b" />
            <div className="landing__stat">
              <strong>26%</strong>
              of global GHGs come from food systems
            </div>
          </div>
        </section>
      </header>

      <section className="landing-section">
        <h2>Three ways to measure your diet</h2>
        <p>
          Inspired by the Imperial College Foodprint project — unpackaged foods,
          packaged products, and home cooking, all in one place.
        </p>
        <div className="feature-grid">
          <article className="feature">
            <h3>Unpackaged foods</h3>
            <p>
              Log fresh ingredients from our carbon intensity library and watch
              your weekly foodprint change.
            </p>
          </article>
          <article className="feature">
            <h3>Barcodes</h3>
            <p>
              Look up packaged products via Open Food Facts and estimate their
              footprint from matched food categories.
            </p>
          </article>
          <article className="feature">
            <h3>Recipes</h3>
            <p>
              Enter a recipe name or ingredient list to see total CO₂e and the
              highest-impact items on the plate.
            </p>
          </article>
        </div>
      </section>

      <section className="landing-cta">
        <h2>Join the mission</h2>
        <Link href="/onboarding" className="btn btn-solid">
          Open Foodprint
        </Link>
      </section>

      <footer className="landing-footer">
        A web clone of the Foodprint diet carbon tracker. Emission factors based on
        Poore &amp; Nemecek / Our World in Data research.
      </footer>
    </div>
  );
}
