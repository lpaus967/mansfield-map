import { useId, useMemo, useState } from "react";
import { BASEMAP_STYLES, MANSFIELD_CENTER, type BasemapStyle, type LayerVisibility, type TrailSummary, type Units } from "../types/map";
import { fmtDistance } from "../utils/format";
import type { WindStatus } from "../wind/windLayer";
import { updatedAgo } from "../wind/hrrr";

const BASES: Array<{ value: BasemapStyle; label: string }> = [
  { value: "outdoors", label: "Chart" },
  { value: "satellite", label: "Aerial" },
  { value: "dark", label: "Dark" },
];

const LAYERS: Array<{ key: keyof LayerVisibility; label: string; hint: string }> = [
  { key: "trails", label: "Lines", hint: "Ski lines" },
  { key: "cliffs", label: "Cliffs", hint: "Ground steeper than 40°, mapped from 0.35 m lidar" },
  { key: "snowIndex", label: "Snow", hint: "Where snow tends to last longest, from aspect, slope, elevation and wind. A tendency, not a report." },
  { key: "contours", label: "Contours", hint: "Contour lines" },
  { key: "hillshade", label: "Relief", hint: "Relief shading from the lidar" },
  { key: "terrain3d", label: "3D", hint: "Tilt the map and show the terrain in 3D (turns off Wind)" },
  { key: "wind", label: "Wind", hint: "This hour's forecast wind, 10 m above ground, from NOAA HRRR (turns off 3D)" },
];

const COMPASS16 = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

/** "Summit wind WNW 14 mph", or what the layer is doing instead. */
const WindLine = ({ status, units }: { status: WindStatus; units: Units }) => {
  if (status.state === "loading") return <p className="wind-line">Reading the wind forecast…</p>;
  if (status.state === "unavailable") return <p className="wind-line">The wind forecast isn’t available right now.</p>;
  if (status.state !== "shown") return null;
  const s = status.summit;
  const speed = s ? (units === "imperial" ? `${Math.round(s.speedMs * 2.23694)} mph` : `${Math.round(s.speedMs * 3.6)} km/h`) : null;
  return (
    <p className="wind-line">
      {s && speed && (
        <>
          <span className="routed wind-now">
            Summit wind {s.speedMs < 0.5 ? "calm" : `${COMPASS16[Math.round(s.fromDeg / 22.5) % 16]} ${speed}`}
          </span>
          <br />
        </>
      )}
      Forecast for this hour, 10 m above ground. NOAA HRRR{status.generatedAt && status.checkedAt ? `, ${updatedAgo(status.generatedAt, status.checkedAt)}` : ""}
      {status.stale ? " (running late)" : ""}.
    </p>
  );
};

/** Thumbnail of each basemap over the mountain, from the Static Images API. */
const thumb = (style: BasemapStyle, token: string) => {
  const path = BASEMAP_STYLES[style].replace("mapbox://styles/", "");
  const [lng, lat] = MANSFIELD_CENTER;
  return `https://api.mapbox.com/styles/v1/${path}/static/${lng},${lat},12.2,0/112x64@2x?attribution=false&logo=false&access_token=${token}`;
};

interface TrailSignProps {
  token: string;
  trails: TrailSummary[];
  units: Units;
  onUnitsChange: (u: Units) => void;
  onPick: (id: string) => void;
  style: BasemapStyle;
  onStyleChange: (s: BasemapStyle) => void;
  layers: LayerVisibility;
  onLayerChange: (key: keyof LayerVisibility, on: boolean) => void;
  /** phone layout: map options fold away behind a button */
  compact: boolean;
  wind: WindStatus;
  optionsOpen: boolean;
  onToggleOptions: () => void;
}

/** The trailhead sign: name of the mountain, a search box, and the map options. */
const TrailSign = (p: TrailSignProps) => {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const listId = useId();

  const hits = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return [];
    return p.trails
      .filter((t) => t.name.toLowerCase().includes(n))
      .sort((a, b) => {
        // names that start with the query first, then alphabetical
        const sa = a.name.toLowerCase().startsWith(n) ? 0 : 1;
        const sb = b.name.toLowerCase().startsWith(n) ? 0 : 1;
        return sa - sb || a.name.localeCompare(b.name) || a.lengthKm - b.lengthKm;
      })
      .slice(0, 8);
  }, [q, p.trails]);

  const pick = (id: string) => {
    p.onPick(id);
    setQ("");
    setOpen(false);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((a) => Math.min(a + 1, hits.length - 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(a - 1, 0));
    else if (e.key === "Enter" && hits[active]) pick(hits[active].id);
    else if (e.key === "Escape") {
      setQ("");
      setOpen(false);
    } else return;
    e.preventDefault();
  };

  const showOptions = !p.compact || p.optionsOpen;
  const listOpen = open && hits.length > 0;

  return (
    <div className="plank sign">
      <div className="sign-head">
        <span className="blaze" title="White blaze of the Long Trail" />
        <div className="sign-title">
          <h1 className="routed">Mt. Mansfield</h1>
          <p className="routed">Backcountry ski lines · Elev 4,393</p>
        </div>
        {p.compact && (
          <button className="sign-btn routed" aria-expanded={p.optionsOpen} onClick={p.onToggleOptions}>
            {p.optionsOpen ? "Done" : "Map"}
          </button>
        )}
      </div>

      <div className="find">
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKey}
          placeholder={`Where to? Search ${p.trails.length || ""} lines`}
          aria-label="Search lines by name"
          role="combobox"
          aria-expanded={listOpen}
          aria-controls={listId}
          aria-activedescendant={listOpen ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
        />
        {listOpen && (
          <ul className="drop" id={listId} role="listbox">
            {hits.map((t, i) => (
              <li
                key={t.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={i === active ? "act" : ""}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(t.id);
                }}
                onMouseEnter={() => setActive(i)}
              >
                <span>{t.name}</span>
                <small>{fmtDistance(t.lengthKm, p.units)}</small>
              </li>
            ))}
          </ul>
        )}
        {open && q.trim() && hits.length === 0 && <div className="drop drop-empty">No line by that name.</div>}
      </div>

      {showOptions && (
        <div className="sign-opts">
          <div className="opt-label routed">Base map</div>
          <div className="bases" role="radiogroup" aria-label="Base map">
            {BASES.map((b) => (
              <button
                key={b.value}
                role="radio"
                aria-checked={p.style === b.value}
                className="base"
                onClick={() => p.onStyleChange(b.value)}
              >
                <img src={thumb(b.value, p.token)} alt="" loading="lazy" />
                <span className="routed">{b.label}</span>
              </button>
            ))}
          </div>

          <div className="opt-label routed">Show</div>
          <div className="checks">
            {LAYERS.map((l) => (
              <label key={l.key} title={l.hint}>
                <input type="checkbox" checked={p.layers[l.key]} onChange={(e) => p.onLayerChange(l.key, e.target.checked)} />
                {l.label}
              </label>
            ))}
            <span className="units" role="group" aria-label="Units">
              <button aria-pressed={p.units === "imperial"} onClick={() => p.onUnitsChange("imperial")}>
                ft
              </button>
              <button aria-pressed={p.units === "metric"} onClick={() => p.onUnitsChange("metric")}>
                m
              </button>
            </span>
          </div>
          {p.layers.wind && <WindLine status={p.wind} units={p.units} />}
        </div>
      )}
    </div>
  );
};

export default TrailSign;
