import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import teamModelsRaw from "@/data/team-models.json";
import type { CarPartId, TeamSpec } from "@/types/f1";

const TEAM_MODEL_MAP: Record<string, string> =
  teamModelsRaw as Record<string, string>;

export function getTeamModelPath(teamId: string): string {
  return TEAM_MODEL_MAP[teamId] ?? "/models/rb22.glb";
}

export type TireCompoundId =
  | "soft"
  | "medium"
  | "hard"
  | "intermediate"
  | "wet";

export const TIRE_COMPOUND_COLORS: Record<TireCompoundId, string> = {
  soft: "#E10600",
  medium: "#FACC15",
  hard: "#F5F5F7",
  intermediate: "#10B981",
  wet: "#3B82F6",
};

const WHEEL_MATERIAL = /^(discs|redbull_wheel_hub|sidewall)/;
const GENERIC_WHEEL_MATERIAL =
  /(?:^|[_\-\s.])(discs|disc|wheel[_\s]?hub|sidewall|tire|tyre|tires|tyres|wheel|wheels|rim|rims|brake|brakes|caliper|calipers)(?:$|[_\-\s.0-9])/i;
const STEERING_MATERIAL =
  /(steering[_\s]?wheel|sw[_\s]?decals|gp21[_\s]?lcd|clearled|kers[_\s]?blue|ers[_\s]?leds|vehicle[_\s]?revs|indicator[_\s]?lights|generic[_\s]?lcd|int[_\s]?sw|int[_\s]?display|mix[_\s]?dial|tyre[_\s]?dial|paddle)/i;
const STEERING_BOX = new THREE.Box3(
  new THREE.Vector3(-0.145, 0.46, 0.61),
  new THREE.Vector3(0.145, 0.72, 0.83)
);
const CORNERS = [
  "front-left",
  "front-right",
  "rear-left",
  "rear-right",
] as const;

interface RawMeshEntry {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  matName: string;
  name: string;
  isWheel: boolean;
  wheelCornerIndex?: number;
  isSteeringWheel: boolean;
  partId: CarPartId;
}

interface LiverySlotDef {
  role: "team" | "pu" | "number" | "accent" | "stripe";
  on?: "paint" | "decals";
  c: [number, number, number];
  n: THREE.Vector3;
  b?: THREE.Vector3;
  w: number;
  h: number;
  depth?: number;
}

interface LiveryTexels {
  idx: Int32Array;
  s: Float32Array;
  t: Float32Array;
}

interface RB22ParsedTemplate {
  entries: RawMeshEntry[];
  wheelCenters: THREE.Vector3[];
  steeringCenter: THREE.Vector3;
  tireCenter: THREE.Vector3;
  liveryTexels: LiveryTexels[];
}

const vNorm = (x: number, y: number, z: number) =>
  new THREE.Vector3(x, y, z).normalize();
const mirrorSlot = (s: LiverySlotDef): LiverySlotDef => ({
  ...s,
  c: [-s.c[0], s.c[1], s.c[2]],
  n: new THREE.Vector3(-s.n.x, s.n.y, s.n.z),
});
const bothSides = (s: LiverySlotDef): LiverySlotDef[] => [s, mirrorSlot(s)];

const PAINT_SIZE = 1024;
const LIVERY_SLOTS: LiverySlotDef[] = [
  // Sidepod main team wordmark
  ...bothSides({
    role: "team",
    c: [0.575, 0.41, -0.35],
    n: vNorm(1, 0, -0.3),
    w: 1.0,
    h: 0.2,
  }),
  // Sidepod upper accent stripe
  ...bothSides({
    role: "stripe",
    c: [0.54, 0.555, -0.35],
    n: vNorm(1, 0.35, -0.3),
    w: 0.96,
    h: 0.065,
  }),
  // Engine cover spine (left & right of shark fin)
  {
    role: "team",
    c: [0.062, 0.86, -0.95],
    n: vNorm(0, 1, 0),
    b: vNorm(0, 0, -1),
    w: 0.68,
    h: 0.09,
  },
  {
    role: "team",
    c: [-0.062, 0.86, -0.95],
    n: vNorm(0, 1, 0),
    b: vNorm(0, 0, 1),
    w: 0.68,
    h: 0.09,
  },
  // Rear wing mainplane branding
  {
    role: "team",
    on: "decals",
    c: [0, 0.86, -2.21],
    n: vNorm(0, 0.94, 0.33),
    w: 0.92,
    h: 0.16,
  },
  // Front wing endplates
  ...bothSides({
    role: "accent",
    c: [0.62, 0.3, 2.42],
    n: vNorm(1, 0, 0),
    w: 0.42,
    h: 0.14,
  }),
  // Front wing top surface
  ...bothSides({
    role: "pu",
    on: "decals",
    c: [0.39, 0.16, 2.61],
    n: vNorm(0, 1, 0),
    w: 0.55,
    h: 0.14,
  }),
  // Rear wing endplates
  ...bothSides({
    role: "accent",
    c: [0.57, 0.8, -2.1],
    n: vNorm(1, 0, 0),
    w: 0.42,
    h: 0.18,
  }),
  // Nose cone race number
  {
    role: "number",
    c: [0, 0.425, 2.38],
    n: vNorm(0, 0.93, 0.36),
    b: vNorm(1, 0, 0),
    w: 0.28,
    h: 0.24,
  },
  // Nose upper stripe
  {
    role: "stripe",
    c: [0, 0.53, 1.82],
    n: vNorm(0, 0.96, 0.26),
    b: vNorm(1, 0, 0),
    w: 0.12,
    h: 0.85,
  },
];

interface McLarenTextureBundle {
  primary: THREE.CanvasTexture;
  secondary: THREE.CanvasTexture;
  accent: THREE.CanvasTexture;
  carbon: THREE.CanvasTexture;
  chromeWheel: THREE.CanvasTexture;
  pirelliTire: THREE.CanvasTexture;
}

const cachedTemplates = new Map<string, Promise<RB22ParsedTemplate>>();
const cachedTeamTextures = new Map<
  string,
  { paint: THREE.CanvasTexture; decals: THREE.CanvasTexture }
>();
let cachedMcLarenTextures: McLarenTextureBundle | null = null;

function assignMcLarenBodyUVs(g: THREE.BufferGeometry) {
  const pos = g.attributes.position;
  const norm = g.attributes.normal;
  if (!pos || !norm) return;
  const uvs = new Float32Array(pos.count * 2);
  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, v));

  for (let i = 0; i < pos.count; i += 3) {
    // Use triangle centroid normal & center X so a triangle never wraps across bands
    const nx = (norm.getX(i) + norm.getX(i + 1) + norm.getX(i + 2)) / 3;
    const ny = (norm.getY(i) + norm.getY(i + 1) + norm.getY(i + 2)) / 3;
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;

    const isTop = Math.abs(ny) >= 0.45;
    const isLeftSide = cx >= 0;

    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      const x = pos.getX(idx);
      const y = pos.getY(idx);
      const z = pos.getZ(idx);

      let u = clamp((z + 2.8) / 5.6, 0.01, 0.99);
      let v: number;

      if (isTop) {
        v = clamp(0.24 + (x / 2.2) * 0.42, 0.02, 0.46);
      } else if (isLeftSide || nx > 0.1) {
        // Looking at +X flank from outside: +Z is left on screen, -Z is right
        u = clamp(1 - (z + 2.8) / 5.6, 0.01, 0.99);
        v = clamp(0.72 - (y / 1.15) * 0.21, 0.5, 0.73);
      } else {
        // Looking at -X flank from outside: -Z is left on screen, +Z is right
        u = clamp((z + 2.8) / 5.6, 0.01, 0.99);
        v = clamp(0.97 - (y / 1.15) * 0.21, 0.75, 0.98);
      }

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function assignMcLarenCarbonUVs(g: THREE.BufferGeometry) {
  const pos = g.attributes.position;
  const norm = g.attributes.normal;
  if (!pos || !norm) return;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = Math.abs(norm.getY(i));
    const nx = Math.abs(norm.getX(i));
    if (ny > 0.6) {
      uvs[i * 2] = x * 5.0;
      uvs[i * 2 + 1] = z * 5.0;
    } else if (nx > 0.6) {
      uvs[i * 2] = z * 5.0;
      uvs[i * 2 + 1] = y * 5.0;
    } else {
      uvs[i * 2] = x * 5.0;
      uvs[i * 2 + 1] = y * 5.0;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function assignMcLarenWheelUVs(
  g: THREE.BufferGeometry,
  center: THREE.Vector3,
  radius: number
) {
  const pos = g.attributes.position;
  if (!pos) return;
  const uvs = new Float32Array(pos.count * 2);
  const scale = radius * 2.04;
  const dirZ = center.x >= 0 ? -1 : 1;
  for (let i = 0; i < pos.count; i++) {
    const dy = pos.getY(i) - center.y;
    const dz = pos.getZ(i) - center.z;
    const u = Math.min(0.99, Math.max(0.01, 0.5 + (dz * dirZ) / scale));
    const v = Math.min(0.99, Math.max(0.01, 0.5 - dy / scale));
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function getOrCreateMcLarenTextures(): McLarenTextureBundle {
  if (cachedMcLarenTextures) return cachedMcLarenTextures;

  const makeTex = (canvas: HTMLCanvasElement, repeat = false) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.anisotropy = 8;
    return t;
  };

  // 1. 2x2 Twill Woven Carbon Fiber Texture (256x256 tiled)
  const carbonCanvas = document.createElement("canvas");
  carbonCanvas.width = carbonCanvas.height = 256;
  const cCtx = carbonCanvas.getContext("2d")!;
  cCtx.fillStyle = "#161920";
  cCtx.fillRect(0, 0, 256, 256);
  const cell = 16;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const diag = ((x + y) / cell) % 2 === 0;
      cCtx.fillStyle = diag ? "#252934" : "#101318";
      cCtx.fillRect(x, y, cell - 1, cell - 1);
      cCtx.fillStyle = diag ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.22)";
      cCtx.fillRect(x, y, cell / 2, cell / 2);
    }
  }

  // 2. McLaren Google Chrome 4-Color Wheel Cover Texture (512x512)
  const rimCanvas = document.createElement("canvas");
  rimCanvas.width = rimCanvas.height = 512;
  const rCtx = rimCanvas.getContext("2d")!;
  rCtx.fillStyle = "#14171d";
  rCtx.fillRect(0, 0, 512, 512);
  const cx = 256;
  const cy = 256;
  const chromeSlices = [
    { start: -Math.PI * 0.75, end: -Math.PI * 0.25, color: "#EA4335" },
    { start: -Math.PI * 0.25, end: Math.PI * 0.25, color: "#FBBC05" },
    { start: Math.PI * 0.25, end: Math.PI * 0.75, color: "#34A853" },
    { start: Math.PI * 0.75, end: Math.PI * 1.25, color: "#4285F4" },
  ];
  // Outer carbon shroud
  rCtx.beginPath();
  rCtx.arc(cx, cy, 242, 0, Math.PI * 2);
  rCtx.fillStyle = "#1a1e26";
  rCtx.fill();
  // Chrome colored arc segments
  chromeSlices.forEach((s) => {
    rCtx.beginPath();
    rCtx.arc(cx, cy, 208, s.start + 0.04, s.end - 0.04);
    rCtx.arc(cx, cy, 126, s.end - 0.04, s.start + 0.04, true);
    rCtx.closePath();
    rCtx.fillStyle = s.color;
    rCtx.fill();
  });
  // Thin silver divider rim & inner hub + anodized center lock
  rCtx.beginPath();
  rCtx.arc(cx, cy, 224, 0, Math.PI * 2);
  rCtx.lineWidth = 6;
  rCtx.strokeStyle = "#d4d4d8";
  rCtx.stroke();
  rCtx.beginPath();
  rCtx.arc(cx, cy, 118, 0, Math.PI * 2);
  rCtx.fillStyle = "#12151b";
  rCtx.fill();
  rCtx.beginPath();
  rCtx.arc(cx, cy, 42, 0, Math.PI * 2);
  rCtx.fillStyle = "#FF8000";
  rCtx.fill();
  rCtx.beginPath();
  rCtx.arc(cx, cy, 20, 0, Math.PI * 2);
  rCtx.fillStyle = "#e4e4e7";
  rCtx.fill();

  // 3. Pirelli P-Zero Tire Sidewall & Tread Texture (512x512)
  const tireCanvas = document.createElement("canvas");
  tireCanvas.width = tireCanvas.height = 512;
  const tCtx = tireCanvas.getContext("2d")!;
  tCtx.fillStyle = "#191b1f";
  tCtx.fillRect(0, 0, 512, 512);
  // Subtle rubber sheen concentric gradient
  const radGrad = tCtx.createRadialGradient(cx, cy, 130, cx, cy, 256);
  radGrad.addColorStop(0, "#14161a");
  radGrad.addColorStop(0.55, "#1f2228");
  radGrad.addColorStop(1, "#16181c");
  tCtx.fillStyle = radGrad;
  tCtx.fillRect(0, 0, 512, 512);
  // Signature Pirelli Red Ring
  tCtx.beginPath();
  tCtx.arc(cx, cy, 198, 0.22, Math.PI - 0.22);
  tCtx.lineWidth = 13;
  tCtx.strokeStyle = "#E10600";
  tCtx.stroke();
  tCtx.beginPath();
  tCtx.arc(cx, cy, 198, Math.PI + 0.22, Math.PI * 2 - 0.22);
  tCtx.lineWidth = 13;
  tCtx.strokeStyle = "#E10600";
  tCtx.stroke();
  tCtx.fillStyle = "#f4f4f5";
  tCtx.font = '800 22px "Inter", Arial, sans-serif';
  tCtx.textAlign = "center";
  tCtx.textBaseline = "middle";
  tCtx.fillText("PIRELLI", cx, cy - 198);
  tCtx.fillText("P ZERO", cx, cy + 198);

  // 4. Body Livery Sheets (2048x1024)
  const W = 2048;
  const H = 1024;
  const drawMcLarenSheet = (mode: "primary" | "secondary" | "accent") => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;

    if (mode === "primary") {
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, "#f97316");
      grad.addColorStop(0.5, "#FF8000");
      grad.addColorStop(1, "#ff8c1a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      // Stealth black nose chevron + engine cover stripe
      ctx.fillStyle = "#181c24";
      ctx.fillRect(0, H * 0.14, W * 0.28, H * 0.2);
      ctx.fillRect(W * 0.72, 0, W * 0.08, H * 0.48);
    } else if (mode === "secondary") {
      ctx.fillStyle = "#222630";
      ctx.fillRect(0, 0, W, H);
      // Papaya upper edge highlight stripe along sidepods
      ctx.fillStyle = "#FF8000";
      ctx.fillRect(W * 0.26, H * 0.51, W * 0.45, 20);
      ctx.fillRect(W * 0.29, H * 0.76, W * 0.45, 20);
    } else {
      ctx.fillStyle = "#FF8000";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(0, H * 0.55, W, 16);
      ctx.fillRect(0, H * 0.8, W, 16);
    }

    // Top Nose & Engine Cover Branding (v in [0.02..0.46])
    // Mastercard double circles + #4 on nose (u ~ 0.85..0.93 -> x ~ 1740..1905)
    ctx.save();
    ctx.fillStyle = "#EB001B";
    ctx.beginPath();
    ctx.arc(1775, 246, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F79E1B";
    ctx.beginPath();
    ctx.arc(1802, 246, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = '900 72px "Inter", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("4", 1875, 246);

    // Top engine cover McLaren wordmark (u ~ 0.28..0.42 -> x ~ 580..860)
    ctx.fillStyle = mode === "secondary" ? "#FF8000" : "#111318";
    ctx.font = '900 44px "Inter", Arial, sans-serif';
    ctx.fillText("McLaren", 710, 246);
    ctx.restore();

    // Left Side Flank Sponsors (v in [0.50..0.73] -> y in [512..748])
    // Right Side Flank Sponsors (v in [0.75..0.98] -> y in [768..1004])
    const drawFlank = (yBase: number, mirrored: boolean) => {
      const xSidepod = mirrored ? W * 0.56 : W * 0.44;
      const xRearWing = mirrored ? W * 0.94 : W * 0.06;
      const xFrontNose = mirrored ? W * 0.14 : W * 0.86;
      const xCover = mirrored ? W * 0.68 : W * 0.32;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // OKX on Sidepod
      ctx.fillStyle = "#ffffff";
      ctx.font = '900 54px "Inter", Arial, sans-serif';
      ctx.fillText("OKX", xSidepod, yBase + 135);

      // DP WORLD & ANDROID on Engine Cover
      ctx.fillStyle = mode === "secondary" ? "#e4e4e7" : "#111318";
      ctx.font = '800 32px "Inter", Arial, sans-serif';
      ctx.fillText("DP WORLD", xCover, yBase + 85);
      ctx.fillStyle = "#34A853";
      ctx.font = '800 24px "Inter", Arial, sans-serif';
      ctx.fillText("ANDROID", xCover, yBase + 145);

      // Rear Wing Endplate OKX
      ctx.fillStyle = "#ffffff";
      ctx.font = '900 34px "Inter", Arial, sans-serif';
      ctx.fillText("OKX", xRearWing, yBase + 95);

      // Nose Side #4 + Chrome
      ctx.fillStyle = "#ffffff";
      ctx.font = '900 38px "Inter", Arial, sans-serif';
      ctx.fillText("4", xFrontNose, yBase + 125);
    };

    drawFlank(512, true);
    drawFlank(768, false);

    return makeTex(canvas, false);
  };

  cachedMcLarenTextures = {
    primary: drawMcLarenSheet("primary"),
    secondary: drawMcLarenSheet("secondary"),
    accent: drawMcLarenSheet("accent"),
    carbon: makeTex(carbonCanvas, true),
    chromeWheel: makeTex(rimCanvas, false),
    pirelliTire: makeTex(tireCanvas, false),
  };

  return cachedMcLarenTextures;
}

function toFloatGeometry(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries(src.attributes)) {
    if (name.startsWith("_")) continue;
    if (
      attr.array instanceof Float32Array &&
      !(attr as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute
    ) {
      geom.setAttribute(name, attr.clone());
    } else {
      const dst = new Float32Array(attr.count * attr.itemSize);
      for (let i = 0; i < attr.count; i++) {
        dst[i * attr.itemSize] = attr.getX(i);
        if (attr.itemSize > 1) dst[i * attr.itemSize + 1] = attr.getY(i);
        if (attr.itemSize > 2) dst[i * attr.itemSize + 2] = attr.getZ(i);
        if (attr.itemSize > 3) dst[i * attr.itemSize + 3] = attr.getW(i);
      }
      geom.setAttribute(name, new THREE.BufferAttribute(dst, attr.itemSize));
    }
  }
  if (src.index) {
    geom.setIndex(src.index.clone());
  }
  if (!geom.attributes.normal) {
    geom.computeVertexNormals();
  }
  return geom;
}

function buildGeometryFromTriangles(
  g: THREE.BufferGeometry,
  tris: number[]
): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries(g.attributes)) {
    const n = attr.itemSize;
    const src = attr.array as Float32Array;
    const dst = new Float32Array(tris.length * 3 * n);
    tris.forEach((t, k) => {
      dst.set(src.subarray(t * n, (t + 3) * n), k * 3 * n);
    });
    out.setAttribute(name, new THREE.BufferAttribute(dst, n));
  }
  out.computeBoundingBox();
  return out;
}

function splitWheelCorners(
  geometry: THREE.BufferGeometry
): Array<THREE.BufferGeometry | null> {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const pos = g.attributes.position;
  const buckets: number[][] = [[], [], [], []];
  const centroid = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let t = 0; t < pos.count; t += 3) {
    centroid.set(0, 0, 0);
    for (let k = 0; k < 3; k++) {
      centroid.add(v.fromBufferAttribute(pos, t + k));
    }
    centroid.divideScalar(3);

    const idx = (centroid.z < 0 ? 2 : 0) + (centroid.x < 0 ? 1 : 0);
    buckets[idx].push(t);
  }

  return buckets.map((tris) =>
    tris.length ? buildGeometryFromTriangles(g, tris) : null
  );
}

function rasterSlots(
  geometry: THREE.BufferGeometry,
  slots: LiverySlotDef[],
  size: number
): LiveryTexels[] {
  const frames = slots.map((s) => {
    const n = s.n;
    const b = (
      s.b ??
      new THREE.Vector3(
        0,
        Math.abs(n.y) > 0.7 ? 0 : 1,
        Math.abs(n.y) > 0.7 ? 1 : 0
      ).cross(n)
    )
      .clone()
      .normalize();
    return {
      c: new THREE.Vector3(...s.c),
      n,
      b,
      u: n.clone().cross(b),
      w: s.w / 2,
      h: s.h / 2,
      depth: s.depth ?? 0.12,
    };
  });

  const first = new Float32Array(size * size * 3);
  const seen = new Uint8Array(size * size);
  const shared = new Uint8Array(size * size);
  const hits: number[][] = frames.map(() => []);

  const P = geometry.attributes.position;
  const N = geometry.attributes.normal;
  const UV = geometry.attributes.uv;
  const I = geometry.index;
  if (!UV) {
    return frames.map(() => ({
      idx: new Int32Array(0),
      s: new Float32Array(0),
      t: new Float32Array(0),
    }));
  }

  const p = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const d = new THREE.Vector3();
  const vi = [0, 0, 0];
  const ux = [0, 0, 0];
  const uy = [0, 0, 0];
  const count = I ? I.count : P.count;

  for (let i = 0; i < count; i += 3) {
    for (let k = 0; k < 3; k++) {
      vi[k] = I ? I.getX(i + k) : i + k;
      ux[k] = UV.getX(vi[k]) * size;
      uy[k] = UV.getY(vi[k]) * size;
    }
    const det =
      (uy[1] - uy[2]) * (ux[0] - ux[2]) + (ux[2] - ux[1]) * (uy[0] - uy[2]);
    if (!det) continue;

    const minY = Math.floor(Math.min(...uy));
    const maxY = Math.ceil(Math.max(...uy));
    const minX = Math.floor(Math.min(...ux));
    const maxX = Math.ceil(Math.max(...ux));

    for (let y = minY; y < maxY; y++) {
      for (let x = minX; x < maxX; x++) {
        const a =
          ((uy[1] - uy[2]) * (x + 0.5 - ux[2]) +
            (ux[2] - ux[1]) * (y + 0.5 - uy[2])) /
          det;
        const bb =
          ((uy[2] - uy[0]) * (x + 0.5 - ux[2]) +
            (ux[0] - ux[2]) * (y + 0.5 - uy[2])) /
          det;
        const cc = 1 - a - bb;
        if (a < 0 || bb < 0 || cc < 0) continue;

        p.set(
          a * P.getX(vi[0]) + bb * P.getX(vi[1]) + cc * P.getX(vi[2]),
          a * P.getY(vi[0]) + bb * P.getY(vi[1]) + cc * P.getY(vi[2]),
          a * P.getZ(vi[0]) + bb * P.getZ(vi[1]) + cc * P.getZ(vi[2])
        );
        nrm.set(
          a * N.getX(vi[0]) + bb * N.getX(vi[1]) + cc * N.getX(vi[2]),
          a * N.getY(vi[0]) + bb * N.getY(vi[1]) + cc * N.getY(vi[2]),
          a * N.getZ(vi[0]) + bb * N.getZ(vi[1]) + cc * N.getZ(vi[2])
        );

        const t =
          (((y % size) + size) % size) * size + (((x % size) + size) % size);
        if (!seen[t]) {
          seen[t] = 1;
          p.toArray(first, t * 3);
        } else if (
          Math.hypot(
            p.x - first[t * 3],
            p.y - first[t * 3 + 1],
            p.z - first[t * 3 + 2]
          ) > 0.05
        ) {
          shared[t] = 1;
          continue;
        }
        nrm.normalize();

        frames.forEach((f, k) => {
          d.subVectors(p, f.c);
          const s = d.dot(f.b);
          const up = d.dot(f.u);
          if (
            Math.abs(s) < f.w &&
            Math.abs(up) < f.h &&
            Math.abs(d.dot(f.n)) < f.depth &&
            nrm.dot(f.n) > 0.48
          ) {
            hits[k].push(t, s, up);
          }
        });
      }
    }
  }

  return hits.map((h) => {
    const keep: number[] = [];
    for (let k = 0; k < h.length; k += 3) {
      if (!shared[h[k]]) keep.push(k);
    }
    return {
      idx: Int32Array.from(keep, (k) => h[k]),
      s: Float32Array.from(keep, (k) => h[k + 1]),
      t: Float32Array.from(keep, (k) => h[k + 2]),
    };
  });
}

function classifyBodyCentroid(c: THREE.Vector3, matName: string): CarPartId {
  if (/discs|brake|caliper/i.test(matName)) return "brakes";
  if (/wheel_hub|sidewall|tire|tyre|wheel|rim/i.test(matName)) {
    return "wheels-tires";
  }

  const ax = Math.abs(c.x);
  if (
    ax > 0.62 &&
    c.y >= 0 &&
    c.y < 0.74 &&
    ((c.z >= 1.3 && c.z <= 2.25) || (c.z <= -1.28 && c.z >= -2.25))
  ) {
    return "wheels-tires";
  }
  if (c.z < -1.78 && c.y > 0.34) return "rear-wing-drs";
  if (c.z > 2.04 && c.y < 0.42) return "front-wing";
  if (c.z > 1.15 && c.y >= 0.24 && ax < 0.36) return "nose-cone";
  if (
    ax >= 0.24 &&
    ax <= 0.7 &&
    c.y >= 0.2 &&
    c.y <= 0.56 &&
    ((c.z >= 1.25 && c.z <= 1.98) || (c.z <= -1.2 && c.z >= -1.96))
  ) {
    return "suspension";
  }
  if (ax < 0.32 && c.y > 0.68 && c.z > 0.04 && c.z < 1.05) return "halo";
  if (c.y < 0.21 && c.z > -2.18 && c.z < 1.95) return "floor-diffuser";
  if (ax >= 0.24 && c.z >= -1.3 && c.z <= 0.9 && c.y >= 0.21) return "sidepods";
  return "cockpit-monocoque";
}

function splitBodyMeshByPart(
  geometry: THREE.BufferGeometry,
  matName: string
): Map<CarPartId, THREE.BufferGeometry> {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const pos = g.attributes.position;
  const buckets = new Map<CarPartId, number[]>();
  const centroid = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let t = 0; t < pos.count; t += 3) {
    centroid.set(0, 0, 0);
    for (let k = 0; k < 3; k++) {
      centroid.add(v.fromBufferAttribute(pos, t + k));
    }
    centroid.divideScalar(3);

    const part = classifyBodyCentroid(centroid, matName);
    const list = buckets.get(part) ?? [];
    list.push(t);
    buckets.set(part, list);
  }

  const out = new Map<CarPartId, THREE.BufferGeometry>();
  for (const [part, tris] of buckets.entries()) {
    out.set(part, buildGeometryFromTriangles(g, tris));
  }
  return out;
}

function computeModelNormalizationMatrix(
  meshes: THREE.Mesh[],
  modelPath: string
): THREE.Matrix4 {
  if (modelPath === "/models/rb22.glb") {
    return new THREE.Matrix4();
  }

  const totalBox = new THREE.Box3();
  const box = new THREE.Box3();
  for (const m of meshes) {
    m.geometry.computeBoundingBox();
    if (m.geometry.boundingBox) {
      box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
      totalBox.union(box);
    }
  }

  if (totalBox.isEmpty()) {
    return new THREE.Matrix4();
  }

  const size = totalBox.getSize(new THREE.Vector3());
  let rotateY = size.x > size.z * 1.15 ? -Math.PI / 2 : 0;
  if (modelPath === "/models/sauber-audi.glb") {
    rotateY += Math.PI;
  }
  const maxHorizontal = Math.max(size.x, size.z) || 1;
  const targetLength = 5.55;
  const scale =
    maxHorizontal < 4.5 || maxHorizontal > 6.5
      ? targetLength / maxHorizontal
      : 1;

  const rotScale = new THREE.Matrix4()
    .makeRotationY(rotateY)
    .scale(new THREE.Vector3(scale, scale, scale));

  const transformedBox = new THREE.Box3();
  for (const m of meshes) {
    if (m.geometry.boundingBox) {
      box
        .copy(m.geometry.boundingBox)
        .applyMatrix4(m.matrixWorld)
        .applyMatrix4(rotScale);
      transformedBox.union(box);
    }
  }

  const center = transformedBox.getCenter(new THREE.Vector3());
  const translate = new THREE.Matrix4().makeTranslation(
    -center.x,
    -transformedBox.min.y,
    -center.z
  );

  return translate.multiply(rotScale);
}

async function parseCarTemplate(modelPath: string): Promise<RB22ParsedTemplate> {
  await MeshoptDecoder.ready;
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  const gltf = await loader.loadAsync(modelPath);
  gltf.scene.updateMatrixWorld(true);

  const rawMeshes: THREE.Mesh[] = [];
  gltf.scene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      rawMeshes.push(obj as THREE.Mesh);
    }
  });

  const isDefaultRB22 = modelPath === "/models/rb22.glb";
  const isMcLarenModel = modelPath === "/models/mclaren.glb";
  const normMatrix = computeModelNormalizationMatrix(rawMeshes, modelPath);

  const entries: RawMeshEntry[] = [];
  const wheelBoxes = CORNERS.map(() => new THREE.Box3());
  const steeringBox = new THREE.Box3();
  let paintGeo: THREE.BufferGeometry | null = null;
  let decalsGeo: THREE.BufferGeometry | null = null;

  for (const m of rawMeshes) {
    const mat = Array.isArray(m.material) ? m.material[0] : m.material;
    const matName = mat?.name ?? "";
    const meshName = m.name ?? "";
    const combinedMat = normMatrix.clone().multiply(m.matrixWorld);
    let geometry = toFloatGeometry(m.geometry).applyMatrix4(combinedMat);
    if (isMcLarenModel) {
      if (geometry.index) {
        geometry = geometry.toNonIndexed();
      }
      if (
        matName === "EXT_PAINT_PRIMARY" ||
        matName === "EXT_PAINT_SECONDARY" ||
        matName === "EXT_PAINT_ACCENT"
      ) {
        assignMcLarenBodyUVs(geometry);
      } else if (matName === "EXT_carbon" || matName === "INT_cockpit") {
        assignMcLarenCarbonUVs(geometry);
      }
    }
    geometry.computeBoundingBox();

    if (isDefaultRB22) {
      if (matName.startsWith("redbull_paint") && !paintGeo) {
        paintGeo = geometry;
      } else if (matName.startsWith("redbull_decals") && !decalsGeo) {
        decalsGeo = geometry;
      }
    }

    const isSteeringWheel = Boolean(
      (isDefaultRB22 &&
        geometry.boundingBox &&
        STEERING_BOX.containsBox(geometry.boundingBox)) ||
        STEERING_MATERIAL.test(`${matName} ${meshName}`)
    );

    if (isSteeringWheel) {
      if (geometry.boundingBox) steeringBox.union(geometry.boundingBox);
      entries.push({
        geometry,
        material: mat,
        matName,
        name: m.name || matName,
        isWheel: false,
        isSteeringWheel: true,
        partId: "cockpit-monocoque",
      });
      continue;
    }

    const isWheelMesh = isDefaultRB22
      ? WHEEL_MATERIAL.test(matName)
      : GENERIC_WHEEL_MATERIAL.test(`${matName} ${meshName}`);

    if (isWheelMesh) {
      const split = splitWheelCorners(geometry);
      const wheelPart: CarPartId = /(disc|brake|caliper)/i.test(
        `${matName} ${meshName}`
      )
        ? "brakes"
        : "wheels-tires";
      split.forEach((cornerGeo, cornerIdx) => {
        if (!cornerGeo) return;
        if (cornerGeo.boundingBox) {
          wheelBoxes[cornerIdx].union(cornerGeo.boundingBox);
        }
        entries.push({
          geometry: cornerGeo,
          material: mat,
          matName,
          name: `${CORNERS[cornerIdx]}-${matName || meshName}`,
          isWheel: true,
          wheelCornerIndex: cornerIdx,
          isSteeringWheel: false,
          partId: wheelPart,
        });
      });
      continue;
    }

    const byPart = splitBodyMeshByPart(geometry, matName);
    for (const [partId, partGeo] of byPart.entries()) {
      entries.push({
        geometry: partGeo,
        material: mat,
        matName,
        name: `${partId}-${matName}`,
        isWheel: false,
        isSteeringWheel: false,
        partId,
      });
    }
  }

  // Compute UV texel maps once for paint & decals slots
  const liveryTexels: LiveryTexels[] = LIVERY_SLOTS.map(() => ({
    idx: new Int32Array(0),
    s: new Float32Array(0),
    t: new Float32Array(0),
  }));

  if (paintGeo) {
    const paintKeys = LIVERY_SLOTS.flatMap((s, k) =>
      (s.on ?? "paint") === "paint" ? [k] : []
    );
    rasterSlots(
      paintGeo,
      paintKeys.map((k) => LIVERY_SLOTS[k]),
      PAINT_SIZE
    ).forEach((tex, j) => {
      liveryTexels[paintKeys[j]] = tex;
    });
  }
  if (decalsGeo) {
    const decalKeys = LIVERY_SLOTS.flatMap((s, k) =>
      s.on === "decals" ? [k] : []
    );
    rasterSlots(
      decalsGeo,
      decalKeys.map((k) => LIVERY_SLOTS[k]),
      PAINT_SIZE
    ).forEach((tex, j) => {
      liveryTexels[decalKeys[j]] = tex;
    });
  }

  const wheelCenters = wheelBoxes.map((b) =>
    b.isEmpty() ? new THREE.Vector3() : b.getCenter(new THREE.Vector3())
  );

  if (isMcLarenModel) {
    for (const entry of entries) {
      if (entry.isWheel && entry.wheelCornerIndex !== undefined) {
        const wc = wheelCenters[entry.wheelCornerIndex];
        if (entry.matName === "EXT_RIM") {
          assignMcLarenWheelUVs(entry.geometry, wc, 0.235);
        } else if (entry.matName === "EXT_TYRE") {
          assignMcLarenWheelUVs(entry.geometry, wc, 0.365);
        }
      }
    }
  }

  const steeringCenter = steeringBox.isEmpty()
    ? new THREE.Vector3(0, 0.58, 0.72)
    : steeringBox.getCenter(new THREE.Vector3());
  const tireCenter = wheelCenters[0].clone();

  return { entries, wheelCenters, steeringCenter, tireCenter, liveryTexels };
}

function getInkForBg(hex: string): string {
  const c = new THREE.Color(hex);
  return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b > 0.5 ? "#0b0d12" : "#f4f4f6";
}

function drawSlotCanvas(
  slot: LiverySlotDef,
  team: TeamSpec,
  layer: "paint" | "decals"
): HTMLCanvasElement {
  const PX = 760;
  const lw = Math.max(16, Math.ceil(slot.w * PX));
  const lh = Math.max(16, Math.ceil(slot.h * PX));
  const canvas = document.createElement("canvas");
  canvas.width = lw;
  canvas.height = lh;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  if (slot.role === "stripe") {
    ctx.fillStyle = team.liveryAccentHex;
    ctx.fillRect(0, lh * 0.18, lw, lh * 0.64);
    ctx.fillStyle = team.accentColor;
    ctx.fillRect(0, lh * 0.72, lw, lh * 0.16);
    return canvas;
  }

  const text =
    slot.role === "team"
      ? team.name.toUpperCase()
      : slot.role === "number"
        ? team.liveryNumber
        : slot.role === "pu"
          ? team.powerUnit.split(" ")[0].toUpperCase()
          : team.id.toUpperCase();

  const color =
    slot.role === "number" || slot.role === "accent"
      ? team.accentColor
      : layer === "paint"
        ? getInkForBg(team.liveryPaintHex)
        : "#f4f4f6";

  let px = lh * 0.78;
  ctx.font = `900 ${px}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  const measured = ctx.measureText(text).width || 1;
  px = Math.min(px, (px * lw * 0.9) / measured);
  ctx.font = `900 ${px}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, lw / 2, lh / 2);
  return canvas;
}

function getOrCreateTeamLiveryTextures(
  team: TeamSpec,
  texels: LiveryTexels[]
): { paint: THREE.CanvasTexture; decals: THREE.CanvasTexture } {
  const cached = cachedTeamTextures.get(team.id);
  if (cached) return cached;

  const paintCanvas = document.createElement("canvas");
  paintCanvas.width = paintCanvas.height = PAINT_SIZE;
  const paintCtx = paintCanvas.getContext("2d")!;
  paintCtx.fillStyle = team.liveryPaintHex;
  paintCtx.fillRect(0, 0, PAINT_SIZE, PAINT_SIZE);

  // Add subtle metallic carbon/clearcoat texture micro-sheen
  const grad = paintCtx.createLinearGradient(0, 0, PAINT_SIZE, PAINT_SIZE);
  grad.addColorStop(0, "rgba(255,255,255,0.06)");
  grad.addColorStop(0.5, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.16)");
  paintCtx.fillStyle = grad;
  paintCtx.fillRect(0, 0, PAINT_SIZE, PAINT_SIZE);

  const decalsCanvas = document.createElement("canvas");
  decalsCanvas.width = decalsCanvas.height = PAINT_SIZE;
  const decalsCtx = decalsCanvas.getContext("2d")!;

  const paintImg = paintCtx.getImageData(0, 0, PAINT_SIZE, PAINT_SIZE);
  const decalsImg = decalsCtx.getImageData(0, 0, PAINT_SIZE, PAINT_SIZE);

  LIVERY_SLOTS.forEach((slot, k) => {
    const layer = slot.on ?? "paint";
    const out = layer === "paint" ? paintImg.data : decalsImg.data;
    const slotCanvas = drawSlotCanvas(slot, team, layer);
    const lw = slotCanvas.width;
    const lh = slotCanvas.height;
    const slotCtx = slotCanvas.getContext("2d");
    if (!slotCtx) return;

    const src = slotCtx.getImageData(0, 0, lw, lh).data;
    const { idx, s, t } = texels[k];
    for (let i = 0; i < idx.length; i++) {
      const x = Math.min(lw - 1, Math.max(0, Math.floor((s[i] / slot.w + 0.5) * lw)));
      const y = Math.min(lh - 1, Math.max(0, Math.floor((0.5 - t[i] / slot.h) * lh)));
      const q = (y * lw + x) * 4;
      const a = src[q + 3] / 255;
      if (a === 0) continue;
      const o = idx[i] * 4;
      const da = out[o + 3] / 255;
      const oa = a + da * (1 - a);
      if (!oa) continue;
      for (let c = 0; c < 3; c++) {
        out[o + c] = (src[q + c] * a + out[o + c] * da * (1 - a)) / oa;
      }
      out[o + 3] = oa * 255;
    }
  });

  paintCtx.putImageData(paintImg, 0, 0);
  decalsCtx.putImageData(decalsImg, 0, 0);

  const paint = new THREE.CanvasTexture(paintCanvas);
  Object.assign(paint, {
    colorSpace: THREE.SRGBColorSpace,
    flipY: false,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    anisotropy: 8,
  });

  const decals = new THREE.CanvasTexture(decalsCanvas);
  Object.assign(decals, {
    colorSpace: THREE.SRGBColorSpace,
    flipY: false,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    anisotropy: 8,
  });

  const pair = { paint, decals };
  cachedTeamTextures.set(team.id, pair);
  return pair;
}

export function loadCarTemplate(modelPath: string): Promise<RB22ParsedTemplate> {
  let cached = cachedTemplates.get(modelPath);
  if (!cached) {
    cached = parseCarTemplate(modelPath);
    cachedTemplates.set(modelPath, cached);
  }
  return cached;
}

export function loadRB22Template(): Promise<RB22ParsedTemplate> {
  return loadCarTemplate("/models/rb22.glb");
}

export interface RB22CarInstance {
  group: THREE.Group;
  partGroups: Map<CarPartId, THREE.Group>;
  wheelPivots: THREE.Group[];
  modelPath: string;
}

export async function createCarInstanceForTeam(
  teamId: string
): Promise<RB22CarInstance> {
  const modelPath = getTeamModelPath(teamId);
  const tpl = await loadCarTemplate(modelPath);
  const isNativeTeamModel = modelPath !== "/models/rb22.glb";

  const group = new THREE.Group();
  group.name = `${teamId}-car-instance`;
  group.userData.liveryTexels = tpl.liveryTexels;
  group.userData.isNativeTeamModel = isNativeTeamModel;

  const partGroups = new Map<CarPartId, THREE.Group>();
  const getOrCreatePartGroup = (partId: CarPartId): THREE.Group => {
    let pg = partGroups.get(partId);
    if (!pg) {
      pg = new THREE.Group();
      pg.name = `part-${partId}`;
      pg.userData.partId = partId;
      partGroups.set(partId, pg);
      group.add(pg);
    }
    return pg;
  };

  const wheelPivots = CORNERS.map((name, i) => {
    const pivot = new THREE.Group();
    pivot.name = `${name}-pivot`;
    pivot.position.copy(tpl.wheelCenters[i]);
    pivot.userData.partId = "wheels-tires";
    group.add(pivot);
    return pivot;
  });

  for (const entry of tpl.entries) {
    const mat = entry.material.clone() as THREE.MeshPhysicalMaterial;
    if ("clearcoatRoughness" in mat) {
      mat.clearcoatRoughness = 0.18;
    }
    mat.userData.origMap = mat.map;
    mat.userData.origColor = mat.color
      ? mat.color.clone()
      : new THREE.Color("#ffffff");
    mat.userData.origTransparent = Boolean(mat.transparent);
    mat.userData.origOpacity = mat.opacity ?? 1;
    mat.userData.origDepthWrite = mat.depthWrite ?? true;
    mat.userData.matName = entry.matName;

    const mesh = new THREE.Mesh(entry.geometry, mat);
    mesh.name = entry.name;
    mesh.userData.partId = entry.partId;
    mesh.userData.matName = entry.matName;

    if (entry.isWheel && entry.wheelCornerIndex !== undefined) {
      mesh.position.sub(tpl.wheelCenters[entry.wheelCornerIndex]);
      wheelPivots[entry.wheelCornerIndex].add(mesh);
    } else {
      getOrCreatePartGroup(entry.partId).add(mesh);
    }
  }

  return { group, partGroups, wheelPivots, modelPath };
}

export async function createRB22CarInstance(): Promise<RB22CarInstance> {
  return createCarInstanceForTeam("red-bull");
}

/**
 * Applies full UV-mapped team livery textures onto RB22 fallback models; preserves
 * native embedded materials & textures untouched when a team's dedicated .glb is loaded.
 */
export function applyTeamLiveryToRB22(carRoot: THREE.Object3D, team: TeamSpec) {
  if (carRoot.userData.isNativeTeamModel) {
    if (team.id === "mclaren") {
      const mcl = getOrCreateMcLarenTextures();
      carRoot.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mat = (obj as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
        const matName = (mat?.userData?.matName as string) || mat?.name || "";
        if (matName === "EXT_PAINT_PRIMARY") {
          mat.map = mcl.primary;
          mat.color.set("#ffffff");
          mat.metalness = 0.28;
          mat.roughness = 0.22;
          if ("clearcoat" in mat) mat.clearcoat = 0.88;
          mat.needsUpdate = true;
        } else if (matName === "EXT_PAINT_SECONDARY") {
          mat.map = mcl.secondary;
          mat.color.set("#ffffff");
          mat.metalness = 0.24;
          mat.roughness = 0.3;
          if ("clearcoat" in mat) mat.clearcoat = 0.58;
          mat.needsUpdate = true;
        } else if (matName === "EXT_PAINT_ACCENT") {
          mat.map = mcl.accent;
          mat.color.set("#ffffff");
          mat.metalness = 0.28;
          mat.roughness = 0.24;
          mat.needsUpdate = true;
        } else if (matName === "EXT_carbon" || matName === "INT_cockpit") {
          mat.map = mcl.carbon;
          mat.color.set("#ffffff");
          mat.metalness = 0.26;
          mat.roughness = 0.36;
          mat.needsUpdate = true;
        } else if (matName === "EXT_RIM") {
          mat.map = mcl.chromeWheel;
          mat.color.set("#ffffff");
          mat.metalness = 0.42;
          mat.roughness = 0.22;
          mat.needsUpdate = true;
        } else if (matName === "EXT_TYRE") {
          mat.map = mcl.pirelliTire;
          mat.color.set("#ffffff");
          mat.metalness = 0.04;
          mat.roughness = 0.78;
          mat.needsUpdate = true;
        }
      });
    }
    return;
  }
  const isRedBull = team.id === "red-bull";
  const texels = carRoot.userData.liveryTexels as LiveryTexels[] | undefined;
  const customMaps =
    !isRedBull && texels ? getOrCreateTeamLiveryTextures(team, texels) : null;

  carRoot.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const mat = mesh.material as THREE.MeshPhysicalMaterial;
    const matName = (mat?.userData?.matName as string) || mat?.name || "";

    if (matName.includes("redbull_number")) {
      mesh.visible = isRedBull;
      return;
    }

    if (matName.includes("redbull_decals")) {
      mesh.visible = true;
      mat.map = isRedBull
        ? ((mat.userData.origMap as THREE.Texture) ?? null)
        : (customMaps?.decals ?? null);
      mat.transparent = true;
      mat.depthWrite = false;
      mat.needsUpdate = true;
      return;
    }

    if (matName.includes("redbull_paint")) {
      if (isRedBull) {
        mat.map = (mat.userData.origMap as THREE.Texture) ?? null;
        mat.color.copy(
          (mat.userData.origColor as THREE.Color) ?? new THREE.Color("#ffffff")
        );
        mat.metalness = 0.25;
        mat.roughness = 0.35;
      } else {
        mat.map = customMaps?.paint ?? null;
        mat.color.set("#ffffff");
        mat.metalness = 0.38;
        mat.roughness = 0.24;
        if ("clearcoat" in mat) mat.clearcoat = 0.78;
      }
      mat.needsUpdate = true;
    } else if (matName.includes("redbull_color")) {
      if (isRedBull) {
        mat.color.copy(
          (mat.userData.origColor as THREE.Color) ?? new THREE.Color("#E10600")
        );
      } else {
        mat.color.set(team.liveryAccentHex);
      }
      mat.needsUpdate = true;
    }
  });
}

const PART_LIFT_VECTORS: Partial<Record<CarPartId, [number, number, number]>> = {
  "front-wing": [0, 0.16, 0.34],
  "nose-cone": [0, 0.24, 0.26],
  halo: [0, 0.34, 0.04],
  "cockpit-monocoque": [0, 0.14, 0],
  sidepods: [0, 0.24, 0],
  "floor-diffuser": [0, -0.14, 0],
  "rear-wing-drs": [0, 0.28, -0.26],
  brakes: [0, 0.14, 0],
  suspension: [0, 0.2, 0],
};

export function updateRB22AnatomyVisuals(
  carRoot: THREE.Object3D,
  activePart: CarPartId | null,
  accentHex: string,
  xrayShell: boolean,
  lerpAlpha: number
) {
  const accent = new THREE.Color(accentHex);

  carRoot.traverse((obj) => {
    if (obj.name.startsWith("part-")) {
      const partId = obj.userData.partId as CarPartId;
      const offset =
        activePart && partId === activePart
          ? PART_LIFT_VECTORS[partId] ?? [0, 0, 0]
          : [0, 0, 0];
      obj.position.x = THREE.MathUtils.lerp(obj.position.x, offset[0], lerpAlpha);
      obj.position.y = THREE.MathUtils.lerp(obj.position.y, offset[1], lerpAlpha);
      obj.position.z = THREE.MathUtils.lerp(obj.position.z, offset[2], lerpAlpha);
    }

    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (!mat) return;

    const meshPart = mesh.userData.partId as CarPartId | undefined;
    const isWheelOrBrake =
      meshPart === "wheels-tires" || meshPart === "brakes";

    const isRedBullDecal =
      mat.userData.matName &&
      String(mat.userData.matName).includes("redbull_decals") &&
      !carRoot.userData.isNativeTeamModel;

    if (!activePart) {
      mat.transparent = isRedBullDecal
        ? true
        : Boolean(mat.userData.origTransparent);
      mat.opacity = (mat.userData.origOpacity as number) ?? 1;
      mat.depthWrite = isRedBullDecal
        ? false
        : ((mat.userData.origDepthWrite as boolean) ?? true);
      mat.emissive?.setHex(0x000000);
      mat.emissiveIntensity = 0;
      return;
    }

    const isSelected = meshPart === activePart;

    if (xrayShell) {
      mat.transparent = true;
      mat.opacity = isWheelOrBrake ? 0.24 : 0.16;
      mat.depthWrite = false;
      mat.emissive?.setHex(0x000000);
      mat.emissiveIntensity = 0;
    } else if (isSelected) {
      const keepTransparent =
        isRedBullDecal || Boolean(mat.userData.origTransparent);
      mat.transparent = keepTransparent;
      mat.opacity = (mat.userData.origOpacity as number) ?? 1;
      mat.depthWrite = isRedBullDecal
        ? false
        : ((mat.userData.origDepthWrite as boolean) ?? true);
      if (keepTransparent && meshPart !== "brakes") {
        mat.emissive?.setHex(0x000000);
        mat.emissiveIntensity = 0;
      } else {
        mat.emissive?.copy(
          meshPart === "brakes" ? new THREE.Color("#FF4500") : accent
        );
        mat.emissiveIntensity = meshPart === "brakes" ? 0.9 : 0.22;
      }
    } else {
      mat.transparent = true;
      mat.opacity = isWheelOrBrake ? 0.34 : 0.2;
      mat.depthWrite = false;
      mat.emissive?.setHex(0x000000);
      mat.emissiveIntensity = 0;
    }
  });
}

export function spinRB22Wheels(carRoot: THREE.Object3D, delta: number) {
  for (const child of carRoot.children) {
    if (child.name.endsWith("-pivot")) {
      child.rotation.x += delta * 2.4;
    }
  }
}

export async function createRB22SteeringWheelInstance(): Promise<THREE.Group> {
  const tpl = await loadRB22Template();
  const group = new THREE.Group();
  group.name = "rb22-steering-wheel-instance";

  for (const entry of tpl.entries) {
    if (!entry.isSteeringWheel) continue;
    const mat = entry.material.clone() as THREE.MeshStandardMaterial;
    const mesh = new THREE.Mesh(entry.geometry, mat);
    mesh.name = entry.name;
    mesh.userData.matName = entry.matName;
    mesh.position.sub(tpl.steeringCenter);
    group.add(mesh);
  }

  group.rotation.y = Math.PI;
  return group;
}

export function applySteeringWheelFocusTransparency(
  wheelRoot: THREE.Object3D,
  dimBody: boolean
) {
  wheelRoot.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
    const matName = ((obj as THREE.Mesh).userData.matName as string) || "";
    if (!mat) return;
    const isDisplay = matName.includes("LCD") || matName.includes("clearled");
    if (dimBody && !isDisplay) {
      mat.transparent = true;
      mat.opacity = 0.55;
      mat.depthWrite = true;
    } else {
      mat.transparent = false;
      mat.opacity = 1;
      mat.depthWrite = true;
    }
  });
}

export async function createRB22TireInstance(): Promise<THREE.Group> {
  const tpl = await loadRB22Template();
  const group = new THREE.Group();
  group.name = "rb22-tire-instance";

  for (const entry of tpl.entries) {
    if (!entry.isWheel || entry.wheelCornerIndex !== 0) continue;
    const mat = entry.material.clone() as THREE.MeshStandardMaterial;
    mat.userData.matName = entry.matName;
    const mesh = new THREE.Mesh(entry.geometry, mat);
    mesh.name = entry.name;
    mesh.position.sub(tpl.tireCenter);
    group.add(mesh);
  }

  return group;
}

export function applyRB22TireWear(tireRoot: THREE.Object3D, wearPercent: number) {
  const wearRatio = Math.min(1, Math.max(0, wearPercent / 100));
  tireRoot.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
    if (mat && mat.name.includes("sidewall")) {
      mat.roughness = 0.58 + wearRatio * 0.38;
      mat.needsUpdate = true;
    }
  });
}
