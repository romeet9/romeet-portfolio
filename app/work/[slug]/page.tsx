import { notFound } from "next/navigation";
import { BUCKETS, projects, type Bucket } from "../../data";
import { Contents } from "./Contents";

function Tag({ b }: { b: Bucket }) {
  return (
    <span className="tag">
      <i style={{ background: BUCKETS[b].color }} />
      {BUCKETS[b].label}
    </span>
  );
}

// Linear-style two-tone lead: first sentence white, the rest grey.
function twoTone(text: string) {
  const i = text.indexOf(". ");
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i + 1)} <span className="dim">{text.slice(i + 2)}</span>
    </>
  );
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
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  if (!p) notFound();
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const facts = [{ label: "Company", value: [p.company] }, ...p.facts];

  return (
    <main className="story">
      {/* Story header: breadcrumb, centred title, framed cover */}
      <header className="story-head wrap">
        <p className="crumbs">
          <a href="/#work">Work</a>
          <span>/</span>
          <span>{p.company}</span>
        </p>
        <h1 className="h-story">{p.title}</h1>
      </header>

      <div className="story-cover wrap">
        <div className="cover" style={{ viewTransitionName: `cover-${p.slug}` }}>
          {p.video ? (
            <video src={p.video} poster={p.poster ?? p.image} autoPlay muted loop playsInline preload="auto" />
          ) : p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image} alt={`${p.company} ${p.title}`} />
          ) : (
            <div className="placeholder">
              <span>{p.company}</span>
            </div>
          )}
        </div>
      </div>

      <div className="story-body wrap">
        <nav className="toc" aria-label="Contents">
          <Contents items={p.sections.map((s) => ({ id: s.id, label: s.label }))} />
        </nav>

        <article className="story-main">
          <p className="story-lead">{twoTone(p.lead)}</p>

          <dl className="facts" style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}>
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                {f.value.map((v) => (
                  <dd key={v}>{v}</dd>
                ))}
              </div>
            ))}
          </dl>

          {p.sections.map((s, n) => (
            <section key={s.id} id={s.id} className="sec">
              <p className="sec-label">
                <span>{n + 1}.0</span>
                {s.label}
              </p>
              {s.lead && <h2 className="sec-lead">{s.lead}</h2>}
              {s.text?.map((t, k) => (
                <p key={k} className="text">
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
                <div className="bento bento-notes">
                  {s.notes.map((nt) => (
                    <div key={nt.title} className="bento-cell note-cell">
                      <p>
                        {nt.tag && <i style={{ background: BUCKETS[nt.tag].color }} />}
                        <b>{nt.title}.</b> {nt.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {s.notes && s.noteStyle !== "cards" && (
                <div className="feature-list">
                  {s.notes.map((nt) => (
                    <div key={nt.title} className="feature">
                      <h3>{nt.title}</h3>
                      <p>{nt.text}</p>
                      {nt.tag && <Tag b={nt.tag} />}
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
                <div className="stats stats-inline">
                  {s.metrics.map((m) => (
                    <div key={m.value} className="stat">
                      <b>{m.value}</b>
                      <span>{m.label}</span>
                    </div>
                  ))}
                </div>
              )}
              {s.after?.map((t, k) => (
                <p key={k} className="text text-after">
                  {t}
                </p>
              ))}
            </section>
          ))}

          {/* Previous / next, as on Linear stories */}
          <nav className="pager" aria-label="More work">
            {prev.slug !== next.slug ? (
            <a href={`/work/${prev.slug}/`}>
              <span className="pager-mark">{prev.company.slice(0, 2)}</span>
              <span>
                <small>Previous</small>
                {prev.title.split(" for ")[0]}
              </span>
            </a>
            ) : <span />}
            <a href={`/work/${next.slug}/`} className="pager-next">
              <span>
                <small>Next</small>
                {next.title.split(" for ")[0]}
              </span>
              <span className="pager-mark">{next.company.slice(0, 2)}</span>
            </a>
          </nav>
        </article>
      </div>
    </main>
  );
}
