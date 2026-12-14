import { projects, site } from "./data";

// Linear footer: mark on the left, columns of small links.
export function Footer() {
  return (
    <footer className="ftr" style={{ viewTransitionName: "ftr" }}>
      <div className="ftr-in">
        <a href="/" className="brand-mark" aria-label={site.name}>
          RC
        </a>
        <div className="ftr-col">
          <h4>Work</h4>
          {projects.map((p) => (
            <a key={p.slug} href={`/work/${p.slug}/`}>
              {p.title.split(" for ")[0]}
            </a>
          ))}
        </div>
        <div className="ftr-col">
          <h4>Experience</h4>
          {site.companies.map((c) => (
            <a key={c.label} href="/#experience">
              {c.label}
            </a>
          ))}
        </div>
        <div className="ftr-col">
          <h4>Connect</h4>
          {site.links.map((l) => (
            <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
              {l.label === "email" ? "Email" : l.label}
            </a>
          ))}
          <a href={site.resumeUrl}>Resume</a>
        </div>
      </div>
      <div className="ftr-base">
        <span>© 2026 {site.name}</span>
        <span>{site.availability}</span>
      </div>
    </footer>
  );
}
