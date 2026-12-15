// The mockup renderer: the product screen as a tilted card in a real perspective camera,
// lifted elements floating above their slots, a tilted backdrop, and a focus blur pass.
import * as THREE from "three";

export type Box = [number, number, number, number];
export type CapLift = { i: number; box: Box; radius: string; img: string; label: string; hole: boolean };
export type Capture = {
  vw: number; vh: number; scale?: number; title: string; base: string; lifts: CapLift[];
  boxes: [number, number, number, number, number, string, string, number][];
};
export type LiftCfg = { z: number; pin: number; dx: number; dy: number };

export type View = {
  ratio: keyof typeof RATIOS;
  rx: number; rz: number; ry: number; dist: number; scale: number; ox: number; oy: number;
  radius: number; border: number; shadow: number; liftShadow: number;
  bg: "light" | "dark" | "image" | "color"; bgColor: string; brx: number; brz: number; bgZoom: number;
  dof: boolean; blur: number; fx: number; fy: number; fa: number; fb: number; fang: number;
};

export const RATIOS = {
  "4:3": [1600, 1200], "16:9": [1920, 1080], "3:2": [1800, 1200], "1:1": [1400, 1400], "4:5": [1280, 1600],
} as const;

export const DEFAULT_VIEW: View = {
  ratio: "4:3",
  rx: 30, rz: -13, ry: 0, dist: 1700, scale: 1.25, ox: 60, oy: -40,
  radius: 14, border: 0.08, shadow: 0.18, liftShadow: 0.13,
  bg: "light", bgColor: "#f3f6fa", brx: 12, brz: -3, bgZoom: 1.15,
  dof: true, blur: 6, fx: 0.48, fy: 0.5, fa: 0.42, fb: 0.26, fang: -13,
};

const rad = (d: number) => (d * Math.PI) / 180;

export function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.decoding = "async";
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("Image failed to load"));
    i.src = src;
  });
}

function shadowTex(w: number, h: number, r: number, blur: number) {
  const k = 0.25, pad = blur * 2;
  const c = document.createElement("canvas");
  c.width = Math.max(4, Math.ceil((w + pad * 2) * k));
  c.height = Math.max(4, Math.ceil((h + pad * 2) * k));
  const g = c.getContext("2d")!;
  const off = c.width + 50;
  g.shadowColor = "#000";
  g.shadowBlur = blur * k;
  g.shadowOffsetX = off;
  g.fillStyle = "#000";
  g.beginPath();
  g.roundRect(pad * k - off, pad * k, w * k, h * k, r * k);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  return { t, pad };
}

let filterOK: boolean | null = null;
function canFilter() {
  if (filterOK === null) {
    const g = document.createElement("canvas").getContext("2d")!;
    g.filter = "blur(2px)";
    filterOK = g.filter === "blur(2px)";
  }
  return filterOK;
}

function blurred(src: HTMLCanvasElement, px: number): HTMLCanvasElement {
  const W = src.width, H = src.height;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  if (canFilter()) {
    g.filter = `blur(${px}px)`;
    g.drawImage(src, 0, 0);
    g.filter = "none";
    return c;
  }
  // Safari: blur by shrinking and growing back, in steps.
  let cur: HTMLCanvasElement = src;
  let f = 1;
  while (f * 2 <= px) {
    f *= 2;
    const s = document.createElement("canvas");
    s.width = Math.max(1, Math.round(W / f)); s.height = Math.max(1, Math.round(H / f));
    const sg = s.getContext("2d")!;
    sg.imageSmoothingQuality = "high";
    sg.drawImage(cur, 0, 0, s.width, s.height);
    cur = s;
  }
  g.imageSmoothingQuality = "high";
  g.drawImage(cur, 0, 0, W, H);
  return c;
}

export class Engine {
  out: HTMLCanvasElement;
  gl: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 4 / 3, 1, 50000);
  world = new THREE.Group();
  bgMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  base?: { mesh: THREE.Mesh; shadow: THREE.Mesh; key: string; img: HTMLImageElement };
  lifts: { cap: CapLift; mesh: THREE.Mesh; shadow: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
  cap?: Capture;
  bgImg?: HTMLImageElement;
  bgTex?: THREE.Texture;
  aniso: number;

  constructor(out: HTMLCanvasElement) {
    this.out = out;
    this.gl = document.createElement("canvas");
    this.renderer = new THREE.WebGLRenderer({ canvas: this.gl, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.aniso = this.renderer.capabilities.getMaxAnisotropy();
    this.scene.add(this.world);
    this.bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false }));
    this.bgMesh.renderOrder = 0;
    this.scene.add(this.bgMesh);
  }

  private tex(src: CanvasImageSource) {
    const t = src instanceof HTMLCanvasElement ? new THREE.CanvasTexture(src) : new THREE.Texture(src as HTMLImageElement);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = this.aniso;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  }

  private mat(map: THREE.Texture, opacity = 1) {
    return new THREE.MeshBasicMaterial({ map, transparent: true, opacity, depthTest: false, depthWrite: false });
  }

  private drop(o?: THREE.Mesh) {
    if (!o) return;
    o.parent?.remove(o);
    o.geometry.dispose();
    const m = o.material as THREE.MeshBasicMaterial;
    m.map?.dispose();
    m.dispose();
  }

  async setBackground(src: string | null) {
    if (!src) { this.bgImg = undefined; return; }
    const img = await loadImg(src);
    this.bgImg = img;
    this.bgTex?.dispose();
    this.bgTex = this.tex(img);
    this.bgMesh.material.map = this.bgTex;
    this.bgMesh.material.needsUpdate = true;
  }

  async setContent(cap: Capture) {
    const [baseImg, ...liftImgs] = await Promise.all([loadImg(cap.base), ...cap.lifts.map((l) => loadImg(l.img))]);
    this.cap = cap;
    if (this.base) { this.drop(this.base.mesh); this.drop(this.base.shadow); }
    this.base = { mesh: new THREE.Mesh(), shadow: new THREE.Mesh(), key: "", img: baseImg };
    for (const l of this.lifts) { this.drop(l.mesh); this.drop(l.shadow); }
    this.lifts = cap.lifts.map((c, k) => {
      const [, , w, h] = c.box;
      const r = parseFloat(c.radius) || 0;
      const mat = this.mat(this.tex(liftImgs[k]));
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      const s = shadowTex(w, h, r, 10 + Math.min(w, h) * 0.12);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w + s.pad * 2, h + s.pad * 2), this.mat(s.t, 0.2));
      this.world.add(shadow, mesh);
      return { cap: c, mesh, shadow, mat };
    });
  }

  // The card's own texture carries its rounded corners and hairline border, drawn at full resolution.
  private buildBase(v: View) {
    const b = this.base!, cap = this.cap!;
    const key = `${v.radius}|${v.border}`;
    if (b.key === key) return;
    b.key = key;
    this.drop(b.mesh); this.drop(b.shadow);
    const img = b.img, k = img.naturalWidth / cap.vw;
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d")!;
    const r = v.radius * k;
    g.beginPath(); g.roundRect(0, 0, c.width, c.height, r); g.clip();
    g.drawImage(img, 0, 0);
    if (v.border > 0) {
      g.strokeStyle = `rgba(0,0,0,${v.border})`;
      g.lineWidth = 2 * k;
      g.beginPath(); g.roundRect(0, 0, c.width, c.height, r); g.stroke();
    }
    b.mesh = new THREE.Mesh(new THREE.PlaneGeometry(cap.vw, cap.vh), this.mat(this.tex(c)));
    b.mesh.renderOrder = 2;
    const s = shadowTex(cap.vw, cap.vh, v.radius, 70);
    b.shadow = new THREE.Mesh(new THREE.PlaneGeometry(cap.vw + s.pad * 2, cap.vh + s.pad * 2), this.mat(s.t));
    b.shadow.renderOrder = 1;
    this.world.add(b.shadow, b.mesh);
  }

  size(v: View) { return RATIOS[v.ratio]; }

  // Draw the scene at k × the frame size into `target` (defaults to the on-screen canvas).
  render(v: View, cfg: LiftCfg[], k = 1, target?: HTMLCanvasElement) {
    const [W0, H0] = RATIOS[v.ratio];
    const W = W0 * k, H = H0 * k;
    const out = target || this.out;
    if (this.gl.width !== W || this.gl.height !== H) this.renderer.setSize(W, H, false);
    if (out.width !== W || out.height !== H) { out.width = W; out.height = H; }

    const cam = this.camera;
    cam.aspect = W0 / H0;
    cam.fov = (2 * Math.atan(H0 / 2 / v.dist) * 180) / Math.PI;
    cam.position.set(0, 0, v.dist);
    cam.far = v.dist * 20;
    cam.updateProjectionMatrix();

    // Backdrop: a large plane well behind the card, tilted on its own.
    const depth = 2200;
    this.bgMesh.visible = v.bg !== "color" && !!this.bgImg;
    if (this.bgMesh.visible && this.bgImg) {
      const f = (v.dist + depth) / v.dist;
      const bw = W0 * f * v.bgZoom, bh = H0 * f * v.bgZoom;
      const ia = this.bgImg.naturalWidth / this.bgImg.naturalHeight, pa = bw / bh;
      const t = this.bgTex!;
      if (ia > pa) { t.repeat.set(pa / ia, 1); t.offset.set((1 - pa / ia) / 2, 0); }
      else { t.repeat.set(1, ia / pa); t.offset.set(0, (1 - ia / pa) / 2); }
      this.bgMesh.scale.set(bw * 1.35, bh * 1.35, 1);
      this.bgMesh.position.set(0, 0, -depth);
      this.bgMesh.rotation.set(-rad(v.brx), 0, -rad(v.brz));
    }
    this.renderer.setClearColor(v.bg === "dark" ? "#0b0d10" : v.bg === "color" ? v.bgColor : "#f3f6fa");

    const w = this.world;
    w.visible = !!this.cap;
    if (this.cap && this.base) {
      this.buildBase(v);
      const cap = this.cap;
      w.position.set(v.ox, v.oy, 0);
      w.rotation.set(-rad(v.rx), rad(v.ry), -rad(v.rz), "XYZ");
      w.scale.setScalar(v.scale);
      w.updateMatrixWorld(true);
      const C = cam.position.clone().applyMatrix4(w.matrixWorld.clone().invert());

      (this.base.shadow.material as THREE.MeshBasicMaterial).opacity = v.shadow;
      this.base.shadow.position.set(0, -28, -0.5);

      // Higher lifts draw later, so they sit over lower ones.
      const order = this.lifts.map((l, i) => i).sort((a, b) => (cfg[a]?.z ?? 0) - (cfg[b]?.z ?? 0));
      order.forEach((i, rank) => {
        const l = this.lifts[i], c = cfg[i] || { z: 40, pin: 0.5, dx: 0, dy: 0 };
        const [bx, by, bw, bh] = l.cap.box;
        const sx = bx + bw / 2 - cap.vw / 2, sy = -(by + bh / 2 - cap.vh / 2);
        // "pin" pulls the lifted copy back along the camera ray so it stays over its own slot.
        const u = C.z > c.z ? c.z / C.z : 0;
        const px = sx + c.pin * u * (C.x - sx) + c.dx, py = sy + c.pin * u * (C.y - sy) - c.dy;
        l.mesh.position.set(px, py, c.z);
        l.mesh.renderOrder = 10 + rank * 2 + 1;
        // Contact-style shadow: tight and close when low, wider and softer as it rises.
        const spread = 0.96 + c.z / 420;
        l.shadow.scale.set(spread, spread, 1);
        l.shadow.position.set(sx + (px - sx) * 0.6, sy + (py - sy) * 0.6 - (2 + c.z * 0.08), 0.2);
        l.shadow.renderOrder = 10 + rank * 2;
        (l.shadow.material as THREE.MeshBasicMaterial).opacity = v.liftShadow * Math.min(1, c.z / 24) * 0.8;
      });
    }

    this.renderer.render(this.scene, cam);
    this.composite(v, out, k);
  }

  private composite(v: View, out: HTMLCanvasElement, k: number) {
    const g = out.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.drawImage(this.gl, 0, 0);
    if (!v.dof || v.blur <= 0) return;
    const W = out.width;
    const levels = [
      { px: v.blur * k, from: 0.72, to: 1.55 },
      { px: v.blur * 2.6 * k, from: 1.35, to: 2.7 },
    ];
    for (const L of levels) {
      const b = blurred(this.gl, L.px);
      const bg = b.getContext("2d")!;
      bg.globalCompositeOperation = "destination-in";
      bg.translate(v.fx * W, v.fy * out.height);
      bg.rotate(rad(v.fang));
      bg.scale(v.fa * W, v.fb * W);
      const gr = bg.createRadialGradient(0, 0, 0, 0, 0, L.to);
      gr.addColorStop(0, "rgba(0,0,0,0)");
      gr.addColorStop(L.from / L.to, "rgba(0,0,0,0)");
      gr.addColorStop(1, "rgba(0,0,0,1)");
      bg.fillStyle = gr;
      bg.fillRect(-20, -20, 40, 40);
      g.drawImage(b, 0, 0);
    }
  }

  async exportPNG(v: View, cfg: LiftCfg[], k = 2): Promise<Blob> {
    const c = document.createElement("canvas");
    this.render(v, cfg, k, c);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
    this.render(v, cfg, 1);
    if (!blob) throw new Error("Export failed");
    return blob;
  }

  dispose() { this.renderer.dispose(); }
}
