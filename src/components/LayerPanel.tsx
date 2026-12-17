import type { ReactNode } from "react";
import { Box, ButtonBase, Slider, Switch, Typography } from "@mui/material";
import {
  BASEMAP_STYLES,
  MANSFIELD_CENTER,
  type BasemapStyle,
  type LayerVisibility,
  type Units,
} from "../types/map";
import { eyebrow, glassPanel, ui } from "../theme";

const BASEMAPS: { value: BasemapStyle; label: string }[] = [
  { value: "outdoors", label: "Outdoor" },
  { value: "satellite", label: "Satellite" },
  { value: "dark", label: "Dark" },
];

/** Real thumbnails of each basemap over Mansfield, from the Static Images API. */
const thumb = (style: BasemapStyle, token: string) => {
  const path = BASEMAP_STYLES[style].replace("mapbox://styles/", "");
  const [lng, lat] = MANSFIELD_CENTER;
  return `https://api.mapbox.com/styles/v1/${path}/static/${lng},${lat},11.6,0/120x76@2x?attribution=false&logo=false&access_token=${token}`;
};

export const CliffLegend = () => (
  <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
    {[
      { c: ui.cliffSteep, l: "40–50°" },
      { c: ui.cliffSheer, l: "50°+" },
    ].map((s) => (
      <Box key={s.l} sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
        <Box sx={{ width: 10, height: 10, borderRadius: "3px", background: s.c }} />
        <Typography sx={{ fontSize: "0.72rem", color: ui.textDim }}>{s.l}</Typography>
      </Box>
    ))}
  </Box>
);

export const SnowLegend = () => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, width: "100%" }}>
    <Typography sx={{ fontSize: "0.7rem", color: ui.textMute }}>Less</Typography>
    <Box
      sx={{
        flex: 1,
        height: 6,
        borderRadius: 3,
        background: "linear-gradient(90deg, rgba(147,197,253,0.15), #93c5fd 35%, #dbeafe 70%, #ffffff)",
      }}
    />
    <Typography sx={{ fontSize: "0.7rem", color: ui.textMute }}>More</Typography>
  </Box>
);

interface RowProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children?: ReactNode;
}

const Row = ({ label, hint, checked, onChange, children }: RowProps) => (
  <Box sx={{ py: 1.1, borderTop: `1px solid ${ui.line}`, "&:first-of-type": { borderTop: "none" } }}>
    <Box component="label" sx={{ display: "flex", alignItems: "center", gap: 1.5, cursor: "pointer" }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: "0.92rem", fontWeight: 600, color: checked ? ui.text : ui.textDim }}>{label}</Typography>
        {hint && <Typography sx={{ fontSize: "0.75rem", color: ui.textMute, lineHeight: 1.35, mt: 0.15 }}>{hint}</Typography>}
      </Box>
      <Switch checked={checked} onChange={(e) => onChange(e.target.checked)} inputProps={{ "aria-label": label }} />
    </Box>
    {children && checked && <Box sx={{ mt: 1 }}>{children}</Box>}
  </Box>
);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box sx={{ px: 2, pt: 1.75, pb: 0.5 }}>
    <Typography sx={{ ...eyebrow, mb: 0.5 }}>{title}</Typography>
    {children}
  </Box>
);

interface LayerPanelProps {
  token: string;
  style: BasemapStyle;
  onStyleChange: (s: BasemapStyle) => void;
  layers: LayerVisibility;
  onLayerChange: (key: keyof LayerVisibility, value: boolean) => void;
  exaggeration: number;
  onExaggerationChange: (v: number) => void;
  units: Units;
  onUnitsChange: (u: Units) => void;
  /** drop the glass frame (used inside the mobile sheet) */
  bare?: boolean;
}

const LayerPanel = ({
  token,
  style,
  onStyleChange,
  layers,
  onLayerChange,
  exaggeration,
  onExaggerationChange,
  units,
  onUnitsChange,
  bare,
}: LayerPanelProps) => (
  <Box sx={{ ...(bare ? {} : glassPanel), overflowY: "auto", minHeight: 0, flex: "0 1 auto", pb: 1.5 }}>
    <Section title="Basemap">
      <Box role="radiogroup" aria-label="Basemap" sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1, pt: 0.75 }}>
        {BASEMAPS.map((b) => {
          const on = style === b.value;
          return (
            <ButtonBase
              key={b.value}
              role="radio"
              aria-checked={on}
              onClick={() => onStyleChange(b.value)}
              sx={{
                display: "block",
                borderRadius: "10px",
                overflow: "hidden",
                textAlign: "left",
                outline: on ? `2px solid ${ui.accent}` : `1px solid ${ui.line}`,
                outlineOffset: on ? 1 : 0,
                "&.Mui-focusVisible": { outline: `2px solid ${ui.accent}` },
              }}
            >
              <Box
                component="img"
                src={thumb(b.value, token)}
                alt=""
                sx={{ display: "block", width: "100%", aspectRatio: "120 / 76", objectFit: "cover", background: "#1b2027" }}
              />
              <Typography
                sx={{
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  px: 1,
                  py: 0.6,
                  color: on ? ui.accent : ui.textDim,
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                {b.label}
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
    </Section>

    <Section title="Terrain analysis">
      <Row
        label="Cliff areas"
        hint="Slopes 40° and steeper, from 0.35 m lidar"
        checked={layers.cliffs}
        onChange={(v) => onLayerChange("cliffs", v)}
      >
        <CliffLegend />
      </Row>
      <Row
        label="Snow retention"
        hint="Relative index from aspect, slope, elevation and wind — not a forecast"
        checked={layers.snowIndex}
        onChange={(v) => onLayerChange("snowIndex", v)}
      >
        <SnowLegend />
      </Row>
      <Row label="Hillshade" checked={layers.hillshade} onChange={(v) => onLayerChange("hillshade", v)} />
      <Row label="Contours" checked={layers.contours} onChange={(v) => onLayerChange("contours", v)} />
    </Section>

    <Section title="Lines & view">
      <Row label="Ski lines" checked={layers.trails} onChange={(v) => onLayerChange("trails", v)} />
      <Row label="3D terrain" checked={layers.terrain3d} onChange={(v) => onLayerChange("terrain3d", v)}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography sx={{ fontSize: "0.75rem", color: ui.textMute, whiteSpace: "nowrap" }}>Exaggeration</Typography>
          <Slider
            size="small"
            value={exaggeration}
            min={1}
            max={2}
            step={0.1}
            onChange={(_, v) => onExaggerationChange(v as number)}
            aria-label="Terrain exaggeration"
          />
          <Typography sx={{ fontFamily: ui.display, fontSize: "0.9rem", fontWeight: 600, minWidth: 32, textAlign: "right" }}>
            {exaggeration.toFixed(1)}×
          </Typography>
        </Box>
      </Row>
      <Row label="Snowfall" hint="Falling-snow animation" checked={layers.snowfall} onChange={(v) => onLayerChange("snowfall", v)} />
    </Section>

    <Section title="Units">
      <Box
        role="radiogroup"
        aria-label="Units"
        sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", p: 0.4, mt: 0.75, borderRadius: "10px", background: "rgba(255,255,255,0.05)" }}
      >
        {(["imperial", "metric"] as Units[]).map((u) => (
          <ButtonBase
            key={u}
            role="radio"
            aria-checked={units === u}
            onClick={() => onUnitsChange(u)}
            sx={{
              py: 0.7,
              borderRadius: "8px",
              fontSize: "0.82rem",
              fontWeight: 600,
              color: units === u ? ui.text : ui.textMute,
              background: units === u ? "rgba(255,255,255,0.1)" : "transparent",
            }}
          >
            {u === "imperial" ? "Feet · miles" : "Metres · km"}
          </ButtonBase>
        ))}
      </Box>
    </Section>

    <Typography sx={{ px: 2, pt: 2, fontSize: "0.7rem", color: ui.textMute, lineHeight: 1.5 }}>
      Terrain: VCGI 2023 lidar (0.35 m), USGS 3DEP. Lines are hand-drawn and approximate; snow, ice and hazards change — make your own assessment.
    </Typography>
  </Box>
);

export default LayerPanel;
