// Ported from the Driftwise paddle app (DriftwisePortal apps/paddle/src/explore/weather/windParticles.ts).
// Changes here: particles are one ink colour with a halo instead of six speed colours, because the paddle
// palette's oranges and reds read as this map's cliff bands. Speed still shows as how fast and long the streaks run.
import type mapboxgl from "mapbox-gl";

import type { WindSampler } from "./tiles";
import { mercX, mercY } from "./tiles";

/**
 * Animated wind particles on a 2D canvas laid over the map. After each settle the current hour's wind is baked into a
 * grid of screen velocities every {@link GRID_STEP} px (bearing applied), and a few thousand particles advect through
 * it with fading trails. While the camera moves they are cleared and paused, on a tilted view they are not drawn (a
 * screen grid baked flat is wrong on tilted ground), and the animation stops whenever the tab is hidden.
 */

/** Screen px a second per m/s: the same at every zoom. */
export const PX_PER_MS = 7;
/** Screen px between baked cells. */
export const GRID_STEP = 6;
/** About 80 particles per 10,000 px², capped. */
export const DENSITY = 80;
export const MAX_PARTICLES = 4000;
export const LIFE_MIN = 60;
export const LIFE_SPREAD = 90;
/** How much of the last frame's trails stays each frame. */
const TRAIL_KEEP = 0.92;
const PARTICLE_WIDTH = 1.6;
const HALO_WIDTH = 3.4;
const OPACITY = 0.9;
const MUTED_OPACITY = 0.45;
/** Above this pitch the particles are not drawn. */
export const MAX_PITCH = 10;

export const particleCount = (width: number, height: number) =>
  Math.min(MAX_PARTICLES, Math.round(((width * height) / 10_000) * DENSITY));

/** A screen grid of one hour's wind: per cell the screen velocity (px/s); NaN = no wind there. */
export interface WindGrid {
  cols: number;
  rows: number;
  step: number;
  vx: Float32Array;
  vy: Float32Array;
  valid: Int32Array;
}

/** A wind vector (u east, v north) on the ground as a screen vector on a map turned to `bearingDeg`. */
export function screenVector(u: number, v: number, bearingDeg: number): [number, number] {
  const b = (bearingDeg * Math.PI) / 180;
  return [u * Math.cos(b) - v * Math.sin(b), -(u * Math.sin(b) + v * Math.cos(b))];
}

/** Bakes the wind under every `step` px of the view, via `unproject` (screen → lng/lat). */
export function bakeGrid(
  width: number,
  height: number,
  bearing: number,
  unproject: (x: number, y: number) => { lng: number; lat: number },
  wind: WindSampler,
  step = GRID_STEP
): WindGrid {
  const cols = Math.ceil(width / step) + 1;
  const rows = Math.ceil(height / step) + 1;
  const n = cols * rows;
  const vx = new Float32Array(n);
  const vy = new Float32Array(n);
  const valid: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const ll = unproject(c * step, r * step);
      const lng = ((((ll.lng + 180) % 360) + 360) % 360) - 180;
      if (!wind.at(mercX(lng), mercY(ll.lat))) {
        vx[i] = vy[i] = Number.NaN;
        continue;
      }
      const [sx, sy] = screenVector(wind.u, wind.v, bearing);
      vx[i] = sx * PX_PER_MS;
      vy[i] = sy * PX_PER_MS;
      valid.push(i);
    }
  }
  return { cols, rows, step, vx, vy, valid: Int32Array.from(valid) };
}

/** The wind at screen (x, y), bilinear, into out as [vx, vy]; false off the grid or where there is none. */
export function sampleGrid(g: WindGrid, x: number, y: number, out: Float64Array): boolean {
  const gx = x / g.step;
  const gy = y / g.step;
  const c0 = Math.floor(gx);
  const r0 = Math.floor(gy);
  if (!(c0 >= 0 && r0 >= 0 && c0 < g.cols - 1 && r0 < g.rows - 1)) return false;
  const ax = gx - c0;
  const ay = gy - r0;
  const i00 = r0 * g.cols + c0;
  const i10 = i00 + 1;
  const i01 = i00 + g.cols;
  const i11 = i01 + 1;
  if (Number.isNaN(g.vx[i00]) || Number.isNaN(g.vx[i10]) || Number.isNaN(g.vx[i01]) || Number.isNaN(g.vx[i11])) return false;
  const bl = (v: Float32Array) => (v[i00] * (1 - ax) + v[i10] * ax) * (1 - ay) + (v[i01] * (1 - ax) + v[i11] * ax) * ay;
  out[0] = bl(g.vx);
  out[1] = bl(g.vy);
  return true;
}

/** The particles, in flat typed arrays: no object per particle, so a step allocates nothing. */
export class WindSim {
  n = 0;
  x = new Float32Array(0);
  y = new Float32Array(0);
  px = new Float32Array(0);
  py = new Float32Array(0);
  age = new Int32Array(0);
  life = new Int32Array(0);
  private readonly out = new Float64Array(2);

  constructor(private readonly random: () => number = Math.random) {}

  reset(count: number, g: WindGrid) {
    this.n = count;
    this.x = new Float32Array(count);
    this.y = new Float32Array(count);
    this.px = new Float32Array(count);
    this.py = new Float32Array(count);
    this.age = new Int32Array(count);
    this.life = new Int32Array(count);
    for (let p = 0; p < count; p++) {
      this.spawn(p, g);
      this.age[p] = Math.floor(this.random() * this.life[p]);
    }
  }

  private spawn(p: number, g: WindGrid) {
    if (g.valid.length === 0) {
      this.x[p] = this.px[p] = Number.NaN;
      this.y[p] = this.py[p] = Number.NaN;
    } else {
      const i = g.valid[Math.floor(this.random() * g.valid.length)];
      this.x[p] = this.px[p] = (i % g.cols) * g.step + this.random() * g.step;
      this.y[p] = this.py[p] = Math.floor(i / g.cols) * g.step + this.random() * g.step;
    }
    this.age[p] = 0;
    this.life[p] = LIFE_MIN + Math.floor(this.random() * LIFE_SPREAD);
  }

  /** One step of `dt` seconds. A particle that ages out or runs off the wind respawns (and draws nothing this step). */
  step(dt: number, g: WindGrid) {
    for (let p = 0; p < this.n; p++) {
      const x = this.x[p];
      const y = this.y[p];
      if (++this.age[p] > this.life[p] || !sampleGrid(g, x, y, this.out)) {
        this.spawn(p, g);
        continue;
      }
      this.px[p] = x;
      this.py[p] = y;
      this.x[p] = x + this.out[0] * dt;
      this.y[p] = y + this.out[1] * dt;
    }
  }
}

/** Ink streaks on a paper halo over the light chart; white on a dark halo over aerial and dark. */
const INK = { light: { stroke: "#1f4a63", halo: "rgba(244, 238, 223, 0.6)" }, dark: { stroke: "#ffffff", halo: "rgba(20, 15, 10, 0.5)" } };

/**
 * Draws a {@link WindSim} on a canvas laid over a Mapbox map, re-baking its grid after each settle from whatever
 * {@link WindSampler} it was last given. `setWind(null)` clears it; `destroy()` removes the canvas and every listener.
 */
export class WindParticles {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly sim = new WindSim();
  private grid: WindGrid | null = null;
  private wind: WindSampler | null = null;
  private frame = 0;
  private last = 0;
  private moving = false;
  private ink = INK.light;
  private readonly onMoveStart = () => {
    this.moving = true;
    this.clear();
  };
  private readonly onMoveEnd = () => {
    this.moving = false;
    this.rebake();
  };
  private readonly onVisibility = () => this.schedule();

  constructor(private readonly map: mapboxgl.Map) {
    this.canvas = document.createElement("canvas");
    this.canvas.className = "wind-canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    // Straight over the map's own canvas: under the markers and the controls.
    const mapCanvas = map.getCanvas();
    mapCanvas.parentElement?.insertBefore(this.canvas, mapCanvas.nextSibling);
    this.ctx = this.canvas.getContext("2d");
    map.on("movestart", this.onMoveStart);
    map.on("moveend", this.onMoveEnd);
    map.on("resize", this.onMoveEnd);
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  /** The wind to draw (the current hour's), muted while its run is stale; null draws nothing. */
  setWind(wind: WindSampler | null, stale = false) {
    this.wind = wind;
    this.canvas.style.opacity = String(stale ? MUTED_OPACITY : OPACITY);
    this.rebake();
  }

  setDark(dark: boolean) {
    this.ink = dark ? INK.dark : INK.light;
  }

  private rebake() {
    const container = this.map.getContainer();
    const width = container.clientWidth;
    const height = container.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!this.wind || this.moving || width === 0 || height === 0 || this.map.getPitch() > MAX_PITCH) {
      this.grid = null;
      this.clear();
      this.schedule();
      return;
    }
    this.grid = bakeGrid(width, height, this.map.getBearing(), (x, y) => this.map.unproject([x, y]), this.wind);
    this.sim.reset(particleCount(width, height), this.grid);
    this.last = 0;
    this.schedule();
  }

  private clear() {
    this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private schedule() {
    const run = this.grid != null && !this.moving && document.visibilityState !== "hidden";
    if (run && !this.frame) this.frame = requestAnimationFrame(this.tick);
    if (!run && this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.last = 0;
    }
  }

  private readonly tick = (t: number) => {
    this.frame = 0;
    const g = this.grid;
    const ctx = this.ctx;
    if (!g || !ctx || this.moving) return;
    const dt = this.last ? Math.min(1 / 20, (t - this.last) / 1000) : 1 / 60;
    this.last = t;
    this.sim.step(dt, g);
    this.draw(ctx);
    this.schedule();
  };

  private draw(ctx: CanvasRenderingContext2D) {
    const { sim } = this;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = `rgba(0, 0, 0, ${TRAIL_KEEP})`;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.restore();
    ctx.globalCompositeOperation = "source-over";
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let p = 0; p < sim.n; p++) {
      if (sim.age[p] > 0 && !Number.isNaN(sim.x[p])) {
        ctx.moveTo(sim.px[p], sim.py[p]);
        ctx.lineTo(sim.x[p], sim.y[p]);
      }
    }
    ctx.strokeStyle = this.ink.halo;
    ctx.lineWidth = HALO_WIDTH;
    ctx.stroke();
    ctx.strokeStyle = this.ink.stroke;
    ctx.lineWidth = PARTICLE_WIDTH;
    ctx.stroke();
  }

  destroy() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.map.off("movestart", this.onMoveStart);
    this.map.off("moveend", this.onMoveEnd);
    this.map.off("resize", this.onMoveEnd);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.canvas.remove();
  }
}
