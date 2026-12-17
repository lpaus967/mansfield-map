import { calculateDistance, calculateElevationData } from "./mapUtils";
import { DEM_TILESET, type ElevationPoint } from "../types/map";

/**
 * Line profiles sampled straight from the lidar Terrain-RGB tiles
 * (VCGI 0.35 m lidar at z15 = ~1.7 m pixels), every few metres along the line.
 */
const Z = 15;
const TILE = 512;
const STEP_KM = 0.008; // sample every ~8 m

type Pixels = { data: Uint8ClampedArray };
const tileCache = new Map<string, Promise<Pixels>>();

const loadTile = (x: number, y: number, token: string): Promise<Pixels> => {
  const key = `${x}/${y}`;
  let p = tileCache.get(key);
  if (!p) {
    p = (async () => {
      const res = await fetch(
        `https://api.mapbox.com/v4/${DEM_TILESET}/${Z}/${x}/${y}@2x.pngraw?access_token=${token}`
      );
      if (!res.ok) throw new Error(`DEM tile ${key}: HTTP ${res.status}`);
      // no colour management or premultiplication: the RGB values *are* the elevation
      const bmp = await createImageBitmap(await res.blob(), {
        colorSpaceConversion: "none",
        premultiplyAlpha: "none",
      });
      const canvas = document.createElement("canvas");
      canvas.width = bmp.width;
      canvas.height = bmp.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(bmp, 0, 0);
      return ctx.getImageData(0, 0, bmp.width, bmp.height);
    })();
    p.catch(() => tileCache.delete(key));
    tileCache.set(key, p);
  }
  return p;
};

const decode = (d: Uint8ClampedArray, i: number) =>
  -10000 + (d[i] * 65536 + d[i + 1] * 256 + d[i + 2]) * 0.1;

const elevationAt = async ([lng, lat]: [number, number], token: string) => {
  const n = 2 ** Z;
  const fx = ((lng + 180) / 360) * n;
  const latR = (lat * Math.PI) / 180;
  const fy = ((1 - Math.asinh(Math.tan(latR)) / Math.PI) / 2) * n;
  const tx = Math.floor(fx);
  const ty = Math.floor(fy);
  const { data } = await loadTile(tx, ty, token);
  // bilinear sample (clamped to this tile; neighbours differ by < 1 px)
  const px = Math.min(TILE - 1.001, Math.max(0, (fx - tx) * TILE - 0.5));
  const py = Math.min(TILE - 1.001, Math.max(0, (fy - ty) * TILE - 0.5));
  const x0 = Math.floor(px);
  const y0 = Math.floor(py);
  const ax = px - x0;
  const ay = py - y0;
  const at = (x: number, y: number) => decode(data, (y * TILE + x) * 4);
  return (
    at(x0, y0) * (1 - ax) * (1 - ay) +
    at(x0 + 1, y0) * ax * (1 - ay) +
    at(x0, y0 + 1) * (1 - ax) * ay +
    at(x0 + 1, y0 + 1) * ax * ay
  );
};

const densify = (coords: Array<[number, number]>) => {
  const out: Array<{ c: [number, number]; d: number }> = [];
  let total = 0;
  coords.forEach((c, i) => {
    if (i === 0) {
      out.push({ c, d: 0 });
      return;
    }
    const prev = coords[i - 1];
    const seg = calculateDistance(prev, c);
    const steps = Math.max(1, Math.ceil(seg / STEP_KM));
    for (let s = 1; s <= steps; s++) {
      const f = s / steps;
      out.push({
        c: [prev[0] + (c[0] - prev[0]) * f, prev[1] + (c[1] - prev[1]) * f],
        d: total + seg * f,
      });
    }
    total += seg;
  });
  return out;
};

export const sampleProfile = async (
  coords: Array<[number, number]>,
  token: string
): Promise<ElevationPoint[]> => {
  try {
    const pts = densify(coords);
    const elev = await Promise.all(pts.map((p) => elevationAt(p.c, token)));
    return pts.map((p, i) => ({ coordinates: p.c, distance: p.d, elevation: elev[i] }));
  } catch (err) {
    // outside the lidar tiles or offline: fall back to the coarse contour lookup
    console.warn("Lidar profile failed, using contour fallback", err);
    return calculateElevationData(coords, token);
  }
};

export interface ProfileStats {
  lengthKm: number;
  topM: number;
  bottomM: number;
  verticalM: number;
  avgPitch: number;
  maxPitch: number;
  /** pitch (deg) at each sample, measured over a ~30 m window */
  pitch: number[];
}

/** Slope angle per sample over a ±15 m window, so 1-2 m lidar bumps don't read as cliffs. */
export const profileStats = (pts: ElevationPoint[]): ProfileStats => {
  const n = pts.length;
  const pitch = new Array<number>(n).fill(0);
  let j0 = 0;
  let j1 = 0;
  for (let i = 0; i < n; i++) {
    const d = pts[i].distance;
    while (j0 < i && d - pts[j0].distance > 0.015) j0++;
    while (j1 < n - 1 && pts[j1 + 1].distance - d <= 0.015) j1++;
    const run = (pts[j1].distance - pts[j0].distance) * 1000;
    if (run > 1) {
      pitch[i] = (Math.atan(Math.abs(pts[j1].elevation - pts[j0].elevation) / run) * 180) / Math.PI;
    }
  }
  const el = pts.map((p) => p.elevation);
  const top = Math.max(...el);
  const bottom = Math.min(...el);
  const lengthKm = pts[n - 1]?.distance ?? 0;
  // average pitch weighted by distance
  let wsum = 0;
  let psum = 0;
  for (let i = 1; i < n; i++) {
    const w = pts[i].distance - pts[i - 1].distance;
    wsum += w;
    psum += w * pitch[i];
  }
  return {
    lengthKm,
    topM: top,
    bottomM: bottom,
    verticalM: top - bottom,
    avgPitch: wsum ? psum / wsum : 0,
    maxPitch: Math.max(...pitch),
    pitch,
  };
};

/** Pitch classes, roughly how backcountry skiers talk about slope angle. */
export const PITCH_CLASSES = [
  { max: 20, color: "#7DD3A8", label: "< 20°" },
  { max: 30, color: "#FACC15", label: "20–30°" },
  { max: 40, color: "#FB923C", label: "30–40°" },
  { max: 90, color: "#EF4444", label: "40°+" },
] as const;

export const pitchColor = (deg: number) =>
  (PITCH_CLASSES.find((c) => deg < c.max) ?? PITCH_CLASSES[PITCH_CLASSES.length - 1]).color;

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

/** Which way the line falls, from its highest to its lowest point: what skiers call its aspect. */
export const aspectOf = (pts: ElevationPoint[]) => {
  if (pts.length < 2) return "";
  let hi = pts[0];
  let lo = pts[0];
  for (const p of pts) {
    if (p.elevation > hi.elevation) hi = p;
    if (p.elevation < lo.elevation) lo = p;
  }
  const [x1, y1] = hi.coordinates;
  const [x2, y2] = lo.coordinates;
  const dx = (x2 - x1) * Math.cos((y1 * Math.PI) / 180);
  const bearing = ((Math.atan2(dx, y2 - y1) * 180) / Math.PI + 360) % 360;
  return COMPASS[Math.round(bearing / 45) % 8];
};

/** Stretches of the line at or above `min` degrees, as [startKm, endKm]. */
export const steepRuns = (pts: ElevationPoint[], pitch: number[], min: number) => {
  const runs: Array<[number, number]> = [];
  let start: number | null = null;
  pts.forEach((p, i) => {
    if (pitch[i] >= min && start === null) start = p.distance;
    if ((pitch[i] < min || i === pts.length - 1) && start !== null) {
      runs.push([start, p.distance]);
      start = null;
    }
  });
  return runs;
};
