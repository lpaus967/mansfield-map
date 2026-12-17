import { createTheme } from "@mui/material/styles";

/** Design tokens for the map chrome: dark smoked glass over the terrain, one warm accent. */
export const ui = {
  glass: "rgba(13, 16, 21, 0.78)",
  glassSolid: "#12161c",
  raised: "rgba(255, 255, 255, 0.04)",
  raisedHover: "rgba(255, 255, 255, 0.07)",
  line: "rgba(255, 255, 255, 0.08)",
  lineStrong: "rgba(255, 255, 255, 0.14)",
  text: "#F2F4F7",
  textDim: "#A6AFBB",
  textMute: "#6E7783",
  accent: "#FF7A3D", // alpenglow: selection, focus, primary actions
  accentSoft: "rgba(255, 122, 61, 0.14)",
  ice: "#9FD8FF",
  cliffSteep: "#F59E0B",
  cliffSheer: "#DC2626",
  blur: "blur(18px) saturate(140%)",
  shadow: "0 10px 40px rgba(0, 0, 0, 0.45), 0 1px 0 rgba(255, 255, 255, 0.04) inset",
  radius: 14,
  display: "'Barlow Condensed', 'Barlow', system-ui, sans-serif",
  body: "'Barlow', system-ui, -apple-system, 'Segoe UI', sans-serif",
} as const;

/** Glass surface used by every floating panel. */
export const glassPanel = {
  background: ui.glass,
  backdropFilter: ui.blur,
  WebkitBackdropFilter: ui.blur,
  border: `1px solid ${ui.line}`,
  borderRadius: `${ui.radius}px`,
  boxShadow: ui.shadow,
  color: ui.text,
} as const;

/** Small uppercase section label. */
export const eyebrow = {
  fontFamily: ui.display,
  fontSize: "0.72rem",
  fontWeight: 600,
  letterSpacing: "0.14em",
  textTransform: "uppercase" as const,
  color: ui.textMute,
};

export const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: ui.accent, contrastText: "#1a0d05" },
    secondary: { main: ui.ice },
    background: { default: "#0b0e12", paper: ui.glassSolid },
    text: { primary: ui.text, secondary: ui.textDim },
    divider: ui.line,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: ui.body,
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiSwitch: {
      styleOverrides: {
        root: { width: 40, height: 24, padding: 0 },
        switchBase: {
          padding: 3,
          "&.Mui-checked": { transform: "translateX(16px)", color: "#fff" },
          "&.Mui-checked + .MuiSwitch-track": { backgroundColor: ui.accent, opacity: 1 },
          "&.Mui-focusVisible .MuiSwitch-thumb": { outline: `2px solid ${ui.accent}`, outlineOffset: 2 },
        },
        thumb: { width: 18, height: 18, boxShadow: "0 1px 3px rgba(0,0,0,0.4)" },
        track: { borderRadius: 12, backgroundColor: "rgba(255,255,255,0.16)", opacity: 1 },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: { color: ui.accent, height: 4, padding: "10px 0" },
        thumb: {
          width: 14,
          height: 14,
          "&:hover, &.Mui-focusVisible": { boxShadow: `0 0 0 6px ${ui.accentSoft}` },
        },
        rail: { backgroundColor: "rgba(255,255,255,0.18)", opacity: 1 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { background: "#1b2027", border: `1px solid ${ui.line}`, fontSize: "0.75rem" },
      },
    },
  },
});
