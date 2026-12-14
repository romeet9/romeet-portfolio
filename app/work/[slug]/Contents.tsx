"use client";

import { useEffect, useState } from "react";

// Sticky contents list that highlights the section in view.
export function Contents({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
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
