import { useMemo, useRef, useState } from "react";
import { Box, IconButton, InputBase, Tooltip, Typography } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import type { TrailSummary, Units } from "../types/map";
import { fmtDistance } from "../utils/format";
import { glassPanel, ui } from "../theme";

/** Mansfield's ridge in profile: Forehead, Nose, Chin, Adam's Apple. */
const RidgeMark = () => (
  <svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true">
    <path
      d="M1 20 L7 13 L10 14.5 L13 9 L15.5 10.5 L19 4.5 L21.5 6 L24 2 L27 8 L29 7.5 L33 20 Z"
      fill="none"
      stroke={ui.accent}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M1 20 H33" stroke={ui.textMute} strokeWidth="1.2" />
  </svg>
);

interface TopBarProps {
  trails: TrailSummary[];
  units: Units;
  onPick: (id: string) => void;
  layersOpen: boolean;
  onToggleLayers: () => void;
}

const TopBar = ({ trails, units, onPick, layersOpen, onToggleLayers }: TopBarProps) => {
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s ? trails.filter((t) => t.name.toLowerCase().includes(s)) : trails;
    return [...list].sort((a, b) => a.name.localeCompare(b.name) || a.lengthKm - b.lengthKm).slice(0, 8);
  }, [q, trails]);

  const open = focused && (q.length > 0 || results.length > 0);

  const pick = (id: string) => {
    onPick(id);
    setQ("");
    setFocused(false);
    input.current?.blur();
  };

  return (
    <Box sx={{ ...glassPanel, width: "100%", overflow: "hidden" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, px: 1.75, pt: 1.5, pb: 1.25 }}>
        <RidgeMark />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component="h1"
            sx={{ fontFamily: ui.display, fontWeight: 700, fontSize: "1.25rem", letterSpacing: "0.12em", lineHeight: 1 }}
          >
            MANSFIELD
          </Typography>
          <Typography sx={{ fontSize: "0.75rem", color: ui.textDim, mt: 0.25 }}>
            Backcountry lines · Stowe, Vermont
          </Typography>
        </Box>
        <Tooltip title={layersOpen ? "Hide map layers" : "Map layers"}>
          <IconButton
            onClick={onToggleLayers}
            aria-label="Map layers"
            aria-pressed={layersOpen}
            sx={{
              width: 38,
              height: 38,
              borderRadius: "10px",
              color: layersOpen ? ui.accent : ui.text,
              background: layersOpen ? ui.accentSoft : ui.raised,
              border: `1px solid ${layersOpen ? "rgba(255,122,61,0.35)" : ui.line}`,
              "&:hover": { background: layersOpen ? ui.accentSoft : ui.raisedHover },
            }}
          >
            <LayersOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ px: 1.25, pb: 1.25 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 1.25,
            height: 40,
            borderRadius: "10px",
            background: "rgba(255,255,255,0.05)",
            border: `1px solid ${focused ? "rgba(255,122,61,0.45)" : ui.line}`,
            transition: "border-color .15s",
          }}
        >
          <SearchRoundedIcon sx={{ fontSize: 18, color: ui.textMute }} />
          <InputBase
            inputRef={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 120)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && results[active]) {
                pick(results[active].id);
              } else if (e.key === "Escape") {
                setQ("");
                input.current?.blur();
              }
            }}
            placeholder={trails.length ? `Search ${trails.length} lines` : "Loading lines…"}
            inputProps={{
              "aria-label": "Search ski lines",
              role: "combobox",
              "aria-expanded": open,
              "aria-controls": "line-results",
              "aria-activedescendant": open && results[active] ? `line-${results[active].id}` : undefined,
            }}
            sx={{ flex: 1, fontSize: "0.92rem", color: ui.text, "& input::placeholder": { color: ui.textMute, opacity: 1 } }}
          />
          {q && (
            <IconButton size="small" aria-label="Clear search" onClick={() => setQ("")} sx={{ color: ui.textMute, p: 0.25 }}>
              <CloseRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </Box>

        {open && (
          <Box id="line-results" role="listbox" sx={{ mt: 0.75, maxHeight: 300, overflowY: "auto" }}>
            {results.length === 0 ? (
              <Typography sx={{ px: 1.25, py: 1.5, fontSize: "0.85rem", color: ui.textMute }}>
                No lines match “{q}”
              </Typography>
            ) : (
              results.map((t, i) => (
                <Box
                  key={t.id}
                  id={`line-${t.id}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(t.id)}
                  onMouseEnter={() => setActive(i)}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    px: 1.25,
                    py: 0.9,
                    borderRadius: "8px",
                    cursor: "pointer",
                    background: i === active ? ui.raisedHover : "transparent",
                  }}
                >
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", background: t.color, flexShrink: 0, boxShadow: `0 0 0 2px ${ui.glassSolid}` }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.9rem", color: ui.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {t.name}
                    </Typography>
                    {t.duplicate && (
                      <Typography sx={{ fontSize: "0.72rem", color: ui.textMute }}>{fmtDistance(t.lengthKm, units)} long</Typography>
                    )}
                  </Box>
                </Box>
              ))
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default TopBar;
