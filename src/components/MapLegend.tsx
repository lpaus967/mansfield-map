import { Box, Typography } from "@mui/material";
import { CliffLegend, SnowLegend } from "./LayerPanel";
import { eyebrow, glassPanel } from "../theme";

/** Compact key for the active terrain overlays, shown while the layers panel is closed. */
const MapLegend = ({ cliffs, snow, mobile }: { cliffs: boolean; snow: boolean; mobile: boolean }) => (
  <Box
    sx={{
      ...glassPanel,
      position: "absolute",
      left: mobile ? 10 : 16,
      bottom: mobile ? 64 : 58,
      width: 220,
      px: 1.5,
      py: 1.25,
      display: "flex",
      flexDirection: "column",
      gap: 1,
      zIndex: 2,
    }}
  >
    {cliffs && (
      <Box>
        <Typography sx={{ ...eyebrow, fontSize: "0.64rem", mb: 0.5 }}>Cliff areas</Typography>
        <CliffLegend />
      </Box>
    )}
    {snow && (
      <Box>
        <Typography sx={{ ...eyebrow, fontSize: "0.64rem", mb: 0.5 }}>Snow retention</Typography>
        <SnowLegend />
      </Box>
    )}
  </Box>
);

export default MapLegend;
