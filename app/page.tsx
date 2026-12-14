import { projects } from "./data";
import { Media } from "./Media";
import { Sidebar } from "./Sidebar";

export default function Home() {
  return (
    <main className="shell">
      <Sidebar />

      <section className="tiles" aria-label="Selected work">
        {projects.map((p, i) => (
          // Plain link (full page load) so the browser can zoom the tile into the case study cover.
          <a key={p.slug} href={`/work/${p.slug}/`} className="tile" data-cursor-frame="" style={{ animationDelay: `${80 + i * 60}ms` }}>
            <div className="frame" style={{ viewTransitionName: `cover-${p.slug}` }}>
              <Media project={p} eager={i < 2} />
            </div>
            <span className="details">
              <span className="name">{p.company}</span>
              <span className="kicker">{p.title}</span>
              <span className="spacer" />
              <span className="num">{p.year}</span>
            </span>
          </a>
        ))}
      </section>
    </main>
  );
}
