import { useMemo, useRef, useState } from "react";
import type { ElevationPoint, Trail, Units } from "../types/map";
import { aspectOf, profileStats, steepRuns } from "../utils/elevation";
import { calculateDistance } from "../utils/mapUtils";
import { elevationValue, elevationUnit, fmtDistance, fmtElevation } from "../utils/format";

interface LineNoticeProps {
  trail: Trail;
  units: Units;
  onClose: () => void;
  onZoomTo: () => void;
  /** a point along the line under the cursor in the profile, or null */
  onHover: (coord: [number, number] | null) => void;
}

const W = 328;
const H = 132;
const PAD = { t: 12, r: 2, b: 18, l: 2 };
const STEEP = 35;

/** Elevation profile sketched like a pencil drawing on the notice: steep stretches painted sign-yellow. */
const Profile = ({ pts, pitch, units, onHover }: { pts: ElevationPoint[]; pitch: number[]; units: Units; onHover: LineNoticeProps["onHover"] }) => {
  const [hover, setHover] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  const g = useMemo(() => {
    const maxD = pts[pts.length - 1].distance || 1;
    const els = pts.map((p) => p.elevation);
    const span = Math.max(Math.max(...els) - Math.min(...els), 30);
    const lo = Math.min(...els) - span * 0.06;
    const hi = Math.max(...els) + span * 0.1;
    const x = (d: number) => PAD.l + (d / maxD) * (W - PAD.l - PAD.r);
    const y = (e: number) => PAD.t + (1 - (e - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
    const line = pts.map((p, i) => `${i ? "L" : "M"}${x(p.distance).toFixed(1)},${y(p.elevation).toFixed(1)}`).join("");
    const base = H - PAD.b;
    const top = pts.reduce((a, b) => (b.elevation > a.elevation ? b : a));
    const bottom = pts.reduce((a, b) => (b.elevation < a.elevation ? b : a));
    return { x, y, line, area: `${line}L${x(maxD)},${base}L${PAD.l},${base}Z`, base, maxD, top, bottom };
  }, [pts]);
  const runs = useMemo(() => steepRuns(pts, pitch, STEEP), [pts, pitch]);

  const move = (clientX: number) => {
    const r = svg.current!.getBoundingClientRect();
    const d = ((((clientX - r.left) / r.width) * W - PAD.l) / (W - PAD.l - PAD.r)) * g.maxD;
    let best = 0;
    for (let i = 1; i < pts.length; i++) if (Math.abs(pts[i].distance - d) < Math.abs(pts[best].distance - d)) best = i;
    setHover(best);
    onHover(pts[best].coordinates);
  };
  const leave = () => {
    setHover(null);
    onHover(null);
  };

  const h = hover === null ? null : pts[hover];
  const label = (p: ElevationPoint) => `${Math.round(elevationValue(p.elevation, units)).toLocaleString()} ${elevationUnit(units)}`;
  // keep the bottom label clear of the top label when the line ends low on the right
  const topRight = g.x(g.top.distance) > W * 0.7;

  return (
    <svg
      ref={svg}
      className="profile"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Elevation profile from ${label(g.top)} to ${label(g.bottom)}`}
      onMouseMove={(e) => move(e.clientX)}
      onMouseLeave={leave}
      onTouchStart={(e) => move(e.touches[0].clientX)}
      onTouchMove={(e) => move(e.touches[0].clientX)}
      onTouchEnd={leave}
    >
      <defs>
        <clipPath id="under-line">
          <path d={g.area} />
        </clipPath>
      </defs>
      <path d={g.area} className="p-area" />
      {runs.map(([a, b]) => (
        <rect key={a} x={g.x(a)} y={0} width={Math.max(g.x(b) - g.x(a), 2)} height={g.base} className="p-steep" clipPath="url(#under-line)" />
      ))}
      <path d={g.line} className="p-line" />
      <line x1={0} x2={W} y1={g.base} y2={g.base} className="p-base" />
      <circle cx={g.x(g.top.distance)} cy={g.y(g.top.elevation)} r={3} className="p-dot" />
      <text x={g.x(g.top.distance) + (topRight ? -6 : 6)} y={g.y(g.top.elevation) - 4} textAnchor={topRight ? "end" : "start"} className="p-label">
        {label(g.top)}
      </text>
      <circle cx={g.x(g.bottom.distance)} cy={g.y(g.bottom.elevation)} r={3} className="p-dot" />
      <text x={g.x(g.bottom.distance) - 6} y={g.y(g.bottom.elevation) - 7} textAnchor="end" className="p-label">
        {label(g.bottom)}
      </text>
      <text x={0} y={H - 3} className="p-axis">
        start
      </text>
      <text x={W} y={H - 3} textAnchor="end" className="p-axis">
        {fmtDistance(g.maxD, units)}
      </text>
      {h && (
        <g>
          <line x1={g.x(h.distance)} x2={g.x(h.distance)} y1={PAD.t - 4} y2={g.base} className="p-hover" />
          <circle cx={g.x(h.distance)} cy={g.y(h.elevation)} r={4} className="p-hover-dot" />
          <text
            x={g.x(h.distance) + (g.x(h.distance) > W * 0.6 ? -7 : 7)}
            y={PAD.t + 2}
            textAnchor={g.x(h.distance) > W * 0.6 ? "end" : "start"}
            className="p-label p-readout"
          >
            {label(h)} · {Math.round(pitch[hover!])}°
          </text>
        </g>
      )}
    </svg>
  );
};

/** The chosen line: a directional sign with its name, and a paper notice tacked beneath it. */
const LineNotice = ({ trail, units, onClose, onZoomTo, onHover }: LineNoticeProps) => {
  const pts = trail.elevationData;
  const stats = useMemo(() => (pts && pts.length > 1 ? profileStats(pts) : null), [pts]);
  const aspect = useMemo(() => (pts ? aspectOf(pts) : ""), [pts]);
  const roughKm = useMemo(
    () => trail.coordinates.reduce((s, c, i) => (i ? s + calculateDistance(trail.coordinates[i - 1], c) : 0), 0),
    [trail.coordinates]
  );

  const vert = stats ? fmtElevation(stats.verticalM, units).split(" ") : null;

  return (
    <>
      <div className="plank arrow" role="heading" aria-level={2}>
        <span className="routed nm">{trail.name}</span>
        <span className="routed d">{fmtDistance(stats?.lengthKm ?? roughKm, units)}</span>
      </div>
      <section className="notice" aria-label={`About ${trail.name}`}>
        <div className="notice-in">
          <div className="figs">
            <div>
              <b>
                {vert ? vert[0] : "—"}
                <small>{vert?.[1]}</small>
              </b>
              <span>Vertical</span>
            </div>
            <div>
              <b>
                {stats ? Math.round(stats.avgPitch) : "—"}
                <small>°</small>
              </b>
              <span>Average</span>
            </div>
            <div className={stats && stats.maxPitch >= 40 ? "hot" : ""}>
              <b>
                {stats ? Math.round(stats.maxPitch) : "—"}
                <small>°</small>
              </b>
              <span>Steepest</span>
            </div>
            <div>
              <b>{aspect || "—"}</b>
              <span>Faces</span>
            </div>
          </div>

          <div className="sub">
            <span>Profile from lidar</span>
            <span>
              <i className="key-steep" />
              {STEEP}° and steeper
            </span>
          </div>
          {pts && stats ? (
            <Profile pts={pts} pitch={stats.pitch} units={units} onHover={onHover} />
          ) : (
            <div className="reading">Reading the terrain…</div>
          )}

          {trail.description ? (
            <div className="desc">
              {trail.description
                .split(/\n+/)
                .map((para) => para.trim())
                .filter(Boolean)
                .map((para, i) =>
                  para.startsWith("History:") ? (
                    <p key={i} className="history">
                      <b>History</b>
                      {para.slice("History:".length)}
                    </p>
                  ) : (
                    <p key={i}>{para}</p>
                  )
                )}
            </div>
          ) : (
            <p className="desc none">No write-up for this line yet.</p>
          )}

          <div className="foot">
            <button className="btn" onClick={onZoomTo}>
              Show me the whole line
            </button>
            <button className="close" onClick={onClose} aria-label="Close (Esc)">
              Close
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default LineNotice;
