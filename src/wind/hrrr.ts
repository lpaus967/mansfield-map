// Ported from the Driftwise paddle app (DriftwisePortal apps/paddle/src/explore/weather/hrrr.ts),
// trimmed to the one product this map draws: HRRR 10 m wind.
/**
 * DriftwiseServices publishes NOAA HRRR forecast wind every hour as 512 px PNG tiles on a public CloudFront
 * (CORS `*`, no Authorization header). The latest run is pointed to by `wind10m/manifest.json`; each of its 19
 * hourly frames is a tile pyramid (z0–5) where R = u (east) and G = v (north), byte → m/s by the manifest's range.
 */

export const HRRR_TILES_BASE = (
  (import.meta.env.VITE_HRRR_TILES_BASE as string | undefined) || "https://d3vt1s7msa3jt9.cloudfront.net"
).replace(/\/+$/, "");

const PRODUCT = "wind10m";
const FRAME_COUNT = 19;

export interface WindFrame {
  fh: number;
  validTime: number;
}

export interface WindManifest {
  runTime: number;
  generatedAt: number;
  baseUrl: string;
  urlTemplate: string;
  tileSize: number;
  minZoom: number;
  maxZoom: number;
  frames: WindFrame[];
  min: number;
  max: number;
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const time = (v: unknown): number | null => {
  if (typeof v !== "string") return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : null;
};

/** The manifest as something this build can draw, or an Error saying why not (never drawn as a calm map). */
export function parseManifest(json: unknown): WindManifest {
  if (!json || typeof json !== "object") throw new Error("not an object");
  const m = json as Record<string, unknown>;
  if (m.schema_version !== 1) throw new Error(`schema_version ${String(m.schema_version)}`);
  const tiles = (m.tiles ?? {}) as Record<string, unknown>;
  const enc = (m.encoding ?? {}) as Record<string, unknown>;
  const runTime = time(m.run_time);
  const generatedAt = time(m.generated_at);
  const baseUrl = typeof m.base_url === "string" ? m.base_url : null;
  const urlTemplate = typeof tiles.url_template === "string" ? tiles.url_template : null;
  const maxZoom = num(tiles.max_zoom);
  if (runTime == null || generatedAt == null || !baseUrl || !urlTemplate || maxZoom == null) throw new Error("unreadable");
  const frames = Array.isArray(m.frames)
    ? m.frames.flatMap((f) => {
        const fr = (f ?? {}) as Record<string, unknown>;
        const fh = num(fr.fh);
        const valid = time(fr.valid_time);
        return fh == null || valid == null ? [] : [{ fh, validTime: valid }];
      })
    : [];
  if (frames.length !== FRAME_COUNT) throw new Error(`${frames.length} frames`);
  if (enc.scheme !== "uv_v1") throw new Error(`encoding ${String(enc.scheme)}`);
  if (num(tiles.tile_size) !== 512) throw new Error(`tile_size ${String(tiles.tile_size)}`);
  const min = num(enc.min) ?? -50;
  const max = num(enc.max) ?? 50;
  if (!(max > min)) throw new Error("encoding range");
  return {
    runTime,
    generatedAt,
    baseUrl: baseUrl.replace(/\/+$/, ""),
    urlTemplate,
    tileSize: 512,
    minZoom: num(tiles.min_zoom) ?? 0,
    maxZoom,
    frames: [...frames].sort((a, b) => a.fh - b.fh),
    min,
    max,
  };
}

export function tileUrl(m: WindManifest, fh: number, z: number, x: number, y: number): string {
  const path = m.urlTemplate
    .replaceAll("{fh}", String(fh).padStart(2, "0"))
    .replace(/^\/+/, "")
    .replaceAll("{z}", String(z))
    .replaceAll("{x}", String(x))
    .replaceAll("{y}", String(y));
  return `${m.baseUrl}/${path}`;
}

/** The frame valid at the current UTC hour, or null when the run has none for it. */
export function currentFrame(m: WindManifest, now: number): WindFrame | null {
  const hour = Math.floor(now / 3_600_000) * 3_600_000;
  return m.frames.find((f) => Math.abs(f.validTime - hour) < 3_600_000) ?? null;
}

/** A run published over 75 min ago, or whose cycle is over 3½ h old, is stale. */
export const isStale = (m: WindManifest, now: number) => now - m.generatedAt > 75 * 60_000 || now - m.runTime > 210 * 60_000;

/** "updated 12 min ago", never in the future. */
export function updatedAgo(generatedAt: number, now: number): string {
  const minutes = Math.max(0, Math.floor((now - generatedAt) / 60_000));
  if (minutes < 1) return "updated just now";
  if (minutes < 60) return `updated ${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? `updated ${hours} h ago` : `updated ${Math.floor(hours / 24)} d ago`;
}

let cached: { at: number; read: Promise<WindManifest> } | null = null;

/** The latest run, read at most once a minute (the pointer is `max-age=60`). */
export function fetchManifest(now = Date.now()): Promise<WindManifest> {
  if (cached && now - cached.at < 60_000) return cached.read;
  const read = fetch(`${HRRR_TILES_BASE}/${PRODUCT}/manifest.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(parseManifest);
  const entry = { at: now, read };
  cached = entry;
  read.catch(() => {
    if (cached === entry) cached = null;
  });
  return read;
}
