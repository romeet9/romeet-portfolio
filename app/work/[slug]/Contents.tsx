"use client";

import { useEffect, useState } from "react";

// Short sticky contents list. The active entry is the last listed section whose top has passed 40% of the window,
// so the sections between listed ones keep their parent highlighted.
export function Contents({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = innerHeight * 0.4;
      let id = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.id;
      setActive(id);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { removeEventListener("scroll", queue); removeEventListener("resize", queue); cancelAnimationFrame(raf); };
  }, [items]);

  return (
    <ol className="toc-list">
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} className="toc-item" data-active={active === i.id ? "" : undefined}>
            {i.label}
          </a>
        </li>
      ))}
    </ol>
  );
}
