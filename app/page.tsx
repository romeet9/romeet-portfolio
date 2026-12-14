import { projects, site } from "./data";
import { Media } from "./Media";

const ARROW = (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d="M4 9h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Home() {
  const email = site.links.find((l) => l.href.startsWith("mailto:"));
  const lead = projects[0];
  const impact = lead.sections.find((s) => s.metrics)?.metrics ?? [];
  return (
    <main className="home">
      {/* Hero: left-aligned headline, two pills, announcement link on the right */}
      <section className="hero wrap">
        <div className="hero-row">
          <div>
            <h1 className="h-hero">
              Designing calm, obvious tools
              <br />
              for dense B2B work
            </h1>
            <div className="hero-actions">
              <a href="#work" className="btn btn-primary">
                View work
              </a>
              <a href={site.resumeUrl} className="btn btn-secondary">
                Resume
              </a>
            </div>
          </div>
          <a href={`/work/${lead.slug}/`} className="announce">
            <span className="announce-chip">Now</span>
            <span>{lead.company} case study</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      {/* Hero mockup in Linear's bezel, fading into the page */}
      <section className="hero-shot wrap" aria-label={`${lead.company} ${lead.title}`}>
        <a href={`/work/${lead.slug}/`} className="shot">
          <span className="shot-frame">
            <Media project={lead} eager />
          </span>
          <span className="shot-fade" aria-hidden="true" />
        </a>
      </section>

      {/* Logo strip, set as wordmarks */}
      <section className="logos wrap" aria-label="Where I have designed">
        <p className="eyebrow">Designed products at</p>
        <div className="logo-row">
          {site.companies.map((c) => (
            <span key={c.label} className="logo">
              {c.label}
            </span>
          ))}
          <span className="logo logo-dim">Freelance · pharma &amp; manufacturing</span>
        </div>
      </section>

      {/* Work: two-tone headline + bento grid */}
      <section id="work" className="sec-block wrap">
        <h2 className="h-two">
          Selected work.
          <br />
          <span>Case studies from B2B products I&apos;ve designed.</span>
        </h2>
        <div className="bento">
          {projects.map((p, i) => (
            <a key={p.slug} href={`/work/${p.slug}/`} className="bento-cell" data-cursor-frame="" style={{ animationDelay: `${80 + i * 60}ms` }}>
              <div className="bento-art">
                <div className="frame" style={{ viewTransitionName: `cover-${p.slug}` }}>
                  <Media project={p} eager={i < 2} />
                </div>
              </div>
              <div className="bento-cap">
                <p>
                  <b>{p.title.split(" for ")[0]}.</b> {p.summary}
                  <span className="bento-meta">
                    {p.company} · {p.year}
                  </span>
                </p>
                <span className="round-btn" aria-hidden="true">
                  {ARROW}
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Stats, like Linear's customers page */}
      {impact.length > 0 && (
        <section className="stats wrap" aria-label="Results">
          <div className="stats-label">
            <p>{lead.title.split(" for ")[0]}, in testing</p>
            <a href={`/work/${lead.slug}/#impact`} className="more">
              Read the case study <span aria-hidden="true">→</span>
            </a>
          </div>
          {impact.map((m) => (
            <div key={m.value} className="stat">
              <b>{m.value}</b>
              <span>{m.label}</span>
            </div>
          ))}
        </section>
      )}

      {/* Experience: three columns split by hairlines */}
      <section id="experience" className="sec-block wrap">
        <h2 className="h-two">
          Where I&apos;ve worked.
          <br />
          <span>Three teams, one focus on clarity.</span>
        </h2>
        <div className="cols">
          {site.companies.map((c) => (
            <div key={c.label} className="col">
              <h3>
                {c.label}
                {c.current && <span className="chip-now">Now</span>}
              </h3>
              <p>{c.note}</p>
              {c.projects?.map((p) => (
                <a key={p.slug} href={`/work/${p.slug}/`} className="more">
                  {p.label} <span aria-hidden="true">→</span>
                </a>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* About: heading left, copy right */}
      <section id="about" className="about wrap">
        <h2 className="h-display">
          A designer
          <br />
          who builds
        </h2>
        <div className="about-copy">
          <p className="about-lead">I&apos;m {site.name}, {site.role}</p>
          <p>
            I&apos;ve also freelanced for {site.freelance}, and build products in public as{" "}
            <a href={site.handle.href} className="u" target="_blank" rel="noreferrer">
              {site.handle.label}
            </a>
            .
          </p>
          <p>{site.availability}</p>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="cta wrap">
        <h2 className="h-cta">
          Calm tools for complex work.
          <br />
          Let&apos;s talk.
        </h2>
        <div className="hero-actions center">
          {email && (
            <a href={email.href} className="btn btn-primary">
              Say hi
            </a>
          )}
          <a href={site.resumeUrl} className="btn btn-secondary">
            Resume
          </a>
        </div>
      </section>
    </main>
  );
}
