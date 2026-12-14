import type { Project } from "./data";

export function Media({ project, eager }: { project: Project; eager?: boolean }) {
  if (project.video) {
    // Poster as a real image underneath; the video fades in only once it is playing (no black first frame).
    const poster = project.poster ?? project.image;
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {poster && <img className="media" src={poster} alt="" aria-hidden="true" />}
        <video className="media vid" src={project.video} poster={poster} autoPlay muted loop playsInline preload={eager ? "auto" : "metadata"} />
      </>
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
