import { projects, site, type Company } from "./data";

function cover(slug?: string) {
  return projects.find((p) => p.slug === slug)?.image;
}

function CompanyLink({ label, slug, active }: { label: string; slug?: string; active?: string }) {
  if (!slug) return <span className="u">{label}</span>;
  const img = cover(slug);
  return (
    <a href={`/work/${slug}/`} className="u co" data-active={active === slug ? "" : undefined}>
      {label}
      {img && (
        <span className="peek" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" loading="lazy" />
        </span>
      )}
    </a>
  );
}

function CompanyList({ items, active }: { items: Company[]; active?: string }) {
  return (
    <ul className="list">
      {items.map((c) =>
        c.projects ? (
          <li key={c.label} data-keep={c.projects.some((p) => p.slug === active) ? "" : undefined}>
            <details open={c.projects.some((p) => p.slug === active)}>
              <summary className="u">{c.label}</summary>
              <ul className="sub">
                {c.projects.map((p) => (
                  <li key={p.slug} data-keep={p.slug === active ? "" : undefined}>
                    <CompanyLink label={p.label} slug={p.slug} active={active} />
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ) : (
          <li key={c.label} data-keep={c.slug && c.slug === active ? "" : undefined}>
            <CompanyLink label={c.label} slug={c.slug} active={active} />
          </li>
        ),
      )}
    </ul>
  );
}

export function Sidebar({ active }: { active?: string }) {
  return (
    <aside className="side" data-open={active ? "" : undefined} style={{ viewTransitionName: "side" }}>
      <h1>
        I&apos;m{" "}
        <a href="/" className="u">
          {site.name}
        </a>
        , {site.role}
      </h1>
      <div>
        <p>I&apos;ve designed @</p>
        <CompanyList items={site.companies} active={active} />
      </div>
      <p>
        I&apos;ve also freelanced for {site.freelance}, and build products in public as{" "}
        <a href={site.handle.href} className="u" target="_blank" rel="noreferrer">
          {site.handle.label}
        </a>
        .
      </p>
      <p>
        {site.availability} Here&apos;s my{" "}
        <a href={site.resumeUrl} className="u">
          resume
        </a>
        .
      </p>
      <p className="foot">
        Say hi on{" "}
        {site.links.map((l, i) => (
          <span key={l.label}>
            <a href={l.href} className="u" target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
              {l.label}
            </a>
            {i < site.links.length - 2 ? ", " : i === site.links.length - 2 ? ", or " : "."}
          </span>
        ))}
      </p>
    </aside>
  );
}
