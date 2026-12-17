import { useId, useMemo, useState } from "react";
import { Box, Typography } from "@mui/material";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ElevationPoint, Units } from "../types/map";
import { PITCH_CLASSES, pitchColor } from "../utils/elevation";
import { distanceUnit, distanceValue, elevationUnit, elevationValue } from "../utils/format";
import { ui } from "../theme";

interface ElevationProfileProps {
  data: ElevationPoint[];
  pitch: number[];
  units: Units;
  onHover: (coordinates: [number, number] | null) => void;
}

/** Elevation profile; the line and fill are coloured by pitch along the way. */
const ElevationProfile = ({ data, pitch, units, onHover }: ElevationProfileProps) => {
  const uid = useId().replace(/:/g, "");
  const [active, setActive] = useState<number | null>(null);

  const rows = useMemo(
    () =>
      data.map((p, i) => ({
        x: distanceValue(p.distance, units),
        y: elevationValue(p.elevation, units),
        pitch: pitch[i] ?? 0,
        i,
      })),
    [data, pitch, units]
  );

  // one horizontal gradient whose stops follow the pitch class along the line
  const stops = useMemo(() => {
    const total = rows[rows.length - 1]?.x || 1;
    const out: { o: number; c: string }[] = [];
    let last = "";
    rows.forEach((r) => {
      const c = pitchColor(r.pitch);
      const o = r.x / total;
      if (c !== last) {
        if (last) out.push({ o, c: last });
        out.push({ o, c });
        last = c;
      }
    });
    out.push({ o: 1, c: last });
    return out;
  }, [rows]);

  const [lo, hi] = useMemo(() => {
    const ys = rows.map((r) => r.y);
    const min = Math.min(...ys);
    const max = Math.max(...ys);
    const pad = Math.max(10, (max - min) * 0.08);
    return [Math.floor(min - pad), Math.ceil(max + pad)];
  }, [rows]);

  const eu = elevationUnit(units);
  const du = distanceUnit(units);

  return (
    <Box>
      <Box sx={{ width: "100%", height: 170 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={rows}
            margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
            onMouseMove={(s) => {
              const i = typeof s?.activeTooltipIndex === "number" ? s.activeTooltipIndex : Number(s?.activeTooltipIndex);
              if (Number.isFinite(i) && data[i]) {
                setActive(i);
                onHover(data[i].coordinates);
              }
            }}
            onMouseLeave={() => {
              setActive(null);
              onHover(null);
            }}
          >
            <defs>
              <linearGradient id={`stroke-${uid}`} x1="0" y1="0" x2="1" y2="0">
                {stops.map((s, k) => (
                  <stop key={k} offset={s.o} stopColor={s.c} />
                ))}
              </linearGradient>
              <linearGradient id={`fill-${uid}`} x1="0" y1="0" x2="1" y2="0">
                {stops.map((s, k) => (
                  <stop key={k} offset={s.o} stopColor={s.c} stopOpacity={0.22} />
                ))}
              </linearGradient>
            </defs>
            <XAxis
              dataKey="x"
              type="number"
              domain={[0, "dataMax"]}
              tickFormatter={(v: number) => v.toFixed(v < 1 ? 2 : 1)}
              tick={{ fill: ui.textMute, fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: ui.line }}
              tickCount={5}
              unit={` ${du}`}
            />
            <YAxis
              dataKey="y"
              domain={[lo, hi]}
              tickFormatter={(v: number) => Math.round(v).toLocaleString()}
              tick={{ fill: ui.textMute, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={44}
              tickCount={4}
            />
            <Tooltip
              cursor={{ stroke: "rgba(255,255,255,0.35)", strokeWidth: 1 }}
              isAnimationActive={false}
              content={({ active: on, payload }) => {
                if (!on || !payload?.length) return null;
                const r = payload[0].payload as (typeof rows)[number];
                return (
                  <Box sx={{ px: 1.25, py: 0.9, borderRadius: "8px", background: "#1b2027", border: `1px solid ${ui.lineStrong}`, boxShadow: ui.shadow }}>
                    <Typography sx={{ fontFamily: ui.display, fontSize: "1rem", fontWeight: 600, lineHeight: 1.1 }}>
                      {Math.round(r.y).toLocaleString()} {eu}
                    </Typography>
                    <Typography sx={{ fontSize: "0.75rem", color: ui.textDim }}>
                      {r.x.toFixed(2)} {du} ·{" "}
                      <Box component="span" sx={{ color: pitchColor(r.pitch), fontWeight: 600 }}>
                        {Math.round(r.pitch)}°
                      </Box>
                    </Typography>
                  </Box>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="y"
              stroke={`url(#stroke-${uid})`}
              strokeWidth={2.25}
              fill={`url(#fill-${uid})`}
              isAnimationActive={false}
              dot={false}
              activeDot={{ r: 5, stroke: "#0d1015", strokeWidth: 2, fill: active !== null ? pitchColor(rows[active]?.pitch ?? 0) : ui.accent }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mt: 1 }}>
        {PITCH_CLASSES.map((c) => (
          <Box key={c.label} sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
            <Box sx={{ width: 10, height: 3, borderRadius: 2, background: c.color }} />
            <Typography sx={{ fontSize: "0.72rem", color: ui.textDim }}>{c.label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default ElevationProfile;
