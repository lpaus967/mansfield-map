// Ported from the Driftwise paddle app (DriftwisePortal apps/paddle/src/explore/weather/tiles.ts).
/**
 * Reading the HRRR wind tiles' pixels in the browser (#4692): the payload is in the RGB bytes, so a tile is decoded
 * straight — no premultiplied alpha, no colour-space conversion — or a pixel's value moves. `uv_v1` carries alpha 0 or
 * 255 only, so an unpremultiplying canvas read loses nothing where alpha is 255, and a pixel with alpha 0 is "no data"
 * either way. (A browser that adds noise to canvas reads for privacy moves a byte by one at most: under 0.4 m/s.)
 */

export interface RgbaTile {
  width: number;
  height: number;
  rgba: Uint8ClampedArray;
}

/** A tile that answered: its pixels, or null for "no data here" (a 404/403, the CDN's answer for an empty tile). */
export type TileAnswer = RgbaTile | null;

/** About 48 MB: a decoded 512 px tile is 1 MB. */
const MAX_CACHED = 48;
const cache = new Map<string, Promise<TileAnswer>>();

function remember(url: string, read: Promise<TileAnswer>) {
  cache.set(url, read);
  while (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value as string);
  read.catch(() => {
    // A failed request is a gap to fill on the next settle, never kept.
    if (cache.get(url) === read) cache.delete(url);
  });
}

async function decode(blob: Blob): Promise<RgbaTile> {
  const bitmap = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  try {
    const { width, height } = bitmap;
    const canvas: OffscreenCanvas | HTMLCanvasElement = typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(width, height)
      : Object.assign(document.createElement('canvas'), { width, height });
    const ctx = canvas.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }) as
      | OffscreenCanvasRenderingContext2D
      | CanvasRenderingContext2D
      | null;
    if (!ctx) throw new Error('no 2D canvas');
    ctx.drawImage(bitmap, 0, 0);
    return { width, height, rgba: ctx.getImageData(0, 0, width, height).data };
  } finally {
    bitmap.close();
  }
}

/** One PNG tile's straight RGBA, cached by URL; null for a 404/403. Any other failure rejects. */
export function fetchPngTile(url: string): Promise<TileAnswer> {
  const hit = cache.get(url);
  if (hit) {
    // Most recently used last.
    cache.delete(url);
    cache.set(url, hit);
    return hit;
  }
  const read = fetch(url).then(async (res) => {
    if (res.status === 404 || res.status === 403) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return decode(await res.blob());
  });
  remember(url, read);
  return read;
}

// ---- Web Mercator: x, y in 0–1 across the world, y = 0 at the north ----

export const mercX = (lng: number) => (lng + 180) / 360;
export function mercY(lat: number) {
  const s = Math.sin((Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180);
  return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
}
export const lngOf = (mx: number) => mx * 360 - 180;
export const latOf = (my: number) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * my))) * 180) / Math.PI;

/** The data zoom for a map zoom: a `tileSize`-px tile at z + k covers the ground a Mapbox 512 px tile does at z. */
export function dataZoomFor(mapZoom: number, tileSize: number, maxZoom: number, minZoom = 0): number {
  const k = Math.log2(512 / tileSize);
  return Math.max(minZoom, Math.min(maxZoom, Math.floor(mapZoom + k)));
}

/** The tiles (inclusive) a Mercator box touches at zoom z. */
export function tileRange(box: MercBox, z: number): { x0: number; y0: number; x1: number; y1: number } {
  const n = 2 ** z;
  const t = (m: number) => Math.min(n - 1, Math.max(0, Math.floor(m * n)));
  return { x0: t(box.x0), y0: t(box.y0), x1: t(box.x1), y1: t(box.y1) };
}

export interface MercBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const tileKey = (x: number, y: number) => `${x}/${y}`;

/** Load every tile of `box` at `z` from `urlOf`, keyed by {@link tileKey}; a tile that failed is absent (a gap). */
export async function loadTiles(box: MercBox, z: number, urlOf: (x: number, y: number) => string, maxTiles = 48): Promise<Map<string, TileAnswer>> {
  const r = tileRange(box, z);
  const jobs: Promise<void>[] = [];
  const out = new Map<string, TileAnswer>();
  if ((r.x1 - r.x0 + 1) * (r.y1 - r.y0 + 1) > maxTiles) return out;
  for (let y = r.y0; y <= r.y1; y++) {
    for (let x = r.x0; x <= r.x1; x++) {
      jobs.push(fetchPngTile(urlOf(x, y)).then((t) => { out.set(tileKey(x, y), t); }, () => undefined));
    }
  }
  await Promise.all(jobs);
  return out;
}

/**
 * Bilinear reads of one frame's 512 px tiles at one zoom, in Mercator (the phone's `WindPointSampler`): each read
 * leaves its answer in `out` rather than allocating. A pixel with alpha 0 is no data; a tile not loaded is a gap.
 */
export class TileSampler {
  private readonly world: number;

  constructor(readonly tiles: Map<string, TileAnswer>, readonly z: number, readonly tileSize = 512) {
    this.world = tileSize * 2 ** z;
  }

  /** The RGBA bytes of the pixel at world pixel (gx, gy) into `px`, or false (no data / gap / outside). */
  pixel(gx: number, gy: number, px: number[]): boolean {
    if (gx < 0 || gy < 0 || gx >= this.world || gy >= this.world) return false;
    const ts = this.tileSize;
    const tx = Math.floor(gx / ts);
    const ty = Math.floor(gy / ts);
    const t = this.tiles.get(tileKey(tx, ty));
    if (!t) return false;
    const o = ((gy - ty * ts) * t.width + (gx - tx * ts)) * 4;
    if (t.rgba[o + 3] < 128) return false;
    px[0] = t.rgba[o];
    px[1] = t.rgba[o + 1];
    px[2] = t.rgba[o + 2];
    return true;
  }

  private readonly p00 = [0, 0, 0];
  private readonly p10 = [0, 0, 0];
  private readonly p01 = [0, 0, 0];
  private readonly p11 = [0, 0, 0];

  /** The bilinear blend of channels R and G at Mercator (mx, my) into out[0], out[1] (bytes, 0–255); false off data. */
  sampleRG(mx: number, my: number, out: number[]): boolean {
    const fx = mx * this.world - 0.5;
    const fy = my * this.world - 0.5;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const ax = fx - x0;
    const ay = fy - y0;
    if (!this.pixel(x0, y0, this.p00) || !this.pixel(x0 + 1, y0, this.p10)
      || !this.pixel(x0, y0 + 1, this.p01) || !this.pixel(x0 + 1, y0 + 1, this.p11)) {
      // At a data edge, the nearest pixel alone.
      const nx = Math.round(fx);
      const ny = Math.round(fy);
      if (!this.pixel(nx, ny, this.p00)) return false;
      out[0] = this.p00[0];
      out[1] = this.p00[1];
      return true;
    }
    for (let c = 0; c < 2; c++) {
      out[c] = (this.p00[c] * (1 - ax) + this.p10[c] * ax) * (1 - ay) + (this.p01[c] * (1 - ax) + this.p11[c] * ax) * ay;
    }
    return true;
  }
}

/** Wind (u east, v north, m/s) at a point from a `uv_v1` frame: R = U, G = V, each min + byte·(max − min)/255. */
export class WindSampler {
  private readonly rg = [0, 0];
  u = 0;
  v = 0;

  constructor(readonly tiles: TileSampler, readonly min: number, readonly max: number) {}

  at(mx: number, my: number): boolean {
    if (!this.tiles.sampleRG(mx, my, this.rg)) return false;
    const k = (this.max - this.min) / 255;
    this.u = this.min + this.rg[0] * k;
    this.v = this.min + this.rg[1] * k;
    return true;
  }
}
