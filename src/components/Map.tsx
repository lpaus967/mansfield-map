import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import mapboxgl, { GeolocateControl, NavigationControl, ScaleControl } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import TrailSign from "./TrailSign";
import LineNotice from "./LineNotice";
import MapKey from "./MapKey";
import { useMapLayers } from "../hooks/useMapLayers";
import { sampleProfile } from "../utils/elevation";
import { calculateDistance } from "../utils/mapUtils";
import { WindLayer, type WindStatus } from "../wind/windLayer";
import { LINE_DESCRIPTIONS } from "../data/lineDescriptions";
import {
  BASEMAP_STYLES,
  MANSFIELD_CENTER,
  TRAILS_URL,
  type BasemapStyle,
  type LayerVisibility,
  type MapProps,
  type Trail,
  type TrailSummary,
  type Units,
} from "../types/map";
import { th } from "../theme";

type LineFeature = GeoJSON.Feature<GeoJSON.LineString, Record<string, string>>;

const DEFAULT_LAYERS: LayerVisibility = {
  trails: true,
  hillshade: true,
  contours: true,
  cliffs: true,
  snowIndex: true,
  terrain3d: true,
  wind: false,
};

const EXAGGERATION = 1.2;
const PHONE = "(max-width: 640px)";
const subscribePhone = (cb: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const usePhone = () => useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE).matches);

const FOG: Record<BasemapStyle, mapboxgl.FogSpecification> = {
  dark: { color: "#0e1218", "high-color": "#1c2635", "horizon-blend": 0.06, "space-color": "#06080b", "star-intensity": 0.2 },
  satellite: { color: "#c9d6e3", "high-color": "#5b7fa6", "horizon-blend": 0.05, "space-color": "#0b1220", "star-intensity": 0 },
  outdoors: { color: "#eef3f7", "high-color": "#9fb6cc", "horizon-blend": 0.06, "space-color": "#dfe7ee", "star-intensity": 0 },
};

const stored = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};

const Map = ({ token }: MapProps) => {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const hoverMarker = useRef<mapboxgl.Marker | null>(null);
  const scale = useRef<ScaleControl | null>(null);
  const features = useRef<Record<string, LineFeature>>({});
  const selectToken = useRef(0);

  const isMobile = usePhone();
  const [style, setStyle] = useState<BasemapStyle>(() => stored("mm.style", "outdoors"));
  const [layers, setLayers] = useState<LayerVisibility>(() => {
    const v = { ...DEFAULT_LAYERS, ...stored<Partial<LayerVisibility>>("mm.layers", {}) };
    // wind draws only on the flat map
    return v.wind ? { ...v, terrain3d: false } : v;
  });
  const [windStatus, setWindStatus] = useState<WindStatus>({ state: "off" });
  const wind = useRef<WindLayer | null>(null);
  const [units, setUnits] = useState<Units>(() => stored("mm.units", "imperial"));
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [trail, setTrail] = useState<Trail | null>(null);
  const [summaries, setSummaries] = useState<TrailSummary[]>([]);

  // refs mirror state for map event handlers registered once
  const live = useRef({ style, layers, isMobile });
  live.current = { style, layers, isMobile };

  useEffect(() => localStorage.setItem("mm.style", JSON.stringify(style)), [style]);
  useEffect(() => localStorage.setItem("mm.layers", JSON.stringify(layers)), [layers]);
  useEffect(() => localStorage.setItem("mm.units", JSON.stringify(units)), [units]);

  /** Padding that keeps a framed line clear of the floating panels. */
  const framePadding = useCallback(
    () =>
      live.current.isMobile
        ? { top: 170, bottom: Math.round(window.innerHeight * 0.55), left: 40, right: 40 }
        : { top: 70, bottom: 70, left: 420, right: 260 },
    []
  );

  const zoomTo = useCallback(
    (coords: Array<[number, number]>) => {
      if (!map.current || coords.length < 2) return;
      const b = coords.reduce((acc, c) => acc.extend(c), new mapboxgl.LngLatBounds(coords[0], coords[0]));
      map.current.fitBounds(b, { padding: framePadding(), maxZoom: 16, pitch: live.current.layers.terrain3d ? 55 : 0, duration: 1400 });
    },
    [framePadding]
  );

  const select = useCallback(
    (id: string | null, fly = false) => {
      const ticket = ++selectToken.current;
      setSelectedRef.current(id);
      if (!id) {
        setTrail(null);
        return;
      }
      const f = features.current[id];
      if (!f) return;
      const coords = f.geometry.coordinates as Array<[number, number]>;
      const p = f.properties ?? {};
      setTrail({
        id,
        name: (p.title || "Unnamed line").trim(),
        description: (LINE_DESCRIPTIONS[id] ?? p.description ?? "").trim(),
        color: p.stroke || th.yellow,
        coordinates: coords,
        elevationData: null,
      });
      if (fly) zoomTo(coords);
      sampleProfile(coords, token).then((elevationData) => {
        if (ticket === selectToken.current) setTrail((t) => (t && t.id === id ? { ...t, elevationData } : t));
      });
    },
    [token, zoomTo]
  );

  const { setupMapLayers, applyVisibility, setSelected } = useMapLayers(map, token, {
    onSelect: (f) => select(f ? String(f.properties?.id ?? f.id) : null),
  });
  const setSelectedRef = useRef(setSelected);
  setSelectedRef.current = setSelected;

  const applyTerrain = useCallback((on: boolean) => {
    const m = map.current;
    if (!m) return;
    // also clears any terrain the basemap style brings with it
    m.setTerrain(on && m.getSource("mapbox-dem") ? { source: "mapbox-dem", exaggeration: EXAGGERATION } : null);
  }, []);

  const onStyleLoaded = useCallback(() => {
    const m = map.current;
    if (!m) return;
    const { style: s, layers: v } = live.current;
    setupMapLayers(s, v);
    applyTerrain(v.terrain3d);
    m.setFog(FOG[s]);
    wind.current?.setDark(s !== "outdoors");
  }, [setupMapLayers, applyTerrain]);

  // load line metadata for search and for full-resolution geometry
  useEffect(() => {
    fetch(TRAILS_URL)
      .then((r) => r.json())
      .then((fc: GeoJSON.FeatureCollection) => {
        const byId: Record<string, LineFeature> = {};
        const list: TrailSummary[] = [];
        for (const f of fc.features) {
          if (f.geometry?.type !== "LineString") continue;
          const p = (f.properties ?? {}) as Record<string, string>;
          byId[p.id] = f as LineFeature;
          const c = (f.geometry as GeoJSON.LineString).coordinates as Array<[number, number]>;
          const lengthKm = c.reduce((s, pt, i) => (i ? s + calculateDistance(c[i - 1], pt) : 0), 0);
          list.push({ id: p.id, name: (p.title || "Unnamed line").trim(), color: p.stroke || th.yellow, lengthKm });
        }
        // several lines share a name (e.g. three "Bypass Chutes")
        const counts: Record<string, number> = {};
        for (const t of list) counts[t.name] = (counts[t.name] ?? 0) + 1;
        for (const t of list) t.duplicate = counts[t.name] > 1;
        features.current = byId;
        setSummaries(list);
      })
      .catch((e) => console.error("Could not load lines", e));
  }, []);

  // create the map once
  useEffect(() => {
    if (!container.current || map.current) return;
    mapboxgl.accessToken = token;
    const m = new mapboxgl.Map({
      container: container.current,
      style: BASEMAP_STYLES[live.current.style],
      center: MANSFIELD_CENTER,
      zoom: 13,
      pitch: live.current.layers.terrain3d ? 60 : 0,
      bearing: -15,
      attributionControl: false,
    });
    map.current = m;
    m.addControl(new NavigationControl({ visualizePitch: true }), "top-right");
    m.addControl(
      new GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true, showUserHeading: true }),
      "top-right"
    );
    scale.current = new ScaleControl({ maxWidth: 110, unit: stored<Units>("mm.units", "imperial") });
    m.addControl(scale.current, "bottom-right");
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");

    m.on("style.load", onStyleLoaded);
    wind.current = new WindLayer(m, setWindStatus);
    wind.current.setDark(live.current.style !== "outdoors");
    m.once("load", () => wind.current?.setOn(live.current.layers.wind));
    return () => {
      wind.current?.destroy();
      wind.current = null;
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => scale.current?.setUnit(units), [units]);

  // Esc closes the line panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !(e.target instanceof HTMLInputElement)) select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  const handleStyleChange = (s: BasemapStyle) => {
    if (s === style || !map.current) return;
    setStyle(s);
    live.current.style = s;
    map.current.setStyle(BASEMAP_STYLES[s]); // "style.load" rebuilds our layers
  };

  const handleLayerChange = (key: keyof LayerVisibility, value: boolean) => {
    const next = { ...layers, [key]: value };
    // Wind particles are drawn flat, so Wind and 3D take turns.
    if (key === "wind" && value) next.terrain3d = false;
    if (key === "terrain3d" && value) next.wind = false;
    setLayers(next);
    live.current.layers = next;
    const m = map.current;
    if (!m) return;
    if (next.terrain3d !== layers.terrain3d) {
      applyTerrain(next.terrain3d);
      m.easeTo({ pitch: next.terrain3d ? 60 : 0, duration: 900 });
    }
    if (next.wind !== layers.wind) wind.current?.setOn(next.wind);
    applyVisibility(next);
  };

  const handleProfileHover = useCallback((c: [number, number] | null) => {
    const m = map.current;
    if (!m) return;
    if (!c) {
      hoverMarker.current?.remove();
      hoverMarker.current = null;
      return;
    }
    if (!hoverMarker.current) {
      const el = document.createElement("div");
      el.className = "profile-marker";
      hoverMarker.current = new mapboxgl.Marker({ element: el });
    }
    hoverMarker.current.setLngLat(c).addTo(m);
  }, []);

  const closeTrail = useCallback(() => select(null), [select]);
  const zoomToTrail = useCallback(() => trail && zoomTo(trail.coordinates), [trail, zoomTo]);
  const hasKey = layers.trails || layers.cliffs || layers.snowIndex || layers.wind;
  const showKey = hasKey && (!isMobile || (!trail && !optionsOpen));

  const notice = trail && (
    <LineNotice trail={trail} units={units} onClose={closeTrail} onZoomTo={zoomToTrail} onHover={handleProfileHover} />
  );

  return (
    <div className={isMobile ? "app phone" : "app"}>
      <div ref={container} className="map" />

      <div className="col">
        <TrailSign
          token={token}
          trails={summaries}
          units={units}
          onUnitsChange={setUnits}
          onPick={(id) => {
            select(id, true);
            setOptionsOpen(false);
          }}
          style={style}
          onStyleChange={handleStyleChange}
          layers={layers}
          onLayerChange={handleLayerChange}
          compact={isMobile}
          wind={windStatus}
          optionsOpen={optionsOpen}
          onToggleOptions={() => setOptionsOpen((o) => !o)}
        />
        {!isMobile && notice}
      </div>

      {isMobile && notice && !optionsOpen && <div className="sheet">{notice}</div>}

      {showKey && <MapKey layers={layers} style={style} windShown={windStatus.state === "shown"} />}
    </div>
  );
};

export default Map;
