import { notFound } from "next/navigation";
import { projects } from "../../data";
import { Sidebar } from "../../Sidebar";
import { Contents } from "./Contents";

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

      <div className="cs">
        <nav className="toc" aria-label="Contents">
          <a href="/" className="toc-back">
            ← Index
          </a>
          <Contents items={p.sections.map((s) => ({ id: s.id, label: s.label }))} />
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
                {s.metrics && (
                  <div className="metrics">
                    {s.metrics.map((m) => (
                      <div key={m.label}>
                        <span className="metric-value">{m.value}</span>
                        <span className="metric-label">{m.label}</span>
                      </div>
                    ))}
                  </div>
                )}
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
                {s.notes && (
                  <div className="notes" style={{ gridTemplateColumns: `repeat(${s.notes.length === 4 ? 2 : s.notes.length}, minmax(0, 1fr))` }}>
                    {s.notes.map((n) => (
                      <div key={n.title} className="note">
                        <h3>{n.title}</h3>
                        <p>{n.text}</p>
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
    </main>
  );
}
