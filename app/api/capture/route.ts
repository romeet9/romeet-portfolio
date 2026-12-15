// Loads a product URL in a headless Chrome, replays the viewer's clicks and keys, and returns:
//  - base:  the screen (2x WebP) with lifted elements hidden, their slots left empty
//  - lifts: each lifted element alone, as a transparent 2x PNG, with its box
//  - boxes: candidate elements the viewer can pick to lift
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { Browser, Page } from "puppeteer-core";

export const runtime = "nodejs";
export const maxDuration = 60;

type Action =
  | { t: "click"; x: number; y: number }
  | { t: "hover"; x: number; y: number }
  | { t: "type"; text: string }
  | { t: "key"; key: string }
  | { t: "scroll"; x: number; y: number; dy: number }
  | { t: "wait"; ms: number };
type LiftReq = { x: number; y: number; box?: number[]; hole?: boolean };
type Body = { url: string; vw?: number; vh?: number; scale?: number; actions?: Action[]; lifts?: LiftReq[] };

const PRIVATE = [
  /^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./, /^169\.254\./, /^0\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
  /^::1$/, /^f[cd][0-9a-f]{2}:/i, /^fe80:/i, /^::ffff:(127|10|192\.168|169\.254)\./i,
];
const allowPrivate = process.env.ALLOW_PRIVATE === "1";
const isPrivate = (ip: string) => PRIVATE.some((r) => r.test(ip));

async function checkUrl(raw: string): Promise<URL> {
  const u = new URL(raw);
  if (!/^https?:$/.test(u.protocol)) throw new Error("Use an http or https link.");
  if (allowPrivate) return u;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("Local addresses can't be opened.");
  const ips = isIP(host) ? [host] : (await lookup(host, { all: true })).map((a) => a.address);
  if (!ips.length || ips.some(isPrivate)) throw new Error("That address is private and can't be opened.");
  return u;
}

let browserP: Promise<Browser> | null = null;
async function getBrowser(): Promise<Browser> {
  if (browserP) {
    const b = await browserP.catch(() => null);
    if (b && b.connected) return b;
  }
  browserP = (async () => {
    const puppeteer = (await import("puppeteer-core")).default;
    if (process.env.CHROME_PATH) {
      return puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true, args: ["--no-sandbox", "--hide-scrollbars"] });
    }
    const chromium = (await import("@sparticuz/chromium")).default;
    const t = Date.now();
    const executablePath = await chromium.executablePath();
    console.log("chromium path", executablePath, Date.now() - t, "ms");
    return puppeteer.launch({
      executablePath,
      headless: "shell",
      args: await puppeteer.defaultArgs({ args: [...chromium.args, "--hide-scrollbars"], headless: "shell" }),
      timeout: 20000,
    });
  })();
  return browserP;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function replay(page: Page, actions: Action[]) {
  for (const a of actions.slice(0, 60)) {
    if (a.t === "click") await page.mouse.click(a.x, a.y);
    else if (a.t === "hover") await page.mouse.move(a.x, a.y);
    else if (a.t === "type") await page.keyboard.type(String(a.text).slice(0, 500));
    else if (a.t === "key") await page.keyboard.press(String(a.key) as never);
    else if (a.t === "scroll") { await page.mouse.move(a.x, a.y); await page.mouse.wheel({ deltaY: Math.max(-5000, Math.min(5000, a.dy)) }); }
    else if (a.t === "wait") await sleep(Math.min(3000, a.ms));
    await sleep(a.t === "wait" ? 0 : 350);
  }
}

// Installed before the site's own scripts run, so loops that kept a reference to
// requestAnimationFrame still go through it; flipping __mfFrozen stops them all.
const PRELUDE = `(() => {
  const raf = window.requestAnimationFrame.bind(window);
  window.__mfFrozen = false;
  window.requestAnimationFrame = (cb) => raf((t) => { if (!window.__mfFrozen) cb(t); });
})()`;

const FREEZE = `(() => {
  window.__mfFrozen = true;
  document.querySelectorAll('video,audio').forEach(m => { try { m.pause(); } catch {} });
  document.getAnimations?.().forEach(a => { try { a.pause(); } catch {} });
})()`;

// Elements worth lifting: boxes that paint something of their own (fill, border, shadow, image, control).
const BOXES = `(() => {
  const out = []; const vw = innerWidth, vh = innerHeight;
  const all = document.body ? document.body.querySelectorAll('*') : [];
  for (const el of all) {
    if (out.length > 2500) break;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
    if (r.width * r.height > vw * vh * 0.7) continue;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'contents' || +cs.opacity < 0.05) continue;
    const tag = el.tagName.toLowerCase();
    const surf = (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || cs.backgroundImage !== 'none' ||
      cs.boxShadow !== 'none' || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0;
    const paints = surf ||
      ['button','input','select','textarea','img','svg','video','canvas','a'].includes(tag) || el.getAttribute('role') ||
      (r.width < 600 && Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()));
    if (!paints) continue;
    let d = 0, p = el; while ((p = p.parentElement)) d++;
    const label = (el.getAttribute('aria-label') || el.textContent || tag).trim().replace(/\\s+/g, ' ').slice(0, 40);
    out.push([Math.round(r.x*2)/2, Math.round(r.y*2)/2, Math.round(r.width*2)/2, Math.round(r.height*2)/2, d, tag, label, surf ? 1 : 0]);
  }
  return out;
})()`;

export async function POST(req: Request) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<Response>((res) => {
    timer = setTimeout(() => res(Response.json({ ok: false, error: "That page took too long to capture. Heavy animated pages can do this; try again, or open a lighter page of the same product." }, { status: 504 })), 52000);
  });
  const work = capture(req);
  const out = await Promise.race([work, deadline]);
  clearTimeout(timer);
  return out;
}

async function capture(req: Request): Promise<Response> {
  let page: Page | null = null;
  try {
    const body = (await req.json()) as Body;
    const url = await checkUrl(body.url);
    const vw = Math.max(320, Math.min(1920, Math.round(body.vw || 1440)));
    const vh = Math.max(480, Math.min(1200, Math.round(body.vh || 900)));
    const tb = Date.now();
    const browser = await getBrowser();
    console.log("browser ready", Date.now() - tb, "ms");
    page = await browser.newPage();
    const scale = body.scale === 1 ? 1 : 2;
    await page.setViewport({ width: vw, height: vh, deviceScaleFactor: scale });
    await page.evaluateOnNewDocument(PRELUDE);
    await page.setRequestInterception(true);
    page.on("request", (r) => {
      try {
        const h = new URL(r.url()).hostname.replace(/^\[|\]$/g, "");
        if (!allowPrivate && (h === "localhost" || (isIP(h) && isPrivate(h)))) return r.abort();
      } catch {}
      r.continue();
    });
    const t0 = Date.now();
    await page.goto(url.href, { waitUntil: "load", timeout: 20000 }).catch(() => {});
    await page.waitForNetworkIdle({ idleTime: 500, concurrency: 2, timeout: 5000 }).catch(() => {});
    console.log("loaded", url.host, Date.now() - t0, "ms");
    await sleep(300);
    await replay(page, body.actions || []);
    await sleep(300);

    const lap = (m: string) => console.log(m, Date.now() - t0, "ms");
    lap("replayed");
    // Freeze the page: live canvases, videos and CSS motion keep the server's software renderer
    // busy forever, which stalls screenshots. The current frame is what gets captured.
    await page.evaluate(FREEZE).catch(() => {});
    await page.addStyleTag({ content: "*,*::before,*::after{animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}" }).catch(() => {});
    await sleep(150);
    const boxes = await page.evaluate(BOXES);
    lap("boxes");
    const title = await page.title();

    // Resolve each lift to an element (the outermost one matching the picked box), capture it alone on a transparent ground.
    const lifts: { i: number; box: number[]; radius: string; img: string; label: string; hole: boolean }[] = [];
    const reqs = (body.lifts || []).slice(0, 24);
    for (let i = 0; i < reqs.length; i++) {
      const L = reqs[i];
      const info = await page.evaluate(
        (x: number, y: number, box: number[] | null, i: number) => {
          let el: Element | null = null;
          if (box) {
            for (const c of Array.from(document.body.querySelectorAll("*"))) {
              const r = c.getBoundingClientRect();
              if (Math.abs(r.x - box[0]) < 1.5 && Math.abs(r.y - box[1]) < 1.5 && Math.abs(r.width - box[2]) < 1.5 && Math.abs(r.height - box[3]) < 1.5) { el = c; break; }
            }
          }
          if (!el) el = document.elementFromPoint(x, y);
          if (!el || el === document.body || el === document.documentElement) return null;
          el.setAttribute("data-lift", String(i));
          const r = el.getBoundingClientRect();
          const label = ((el as HTMLElement).getAttribute("aria-label") || el.textContent || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
          return { box: [r.x, r.y, r.width, r.height], radius: getComputedStyle(el).borderRadius, label };
        },
        L.x, L.y, Array.isArray(L.box) && L.box.length === 4 ? L.box.map(Number) : null, i,
      );
      if (!info || info.box[2] < 1 || info.box[3] < 1) continue;
      // Hide everything except the element and its own children; children it hides itself stay hidden.
      const me = `[data-lift="${i}"]`;
      await page.addStyleTag({ content: `html,body{background:transparent!important}body *:not(${me}):not(${me} *){visibility:hidden!important}${me}{visibility:visible!important}` }).then(async (h) => {
        const [x, y, w, hgt] = info.box;
        const img = await page!.screenshot({ type: "webp", quality: 92, optimizeForSpeed: true, omitBackground: true, encoding: "base64", clip: { x, y, width: w, height: hgt } });
        await h.evaluate((n) => n.remove());
        lifts.push({ i, box: info.box, radius: info.radius, img: img as string, label: info.label, hole: L.hole !== false });
      });
    }
    const sel = lifts.filter((l) => l.hole).map((l) => `[data-lift="${l.i}"]`).join(",");
    if (sel) await page.addStyleTag({ content: `${sel}{visibility:hidden!important}` });
    lap("lifts");
    const base = (await page.screenshot({ type: "webp", quality: 88, encoding: "base64", optimizeForSpeed: true })) as string;
    lap("screenshot");
    const size = base.length + lifts.reduce((n, l) => n + l.img.length, 0);
    if (size > 4_200_000) throw new Error("The lifted pieces are too large to send back. Lift fewer or smaller elements.");
    return Response.json({ ok: true, vw, vh, scale, title, base, lifts, boxes });
  } catch (e) {
    console.error("capture failed", e);
    const msg = e instanceof Error ? e.message : String(e);
    return Response.json({ ok: false, error: msg.slice(0, 300) }, { status: 400 });
  } finally {
    if (page) await page.close().catch(() => {});
  }
}
