"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_VIEW, Engine, RATIOS, type Box, type Capture, type LiftCfg, type View } from "./lib/engine";

type Action =
  | { t: "click"; x: number; y: number }
  | { t: "hover"; x: number; y: number }
  | { t: "type"; text: string }
  | { t: "key"; key: string }
  | { t: "scroll"; x: number; y: number; dy: number };
type Lift = LiftCfg & { id: string; x: number; y: number; box: Box; label: string; hole: boolean };
type Cand = { box: Box; label: string; tag: string; area: number; surf: boolean };

const VIEWPORTS: Record<string, [number, number]> = {
  "Desktop · 1440": [1440, 900],
  "Laptop · 1280": [1280, 800],
  "Tablet · 1024": [1024, 768],
  "Phone · 390": [390, 844],
};

const CAMERAS: Record<string, Partial<View>> = {
  Linear: { rx: 30, rz: -13, ry: 0, dist: 1700 },
  Gentle: { rx: 16, rz: -7, ry: 0, dist: 2600 },
  Steep: { rx: 46, rz: -22, ry: 0, dist: 1400 },
  Side: { rx: 8, rz: 0, ry: -24, dist: 2000 },
  Flat: { rx: 0, rz: 0, ry: 0, dist: 4000 },
};

const DEMO_CAP: Capture = {
  vw: 1440, vh: 900, title: "Daily sales (demo)", base: "/demo/base.webp", boxes: [],
  lifts: [{ i: 0, box: [740.8, 300, 260, 178], radius: "10px", img: "/demo/menu.webp", label: "Filter menu", hole: false }],
};
const DEMO_LIFTS: Lift[] = [
  { id: "demo", x: 870, y: 389, box: [740.8, 300, 260, 178], label: "Filter menu", hole: false, z: 110, pin: 0.5, dx: 0, dy: 0 },
];

const uid = () => Math.random().toString(36).slice(2, 9);
const same = (a: Box, b: Box) => a.every((v, i) => Math.abs(v - b[i]) < 1.5);
const fmtAction = (a: Action) =>
  a.t === "click" ? `Click ${Math.round(a.x)}, ${Math.round(a.y)}`
  : a.t === "hover" ? `Hover ${Math.round(a.x)}, ${Math.round(a.y)}`
  : a.t === "type" ? `Type “${a.text.length > 18 ? a.text.slice(0, 18) + "…" : a.text}”`
  : a.t === "key" ? `Press ${a.key}`
  : `Scroll ${a.dy > 0 ? "down" : "up"} ${Math.abs(Math.round(a.dy))}`;

function Slider(p: { label: string; v: number; min: number; max: number; step?: number; set: (n: number) => void; unit?: string }) {
  const dec = (p.step ?? 1) < 1 ? ((p.step ?? 1) < 0.1 ? 2 : 1) : 0;
  return (
    <label className="sl">
      <span>{p.label}</span>
      <input type="range" min={p.min} max={p.max} step={p.step ?? 1} value={p.v} onChange={(e) => p.set(+e.target.value)} />
      <output>{p.v.toFixed(dec)}{p.unit ?? ""}</output>
    </label>
  );
}

function Seg<T extends string>(p: { value: T; options: T[]; set: (v: T) => void; labels?: Partial<Record<T, string>> }) {
  return (
    <div className="seg">
      {p.options.map((o) => (
        <button key={o} className={o === p.value ? "on" : ""} onClick={() => p.set(o)} type="button">{p.labels?.[o] ?? o}</button>
      ))}
    </div>
  );
}

export default function Studio() {
  const [url, setUrl] = useState("");
  const [src, setSrc] = useState<string | null>(null);
  const [vp, setVp] = useState("Desktop · 1440");
  const [actions, setActions] = useState<Action[]>([]);
  const [lifts, setLifts] = useState<Lift[]>(DEMO_LIFTS);
  const [cap, setCap] = useState<Capture>(DEMO_CAP);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<"product" | "mockup">("mockup");
  const [mode, setMode] = useState<"interact" | "lift">("interact");
  const [hoverOnly, setHoverOnly] = useState(false);
  const [view, setViewState] = useState<View>(DEFAULT_VIEW);
  const [bgCustom, setBgCustom] = useState<string | null>(null);
  const [pickFocus, setPickFocus] = useState(false);
  const [open, setOpen] = useState<string | null>("demo");
  const [text, setText] = useState("");
  const [cands, setCands] = useState<Cand[]>([]);
  const [level, setLevel] = useState(0);
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const reqId = useRef(0);
  const frame = useRef(0);
  const scrollAcc = useRef({ dy: 0, x: 0, y: 0, t: 0 as unknown as ReturnType<typeof setTimeout> });

  const setView = useCallback((p: Partial<View>) => setViewState((v) => ({ ...v, ...p })), []);

  // Restore the last look (not the content) between visits.
  useEffect(() => {
    try {
      const s = localStorage.getItem("studio.view");
      if (s) setViewState({ ...DEFAULT_VIEW, ...JSON.parse(s) });
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem("studio.view", JSON.stringify(view)); } catch {}
  }, [view]);

  // ---------- renderer ----------
  const cfg = useMemo(() => lifts.map(({ z, pin, dx, dy }) => ({ z, pin, dx, dy })), [lifts]);
  const draw = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => engineRef.current?.render(view, cfg));
  }, [view, cfg]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const e = new Engine(canvasRef.current);
    engineRef.current = e;
    return () => { e.dispose(); engineRef.current = null; };
  }, []);

  const bgSrc = view.bg === "light" ? "/bg-light.jpg" : view.bg === "dark" ? "/bg-dark.jpg" : view.bg === "image" ? bgCustom : null;
  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.setBackground(bgSrc).then(draw).catch(() => {});
  }, [bgSrc]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.setContent(cap).then(draw).catch((x) => setErr(String(x?.message || x)));
  }, [cap]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(draw, [draw]);

  // ---------- capture ----------
  // Steps on the Product tab capture at 1× (fast); the Mockup tab asks for a sharp 2× capture.
  const capture = useCallback(async (link: string, size: [number, number], acts: Action[], ls: Lift[], note = "Opening the page…", scale = 1) => {
    const id = ++reqId.current;
    setBusy(note); setErr("");
    try {
      const r = await fetch("/api/capture", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: link, vw: size[0], vh: size[1], scale, actions: acts, lifts: ls.map((l) => ({ x: l.x, y: l.y, box: l.box, hole: l.hole })) }),
      });
      const j = await r.json().catch(() => ({ ok: false, error: `The server answered ${r.status}.` }));
      if (id !== reqId.current) return;
      if (!j.ok) throw new Error(j.error || "Couldn't open that page.");
      const got = new Map<number, Capture["lifts"][number]>(j.lifts.map((l: Capture["lifts"][number]) => [l.i, l]));
      const kept: Lift[] = [];
      const capLifts: Capture["lifts"] = [];
      ls.forEach((l, i) => {
        const c = got.get(i);
        if (!c) return;
        kept.push({ ...l, box: c.box as Box, label: c.label || l.label });
        capLifts.push({ ...c, i: capLifts.length, img: `data:image/webp;base64,${c.img}` });
      });
      setLifts(kept);
      setCap({ vw: j.vw, vh: j.vh, scale: j.scale, title: j.title, base: `data:image/webp;base64,${j.base}`, lifts: capLifts, boxes: j.boxes });
      if (kept.length < ls.length) setErr("Some lifted elements weren't found on the page any more, so they were removed.");
    } catch (x) {
      if (id === reqId.current) setErr(x instanceof Error ? x.message : String(x));
    } finally {
      if (id === reqId.current) setBusy("");
    }
  }, []);

  const size = VIEWPORTS[vp];
  const recap = (acts: Action[], ls: Lift[], note?: string) => { if (src) capture(src, size, acts, ls, note, tab === "mockup" ? 2 : 1); };

  // Entering the Mockup tab with a quick capture: fetch the sharp one.
  const sharpTried = useRef<Capture | null>(null);
  useEffect(() => {
    if (tab !== "mockup" || !src || busy || cap.scale !== 1 || sharpTried.current === cap) return;
    sharpTried.current = cap; // one try per capture, so a failure doesn't loop
    capture(src, size, actions, lifts, "Sharpening for the mockup…", 2);
  }, [tab, src, busy, cap]); // eslint-disable-line react-hooks/exhaustive-deps

  const load = (e?: React.FormEvent) => {
    e?.preventDefault();
    let link = url.trim();
    if (!link) return;
    if (!/^https?:\/\//i.test(link)) link = "https://" + link;
    setUrl(link); setSrc(link); setActions([]); setLifts([]); setOpen(null); setTab("product"); setMode("interact");
    capture(link, size, [], []);
  };

  const pushAction = (a: Action) => {
    const next = [...actions, a];
    setActions(next);
    recap(next, lifts, a.t === "type" || a.t === "key" ? "Typing…" : a.t === "scroll" ? "Scrolling…" : "Clicking…");
  };

  // ---------- product view ----------
  const toPage = (e: React.PointerEvent | React.WheelEvent | React.MouseEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * cap.vw, y: ((e.clientY - r.top) / r.height) * cap.vh };
  };

  const findCands = (x: number, y: number): Cand[] =>
    cap.boxes
      .filter(([bx, by, bw, bh]) => x >= bx && x <= bx + bw && y >= by && y <= by + bh)
      .map(([bx, by, bw, bh, , tag, label, surf]) => ({ box: [bx, by, bw, bh] as Box, tag, label, area: bw * bh, surf: !!surf }))
      .sort((a, b) => a.area - b.area)
      .filter((c, i, arr) => i === 0 || !same(c.box, arr[i - 1].box));

  const onProductMove = (e: React.PointerEvent) => {
    if (mode !== "lift" || busy) return;
    const { x, y } = toPage(e);
    const c = findCands(x, y);
    setCands((prev) => {
      // Start on the first element with a surface of its own (a pill, card or menu), not the text inside it.
      if (prev.length !== c.length || prev.some((p, i) => !same(p.box, c[i].box))) setLevel(Math.max(0, c.findIndex((k) => k.surf)));
      return c;
    });
  };

  const onProductClick = (e: React.MouseEvent) => {
    if (busy || !src) return;
    const { x, y } = toPage(e);
    if (mode === "interact") { pushAction({ t: hoverOnly ? "hover" : "click", x, y }); return; }
    const c = cands[Math.min(level, cands.length - 1)];
    if (!c) return;
    const hit = lifts.find((l) => same(l.box, c.box));
    let next: Lift[];
    if (hit) next = lifts.filter((l) => l !== hit);
    else {
      const l: Lift = { id: uid(), x, y, box: c.box, label: c.label || c.tag, hole: true, z: 40, pin: 0.5, dx: 0, dy: 0 };
      next = [...lifts, l];
      setOpen(l.id);
    }
    setLifts(next);
    recap(actions, next, hit ? "Putting it back…" : "Lifting…");
  };

  const onProductWheel = (e: React.WheelEvent) => {
    if (busy) return;
    if (mode === "lift") { setLevel((l) => Math.max(0, Math.min(cands.length - 1, l + (e.deltaY < 0 ? 1 : -1)))); return; }
    if (!src) return;
    const { x, y } = toPage(e);
    const s = scrollAcc.current;
    s.dy += e.deltaY; s.x = x; s.y = y;
    clearTimeout(s.t);
    s.t = setTimeout(() => { const dy = s.dy; s.dy = 0; if (Math.abs(dy) > 4) pushAction({ t: "scroll", x: s.x, y: s.y, dy }); }, 450);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea")) return;
      if (e.key === "Escape") setPickFocus(false);
      if (tab === "product" && mode === "lift") {
        if (e.key === "]") setLevel((l) => Math.min(cands.length - 1, l + 1));
        if (e.key === "[") setLevel((l) => Math.max(0, l - 1));
      }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [tab, mode, cands.length]);

  // ---------- mockup view ----------
  const drag = useRef<{ x: number; y: number; v: View; w: number; shift: boolean } | null>(null);
  const onStageDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (pickFocus) {
      setView({ fx: (e.clientX - r.left) / r.width, fy: (e.clientY - r.top) / r.height, dof: true });
      setPickFocus(false);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, v: view, w: r.width, shift: e.shiftKey };
  };
  const onStageMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (d.shift) {
      const f = RATIOS[view.ratio][0] / d.w;
      setView({ ox: d.v.ox + dx * f, oy: d.v.oy - dy * f });
    } else {
      setView({ rz: Math.round((d.v.rz + dx * 0.12) * 10) / 10, rx: Math.round(Math.max(-10, Math.min(75, d.v.rx + dy * 0.12)) * 10) / 10 });
    }
  };
  const onStageWheel = (e: React.WheelEvent) => {
    setViewState((v) => ({ ...v, scale: Math.max(0.3, Math.min(5, v.scale * Math.exp(-e.deltaY * 0.0012))) }));
  };

  const doExport = async () => {
    const e = engineRef.current;
    if (!e) return;
    setExporting(true);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const blob = await e.exportPNG(view, cfg, 2);
      const a = document.createElement("a");
      let name = "mockup";
      try { if (src) name = new URL(src).hostname.replace(/^www\./, "").replace(/[^a-z0-9.-]/gi, "-"); } catch {}
      a.href = URL.createObjectURL(blob);
      a.download = `${name}-mockup.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  };

  const onUpload = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { setBgCustom(String(r.result)); setView({ bg: "image" }); };
    r.readAsDataURL(f);
  };

  const updLift = (id: string, p: Partial<Lift>) => setLifts((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)));
  const removeLift = (id: string) => { const next = lifts.filter((l) => l.id !== id); setLifts(next); if (src) recap(actions, next, "Putting it back…"); else setCap((c) => ({ ...c, lifts: c.lifts.filter((_, i) => lifts[i].id !== id).map((l, i) => ({ ...l, i })) })); };
  const toggleHole = (l: Lift) => { const next = lifts.map((x) => (x.id === l.id ? { ...x, hole: !x.hole } : x)); setLifts(next); recap(actions, next, "Updating…"); };

  const [W0, H0] = RATIOS[view.ratio];
  const cur = cands[Math.min(level, cands.length - 1)];
  const host = (() => { try { return src ? new URL(src).hostname : ""; } catch { return ""; } })();

  return (
    <div className="app">
      <aside className="side">
        <header className="brand">
          <b>Mockup Studio</b>
          <span>Link in, 3D mockup out</span>
        </header>

        <section>
          <h2>Product</h2>
          <form onSubmit={load} className="urlrow">
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a link — your-app.vercel.app" spellCheck={false} />
            <button type="submit" disabled={!!busy || !url.trim()}>Open</button>
          </form>
          <select value={vp} onChange={(e) => { setVp(e.target.value); if (src) capture(src, VIEWPORTS[e.target.value], actions, lifts, "Resizing…"); }}>
            {Object.keys(VIEWPORTS).map((k) => <option key={k}>{k}</option>)}
          </select>
          <p className="hint">Public pages only: sign-in screens and localhost can't be opened from here.</p>
        </section>

        {src && (
          <section>
            <h2>Steps <small>{actions.length ? `${actions.length}` : ""}</small></h2>
            {actions.length === 0 && <p className="hint">Click, scroll and type on the page in the Product tab to get it into the state you want.</p>}
            <ol className="steps">
              {actions.map((a, i) => (
                <li key={i}>
                  <span>{fmtAction(a)}</span>
                  <button type="button" aria-label="Remove step" onClick={() => { const n = actions.filter((_, j) => j !== i); setActions(n); recap(n, lifts, "Replaying…"); }}>×</button>
                </li>
              ))}
            </ol>
            <form className="urlrow" onSubmit={(e) => { e.preventDefault(); if (text) { pushAction({ t: "type", text }); setText(""); } }}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type into the focused field" />
              <button type="submit" disabled={!!busy || !text}>Type</button>
            </form>
            <div className="keys">
              {["Enter", "Escape", "Tab", "ArrowDown", "ArrowUp", "Backspace"].map((k) => (
                <button key={k} type="button" disabled={!!busy} onClick={() => pushAction({ t: "key", key: k })}>{k.replace("Arrow", "")}</button>
              ))}
            </div>
            <div className="row2">
              <button type="button" disabled={!!busy || !actions.length} onClick={() => { const n = actions.slice(0, -1); setActions(n); recap(n, lifts, "Undoing…"); }}>Undo</button>
              <button type="button" disabled={!!busy} onClick={() => { setActions([]); recap([], lifts, "Reloading…"); }}>Reset page</button>
            </div>
          </section>
        )}

        <section>
          <h2>Lifted elements <small>{lifts.length || ""}</small></h2>
          {lifts.length === 0 && <p className="hint">In the Product tab, switch to Lift and click a button, tab or menu to float it above the screen.</p>}
          {lifts.map((l) => (
            <div key={l.id} className={`lift${open === l.id ? " open" : ""}`}>
              <div className="lift-h" onClick={() => setOpen(open === l.id ? null : l.id)}>
                <span>{l.label || "Element"}</span>
                <em>{Math.round(l.z)}</em>
                <button type="button" aria-label="Remove" onClick={(e) => { e.stopPropagation(); removeLift(l.id); }}>×</button>
              </div>
              {open === l.id && (
                <div className="lift-b">
                  <Slider label="Height" v={l.z} min={0} max={240} set={(z) => updLift(l.id, { z })} />
                  <Slider label="Stay over slot" v={l.pin} min={0} max={1} step={0.05} set={(pin) => updLift(l.id, { pin })} />
                  <Slider label="Nudge x" v={l.dx} min={-200} max={200} set={(dx) => updLift(l.id, { dx })} />
                  <Slider label="Nudge y" v={l.dy} min={-200} max={200} set={(dy) => updLift(l.id, { dy })} />
                  {src && (
                    <label className="check"><input type="checkbox" checked={l.hole} onChange={() => toggleHole(l)} disabled={!!busy} /> Leave its slot empty</label>
                  )}
                </div>
              )}
            </div>
          ))}
        </section>

        <section>
          <h2>Camera</h2>
          <div className="chips">
            {Object.keys(CAMERAS).map((k) => <button key={k} type="button" onClick={() => setView(CAMERAS[k])}>{k}</button>)}
          </div>
          <Slider label="Tilt" v={view.rx} min={-10} max={75} step={0.5} set={(rx) => setView({ rx })} unit="°" />
          <Slider label="Rotate" v={view.rz} min={-45} max={45} step={0.5} set={(rz) => setView({ rz })} unit="°" />
          <Slider label="Turn" v={view.ry} min={-45} max={45} step={0.5} set={(ry) => setView({ ry })} unit="°" />
          <Slider label="Perspective" v={view.dist} min={700} max={6000} step={50} set={(dist) => setView({ dist })} />
          <Slider label="Zoom" v={view.scale} min={0.3} max={5} step={0.01} set={(scale) => setView({ scale })} />
          <Slider label="Move x" v={view.ox} min={-2000} max={2000} set={(ox) => setView({ ox })} />
          <Slider label="Move y" v={view.oy} min={-2000} max={2000} set={(oy) => setView({ oy })} />
          <p className="hint">On the mockup: drag to tilt and rotate, Shift-drag to move, scroll to zoom.</p>
        </section>

        <section>
          <h2>Surface</h2>
          <Slider label="Corners" v={view.radius} min={0} max={40} set={(radius) => setView({ radius })} />
          <Slider label="Hairline" v={view.border} min={0} max={0.3} step={0.01} set={(border) => setView({ border })} />
          <Slider label="Shadow" v={view.shadow} min={0} max={0.6} step={0.01} set={(shadow) => setView({ shadow })} />
          <Slider label="Lift shadow" v={view.liftShadow} min={0} max={0.6} step={0.01} set={(liftShadow) => setView({ liftShadow })} />
        </section>

        <section>
          <h2>Background</h2>
          <div className="swatches">
            <button type="button" className={`sw light${view.bg === "light" ? " on" : ""}`} onClick={() => setView({ bg: "light" })} aria-label="Light gradient" />
            <button type="button" className={`sw dark${view.bg === "dark" ? " on" : ""}`} onClick={() => setView({ bg: "dark" })} aria-label="Dark gradient" />
            <label className={`sw color${view.bg === "color" ? " on" : ""}`} style={{ background: view.bgColor }} aria-label="Solid colour">
              <input type="color" value={view.bgColor} onChange={(e) => setView({ bg: "color", bgColor: e.target.value })} onClick={() => setView({ bg: "color" })} />
            </label>
            <label className={`sw up${view.bg === "image" ? " on" : ""}`} style={bgCustom ? { backgroundImage: `url(${bgCustom})` } : undefined} aria-label="Upload image">
              {!bgCustom && "+"}
              <input type="file" accept="image/*" onChange={(e) => onUpload(e.target.files?.[0])} />
            </label>
          </div>
          {view.bg !== "color" && (
            <>
              <Slider label="Tilt" v={view.brx} min={-30} max={40} step={0.5} set={(brx) => setView({ brx })} unit="°" />
              <Slider label="Rotate" v={view.brz} min={-30} max={30} step={0.5} set={(brz) => setView({ brz })} unit="°" />
              <Slider label="Scale" v={view.bgZoom} min={0.8} max={2.5} step={0.01} set={(bgZoom) => setView({ bgZoom })} />
            </>
          )}
        </section>

        <section>
          <h2>
            Focus blur
            <label className="toggle"><input type="checkbox" checked={view.dof} onChange={(e) => setView({ dof: e.target.checked })} /><i /></label>
          </h2>
          {view.dof && (
            <>
              <button type="button" className={`wide${pickFocus ? " on" : ""}`} onClick={() => { setPickFocus(!pickFocus); setTab("mockup"); }}>
                {pickFocus ? "Click the mockup to set focus…" : "Pick focus point"}
              </button>
              <Slider label="Blur" v={view.blur} min={0} max={24} step={0.5} set={(blur) => setView({ blur })} />
              <Slider label="Width" v={view.fa} min={0.1} max={1.2} step={0.01} set={(fa) => setView({ fa })} />
              <Slider label="Height" v={view.fb} min={0.05} max={1} step={0.01} set={(fb) => setView({ fb })} />
              <Slider label="Angle" v={view.fang} min={-90} max={90} set={(fang) => setView({ fang })} unit="°" />
            </>
          )}
        </section>

        <section>
          <h2>Frame</h2>
          <Seg value={view.ratio} options={Object.keys(RATIOS) as View["ratio"][]} set={(ratio) => setView({ ratio })} />
          <button type="button" className="wide ghost" onClick={() => setViewState({ ...DEFAULT_VIEW, bg: view.bg, bgColor: view.bgColor })}>Reset look</button>
        </section>
      </aside>

      <main className="main">
        <div className="bar">
          <Seg value={tab} options={["product", "mockup"]} set={setTab} labels={{ product: "Product", mockup: "Mockup" }} />
          {tab === "product" && (
            <Seg value={mode} options={["interact", "lift"]} set={(m) => { setMode(m); setCands([]); }} labels={{ interact: "Use the page", lift: "Lift elements" }} />
          )}
          {tab === "product" && mode === "interact" && (
            <label className="check"><input type="checkbox" checked={hoverOnly} onChange={(e) => setHoverOnly(e.target.checked)} /> Hover instead of click</label>
          )}
          <div className="bar-r">
            <span className="title">{src ? host : cap.title}</span>
            <button type="button" className="primary" onClick={doExport} disabled={exporting}>{exporting ? "Exporting…" : `Export PNG · ${W0 * 2}×${H0 * 2}`}</button>
          </div>
        </div>

        <div className="stage">
          <div className="fit" style={{ display: tab === "mockup" ? "flex" : "none" }}>
            <canvas
              ref={canvasRef}
              width={W0}
              height={H0}
              className={`mock${pickFocus ? " picking" : ""}`}
              onPointerDown={onStageDown}
              onPointerMove={onStageMove}
              onPointerUp={() => { drag.current = null; }}
              onWheel={onStageWheel}
            />
            {pickFocus && <div className="pickhint">Click where the eye should land</div>}
          </div>

          {tab === "product" && (
            <div className="fit">
              {!src && (
                <div className="empty">
                  <p>Paste a link on the left and press Open. The page loads here, live: click through it until it shows what you want, then lift the parts that should float.</p>
                </div>
              )}
              <div
                className={`page ${mode}`}
                style={{ aspectRatio: `${cap.vw} / ${cap.vh}`, width: `min(100cqw, 100cqh * ${cap.vw / cap.vh})` }}
                onPointerMove={onProductMove}
                onPointerLeave={() => setCands([])}
                onClick={onProductClick}
                onWheel={onProductWheel}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cap.base} alt="" draggable={false} />
                {cap.lifts.map((l, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={l.img} alt="" draggable={false} className="piece"
                    style={{ left: `${(l.box[0] / cap.vw) * 100}%`, top: `${(l.box[1] / cap.vh) * 100}%`, width: `${(l.box[2] / cap.vw) * 100}%`, height: `${(l.box[3] / cap.vh) * 100}%` }} />
                ))}
                {mode === "lift" && lifts.map((l) => (
                  <i key={l.id} className="mark lifted" style={{ left: `${(l.box[0] / cap.vw) * 100}%`, top: `${(l.box[1] / cap.vh) * 100}%`, width: `${(l.box[2] / cap.vw) * 100}%`, height: `${(l.box[3] / cap.vh) * 100}%` }} />
                ))}
                {mode === "lift" && cur && (
                  <i className="mark hover" style={{ left: `${(cur.box[0] / cap.vw) * 100}%`, top: `${(cur.box[1] / cap.vh) * 100}%`, width: `${(cur.box[2] / cap.vw) * 100}%`, height: `${(cur.box[3] / cap.vh) * 100}%` }}>
                    <b>{cur.label || cur.tag}{cands.length > 1 ? `  ·  ${level + 1}/${cands.length}  ·  scroll to change` : ""}</b>
                  </i>
                )}
              </div>
              {mode === "lift" && !src && <div className="pickhint">Open a link first to pick elements from it</div>}
            </div>
          )}

          {busy && <div className="busy"><span className="spin" />{busy}</div>}
          {err && <div className="err" onClick={() => setErr("")}>{err}</div>}
        </div>
      </main>
    </div>
  );
}
