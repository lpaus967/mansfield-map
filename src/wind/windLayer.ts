import type mapboxgl from "mapbox-gl";
import { currentFrame, fetchManifest, isStale, tileUrl } from "./hrrr";
import { dataZoomFor, loadTiles, mercX, mercY, TileSampler, tileRange, WindSampler } from "./tiles";
import { WindParticles } from "./windParticles";

/** Where the summit readout samples the forecast: the Chin, Mansfield's high point. */
export const SUMMIT: [number, number] = [-72.8143, 44.5437];

export type WindState = "off" | "loading" | "shown" | "unavailable";

export interface WindStatus {
  state: WindState;
  /** forecast wind at the summit, when shown */
  summit?: { fromDeg: number; speedMs: number };
  generatedAt?: number;
  /** when the layer last checked the forecast (for "updated 12 min ago") */
  checkedAt?: number;
  stale?: boolean;
}

const REFRESH_MS = 10 * 60_000;

/**
 * The HRRR wind particles on this map (after the paddle app's MapWeather wind half): loads the current hour's tiles
 * under the view after every settle and every ten minutes, hands them to {@link WindParticles}, and reports a status
 * with the forecast wind at the summit.
 */
export class WindLayer {
  private particles: WindParticles | null = null;
  private gen = 0;
  private key = "";
  private timer = 0;
  private dark = false;
  private last: WindStatus = { state: "off" };
  private readonly onSettle = () => void this.load();

  constructor(
    private readonly map: mapboxgl.Map,
    private readonly report: (s: WindStatus) => void
  ) {}

  get on() {
    return this.particles != null;
  }

  setOn(on: boolean) {
    if (on === this.on) return;
    if (on) {
      // The particles' math is flat Web Mercator.
      if (this.map.getProjection()?.name !== "mercator") this.map.setProjection("mercator");
      this.particles = new WindParticles(this.map);
      this.particles.setDark(this.dark);
      this.map.on("moveend", this.onSettle);
      this.timer = window.setInterval(this.onSettle, REFRESH_MS);
      this.report({ state: "loading" });
      void this.load();
    } else {
      this.gen++;
      this.key = "";
      this.map.off("moveend", this.onSettle);
      window.clearInterval(this.timer);
      this.particles?.destroy();
      this.particles = null;
      try {
        // back to whatever projection the basemap style asks for
        this.map.setProjection(null as unknown as string);
      } catch {
        // the map is being removed
      }
      this.report({ state: "off" });
    }
  }

  setDark(dark: boolean) {
    this.dark = dark;
    this.particles?.setDark(dark);
  }

  private async load() {
    const gen = ++this.gen;
    const live = () => gen === this.gen && this.particles != null;
    const now = Date.now();
    try {
      const m = await fetchManifest(now);
      if (!live()) return;
      const frame = currentFrame(m, now);
      const b = this.map.getBounds();
      if (!frame || !b) {
        this.unavailable();
        return;
      }
      const box = { x0: mercX(b.getWest()), x1: mercX(b.getEast()), y0: mercY(b.getNorth()), y1: mercY(b.getSouth()) };
      // always include the summit, so the readout works wherever the view is
      box.x0 = Math.min(box.x0, mercX(SUMMIT[0]));
      box.x1 = Math.max(box.x1, mercX(SUMMIT[0]));
      box.y0 = Math.min(box.y0, mercY(SUMMIT[1]));
      box.y1 = Math.max(box.y1, mercY(SUMMIT[1]));
      const z = dataZoomFor(this.map.getZoom(), m.tileSize, m.maxZoom, m.minZoom);
      const r = tileRange(box, z);
      const stale = isStale(m, now);
      const key = `${m.urlTemplate}|${frame.fh}|${z}|${r.x0},${r.y0},${r.x1},${r.y1}|${stale}`;
      if (key === this.key) {
        // same run, same tiles: let the particles keep moving, just refresh the age
        this.report({ ...this.last, checkedAt: now });
        return;
      }
      const tiles = await loadTiles(box, z, (x, y) => tileUrl(m, frame.fh, z, x, y));
      if (!live()) return;
      if (tiles.size === 0) {
        this.unavailable();
        return;
      }
      const sampler = new WindSampler(new TileSampler(tiles, z, m.tileSize), m.min, m.max);
      let summit: WindStatus["summit"];
      if (sampler.at(mercX(SUMMIT[0]), mercY(SUMMIT[1]))) {
        // meteorological convention: the direction the wind blows FROM
        const fromDeg = ((Math.atan2(-sampler.u, -sampler.v) * 180) / Math.PI + 360) % 360;
        summit = { fromDeg, speedMs: Math.hypot(sampler.u, sampler.v) };
      }
      this.particles?.setWind(sampler, stale);
      this.key = key;
      this.last = { state: "shown", summit, generatedAt: m.generatedAt, checkedAt: now, stale };
      this.report(this.last);
    } catch (err) {
      if (!live()) return;
      console.warn("The wind layer could not be read:", err);
      this.unavailable();
    }
  }

  private unavailable() {
    this.key = "";
    this.particles?.setWind(null);
    this.report({ state: "unavailable" });
  }

  destroy() {
    this.setOn(false);
  }
}
