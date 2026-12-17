import { useMemo } from "react";
import { Box, ButtonBase, IconButton, Skeleton, Tooltip, Typography } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CenterFocusStrongOutlinedIcon from "@mui/icons-material/CenterFocusStrongOutlined";
import ElevationProfile from "./ElevationProfile";
import type { Trail, Units } from "../types/map";
import { profileStats, pitchColor } from "../utils/elevation";
import { fmtDistance, fmtElevation, splitUnit } from "../utils/format";
import { eyebrow, glassPanel, ui } from "../theme";

interface TrailPanelProps {
  trail: Trail;
  units: Units;
  onClose: () => void;
  onHover: (coordinates: [number, number] | null) => void;
  onZoomTo: () => void;
  /** render without the floating frame (mobile bottom sheet) */
  bare?: boolean;
}

const Stat = ({ label, text, color }: { label: string; text: string | null; color?: string }) => {
  const parts = text ? splitUnit(text) : null;
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ ...eyebrow, fontSize: "0.66rem", mb: 0.35 }}>{label}</Typography>
      {parts ? (
        <Typography sx={{ fontFamily: ui.display, fontWeight: 600, fontSize: "1.55rem", lineHeight: 1, color: color ?? ui.text, fontVariantNumeric: "tabular-nums" }}>
          {parts.value}
          <Box component="span" sx={{ fontSize: "0.85rem", fontWeight: 500, color: ui.textDim, ml: 0.3 }}>
            {parts.unit}
          </Box>
        </Typography>
      ) : (
        <Skeleton variant="text" width={56} sx={{ fontSize: "1.55rem", bgcolor: "rgba(255,255,255,0.08)" }} />
      )}
    </Box>
  );
};

const TrailPanel = ({ trail, units, onClose, onHover, onZoomTo, bare }: TrailPanelProps) => {
  const stats = useMemo(
    () => (trail.elevationData && trail.elevationData.length > 1 ? profileStats(trail.elevationData) : null),
    [trail.elevationData]
  );

  return (
    <Box
      component="section"
      aria-label={`Ski line: ${trail.name}`}
      sx={{ ...(bare ? {} : glassPanel), display: "flex", flexDirection: "column", minHeight: 0, flex: "0 1 auto", width: "100%", overflow: "hidden" }}
    >
      {/* header */}
      <Box sx={{ px: 2.25, pt: 2, pb: 1.75, borderBottom: `1px solid ${ui.line}` }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: "50%", background: ui.accent, boxShadow: `0 0 10px ${ui.accent}` }} />
          <Typography sx={{ ...eyebrow, flex: 1 }}>Ski line</Typography>
          <Tooltip title="Zoom to line">
            <IconButton size="small" aria-label="Zoom to line" onClick={onZoomTo} sx={{ color: ui.textDim, "&:hover": { color: ui.text } }}>
              <CenterFocusStrongOutlinedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Close (Esc)">
            <IconButton size="small" aria-label="Close" onClick={onClose} sx={{ color: ui.textDim, "&:hover": { color: ui.text } }}>
              <CloseRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        </Box>
        <Typography
          component="h2"
          sx={{ fontFamily: ui.display, fontWeight: 700, fontSize: "2rem", lineHeight: 1.05, letterSpacing: "0.01em", mt: 0.5 }}
        >
          {trail.name}
        </Typography>
        {stats && (
          <Typography sx={{ fontSize: "0.8rem", color: ui.textDim, mt: 0.5 }}>
            {fmtElevation(stats.topM, units)} → {fmtElevation(stats.bottomM, units)}
          </Typography>
        )}
      </Box>

      <Box sx={{ overflowY: "auto", minHeight: 0, flex: "1 1 auto" }}>
        {/* stats */}
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1.5, px: 2.25, py: 1.75 }}>
          <Stat label="Length" text={stats ? fmtDistance(stats.lengthKm, units) : null} />
          <Stat label="Vertical" text={stats ? fmtElevation(stats.verticalM, units) : null} />
          <Stat label="Avg pitch" text={stats ? `${Math.round(stats.avgPitch)} °` : null} color={stats ? pitchColor(stats.avgPitch) : undefined} />
          <Stat label="Max pitch" text={stats ? `${Math.round(stats.maxPitch)} °` : null} color={stats ? pitchColor(stats.maxPitch) : undefined} />
        </Box>

        {/* profile */}
        <Box sx={{ px: 2.25, pb: 1.75 }}>
          <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", mb: 0.75 }}>
            <Typography sx={eyebrow}>Profile</Typography>
            <Typography sx={{ fontSize: "0.7rem", color: ui.textMute }}>from lidar · hover to locate</Typography>
          </Box>
          {trail.elevationData && stats ? (
            <ElevationProfile data={trail.elevationData} pitch={stats.pitch} units={units} onHover={onHover} />
          ) : (
            <Skeleton variant="rounded" height={170} sx={{ bgcolor: "rgba(255,255,255,0.06)" }} />
          )}
        </Box>

        {/* description */}
        {trail.description && (
          <Box sx={{ px: 2.25, pb: 2.25 }}>
            <Typography sx={{ ...eyebrow, mb: 0.75 }}>About</Typography>
            <Typography sx={{ fontSize: "0.92rem", lineHeight: 1.6, color: "#D3D8DF", whiteSpace: "pre-line" }}>
              {trail.description}
            </Typography>
          </Box>
        )}

        {bare && (
          <Box sx={{ px: 2.25, pb: 2 }}>
            <ButtonBase
              onClick={onZoomTo}
              sx={{ width: "100%", py: 1.1, borderRadius: "10px", fontWeight: 600, color: ui.text, background: ui.raised, border: `1px solid ${ui.line}` }}
            >
              Zoom to line
            </ButtonBase>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default TrailPanel;
