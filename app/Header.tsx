import { site } from "./data";

// Fixed 72px header like linear.app: mark + name left, grey pill nav, light primary pill on the right.
export function Header() {
  const email = site.links.find((l) => l.href.startsWith("mailto:"));
  return (
    <header className="hdr" style={{ viewTransitionName: "hdr" }}>
      <div className="hdr-in">
        <a href="/" className="brand" data-home="">
          <span className="brand-mark" aria-hidden="true">
            RC
          </span>
          <span>{site.name}</span>
        </a>
        <nav className="hdr-nav" aria-label="Main">
          <a href="/#work">Work</a>
          <a href="/#experience">Experience</a>
          <a href="/#about">About</a>
          <a href={site.resumeUrl}>Resume</a>
        </nav>
        <div className="hdr-cta">
          {email && (
            <a href={email.href} className="btn btn-primary btn-sm">
              Say hi
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
