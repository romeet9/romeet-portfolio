import { notFound } from "next/navigation";
import { BUCKETS, projects, type Bucket } from "../../data";
import { Sidebar } from "../../Sidebar";
import { Contents } from "./Contents";

function Tag({ b }: { b: Bucket }) {
  return (
    <span className="tag">
      <i style={{ background: BUCKETS[b].color }} />
      {BUCKETS[b].label}
    </span>
  );
}

// Short contents list: only sections that name a toc entry (falls back to every section).
function tocItems(sections: { id: string; label: string; toc?: string }[]) {
  const listed = sections.filter((s) => s.toc);
  return (listed.length ? listed : sections).map((s) => ({ id: s.id, label: s.toc ?? s.label }));
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return { title: p ? `${p.company} — ${p.title}` : "Work" };
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <main className="shell">
      <Sidebar active={p.slug} />

      <div className="cs-wrap">
        {/* Brian's sheet: a fixed card with a hairline stroke; a white spread hides what scrolls past its edges */}
        <div className="sheet" aria-hidden="true">
          <i className="sheet-frame" />
        </div>
        <div className="sheet-bar">
          <a href="/" className="sheet-close" aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </a>
        </div>
      <div className="cs">
        <nav className="toc" aria-label="Contents">
          <Contents items={tocItems(p.sections)} />
        </nav>

        <article className="cs-main">
          <h1 className="lead">{p.lead}</h1>

          <dl className="facts">
            {p.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                {f.value.map((v) => (
                  <dd key={v}>{v}</dd>
                ))}
              </div>
            ))}
          </dl>

          <div className="cover">
            {p.video ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="cover-poster" src={p.poster ?? p.image} alt="" aria-hidden="true" />
                <video className="vid" src={p.video} poster={p.poster ?? p.image} autoPlay muted loop playsInline preload="auto" />
              </>
            ) : p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt={`${p.company} ${p.title}`} />
            ) : (
              <div className="placeholder">
                <span>{p.company}</span>
              </div>
            )}
          </div>

          <div className="article">
            {p.sections.map((s) => (
              <section key={s.id} id={s.id} className="sec">
                <h2 className="sec-title">{s.label}</h2>
                {s.lead && <p className="lead">{s.lead}</p>}
                {s.text?.map((t, i) => (
                  <p key={i} className="text">
                    {t}
                  </p>
                ))}
                {s.figures?.map((f) => (
                  <figure key={f.src} className={f.title ? "fig fig-step" : "fig"}>
                    {f.title && <h3 className="fig-title">{f.title}</h3>}
                    {f.text && <p className="fig-text">{f.text}</p>}
                    <span className="fig-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={f.src} alt={f.alt} loading="lazy" />
                    </span>
                    {f.caption && <figcaption>{f.caption}</figcaption>}
                  </figure>
                ))}
                {s.notes && s.noteStyle === "cards" && (
                  <div className="cards">
                    {s.notes.map((n) => (
                      <div key={n.title} className="card-note">
                        <h3>
                          {n.tag && <i style={{ background: BUCKETS[n.tag].color }} />}
                          {n.title}
                        </h3>
                        <p>{n.text}</p>
                      </div>
                    ))}
                  </div>
                )}
                {s.notes && s.noteStyle !== "cards" && (
                  <div className="plain-notes">
                    {s.notes.map((n) => (
                      <div key={n.title} className="note">
                        <h3>{n.title}</h3>
                        <p>{n.text}</p>
                        {n.tag && <Tag b={n.tag} />}
                      </div>
                    ))}
                  </div>
                )}
                {s.decisions?.map((d) => (
                  <div key={d.title} className="decision">
                    <div className="decision-text">
                      <h3>{d.title}</h3>
                      <p>{d.text}</p>
                      <Tag b={d.tag} />
                    </div>
                    <figure className="fig-media decision-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={d.src} alt={d.alt} loading="lazy" />
                    </figure>
                  </div>
                ))}
                {s.metrics && (
                  <div className="results" style={{ gridTemplateColumns: `repeat(${s.metrics.length}, minmax(0, 1fr))` }}>
                    {s.metrics.map((m) => (
                      <div key={m.value}>
                        <h3>{m.value}</h3>
                        <p>{m.label}</p>
                      </div>
                    ))}
                  </div>
                )}
                {s.after?.map((t, i) => (
                  <p key={i} className="text text-after">
                    {t}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      </div>
      </div>
    </main>
  );
}
