import type { Project } from "./data";

export function Media({ project, eager }: { project: Project; eager?: boolean }) {
  if (project.video) {
    return (
      <video className="media" src={project.video} poster={project.poster ?? project.image} autoPlay muted loop playsInline preload={eager ? "auto" : "metadata"} />
    );
  }
  if (project.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="media" src={project.image} alt={project.title} loading={eager ? "eager" : "lazy"} />;
  }
  return (
    <div className="media placeholder" aria-hidden="true">
      <span>{project.company}</span>
    </div>
  );
}
