import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import mapboxgl, { GeolocateControl, NavigationControl, ScaleControl } from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Box, useMediaQuery } from "@mui/material";
import TopBar from "./TopBar";
import LayerPanel from "./LayerPanel";
import TrailPanel from "./TrailPanel";
import MapLegend from "./MapLegend";
import { useMapLayers } from "../hooks/useMapLayers";
import { sampleProfile } from "../utils/elevation";
import { calculateDistance } from "../utils/mapUtils";
import { SnowEffect } from "../utils/snowEffect";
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
import { glassPanel, ui } from "../theme";

type LineFeature = GeoJSON.Feature<GeoJSON.LineString, Record<string, string>>;

const DEFAULT_LAYERS: LayerVisibility = {
  trails: true,
  hillshade: true,
  contours: true,
  cliffs: true,
  snowIndex: true,
  terrain3d: true,
  snowfall: false,
};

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
  const snow = useRef<SnowEffect | null>(null);
  const scale = useRef<ScaleControl | null>(null);
  const features = useRef<Record<string, LineFeature>>({});
  const selectToken = useRef(0);

  const isMobile = useMediaQuery("(max-width: 640px)");
  const [style, setStyle] = useState<BasemapStyle>(() => stored("mm.style", "dark"));
  const [layers, setLayers] = useState<LayerVisibility>(() => ({ ...DEFAULT_LAYERS, ...stored("mm.layers", {}), snowfall: false }));
  const [exaggeration, setExaggeration] = useState(1.2);
  const [units, setUnits] = useState<Units>(() => stored("mm.units", "imperial"));
  const [layersOpen, setLayersOpen] = useState(false);
  const [trail, setTrail] = useState<Trail | null>(null);
  const [summaries, setSummaries] = useState<TrailSummary[]>([]);

  // refs mirror state for map event handlers registered once
  const live = useRef({ style, layers, exaggeration, isMobile });
  live.current = { style, layers, exaggeration, isMobile };

  useEffect(() => localStorage.setItem("mm.style", JSON.stringify(style)), [style]);
  useEffect(() => localStorage.setItem("mm.layers", JSON.stringify(layers)), [layers]);
  useEffect(() => localStorage.setItem("mm.units", JSON.stringify(units)), [units]);

  /** Padding that keeps a framed line clear of the floating panels. */
  const framePadding = useCallback(
    () =>
      live.current.isMobile
        ? { top: 150, bottom: Math.round(window.innerHeight * 0.5), left: 40, right: 40 }
        : { top: 80, bottom: 80, left: 400, right: 440 },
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
        description: (p.description || "").trim(),
        color: p.stroke || ui.accent,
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

  const applyTerrain = useCallback((on: boolean, exag: number) => {
    const m = map.current;
    if (!m) return;
    // also clears any terrain the basemap style brings with it
    m.setTerrain(on && m.getSource("mapbox-dem") ? { source: "mapbox-dem", exaggeration: exag } : null);
  }, []);

  const onStyleLoaded = useCallback(() => {
    const m = map.current;
    if (!m) return;
    const { style: s, layers: v, exaggeration: e } = live.current;
    setupMapLayers(s, v);
    applyTerrain(v.terrain3d, e);
    m.setFog(FOG[s]);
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
          list.push({ id: p.id, name: (p.title || "Unnamed line").trim(), color: p.stroke || ui.accent, lengthKm });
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
      pitch: 60,
      bearing: -15,
      attributionControl: false,
    });
    map.current = m;
    m.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");
    m.addControl(new NavigationControl({ visualizePitch: true }), "bottom-right");
    m.addControl(
      new GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true, showUserHeading: true }),
      "bottom-right"
    );
    scale.current = new ScaleControl({ maxWidth: 110, unit: stored<Units>("mm.units", "imperial") });
    m.addControl(scale.current, "bottom-left");

    m.on("style.load", onStyleLoaded);
    m.on("load", () => {
      snow.current = new SnowEffect(m);
    });
    return () => {
      snow.current?.stop();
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
    setLayers(next);
    live.current.layers = next;
    const m = map.current;
    if (!m) return;
    if (key === "terrain3d") {
      applyTerrain(value, exaggeration);
      m.easeTo({ pitch: value ? 60 : 0, duration: 900 });
    } else if (key === "snowfall") {
      if (value) snow.current?.start(150);
      else snow.current?.stop();
    } else {
      applyVisibility(next);
    }
  };

  const handleExaggeration = (v: number) => {
    setExaggeration(v);
    if (layers.terrain3d) applyTerrain(true, v);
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
  const showLegend = !layersOpen && (layers.cliffs || layers.snowIndex) && !(isMobile && trail);

  const layerPanel = useMemo(
    () => (
      <LayerPanel
        token={token}
        style={style}
        onStyleChange={handleStyleChange}
        layers={layers}
        onLayerChange={handleLayerChange}
        exaggeration={exaggeration}
        onExaggerationChange={handleExaggeration}
        units={units}
        onUnitsChange={setUnits}
        bare={isMobile}
      />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token, style, layers, exaggeration, units, isMobile]
  );

  return (
    <Box sx={{ position: "relative", width: "100%", height: "100%", background: "#0b0e12" }}>
      <Box ref={container} sx={{ position: "absolute", inset: 0 }} />

      {/* left column: brand, search, layers */}
      <Box
        sx={{
          position: "absolute",
          top: isMobile ? 10 : 16,
          left: isMobile ? 10 : 16,
          right: isMobile ? 10 : "auto",
          width: isMobile ? "auto" : 352,
          bottom: isMobile ? "auto" : 16,
          display: "flex",
          flexDirection: "column",
          gap: 1.25,
          pointerEvents: "none",
          zIndex: 3,
          "& > *": { pointerEvents: "auto" },
        }}
      >
        <TopBar
          trails={summaries}
          units={units}
          onPick={(id) => {
            select(id, true);
            if (isMobile) setLayersOpen(false);
          }}
          layersOpen={layersOpen}
          onToggleLayers={() => setLayersOpen((o) => !o)}
        />
        {layersOpen && !isMobile && <Box sx={{ minHeight: 0, flex: "0 1 auto", display: "flex", flexDirection: "column" }}>{layerPanel}</Box>}
      </Box>

      {/* line details: floating card on desktop, bottom sheet on mobile */}
      {trail && !(isMobile && layersOpen) && (
        <Box
          sx={
            isMobile
              ? {
                  ...glassPanel,
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  maxHeight: "58%",
                  borderRadius: "18px 18px 0 0",
                  display: "flex",
                  flexDirection: "column",
                  zIndex: 4,
                }
              : { position: "absolute", top: 16, right: 16, width: 392, maxHeight: "calc(100% - 200px)", display: "flex", flexDirection: "column", zIndex: 3 }
          }
        >
          {isMobile && <Box sx={{ width: 36, height: 4, borderRadius: 2, background: ui.lineStrong, mx: "auto", mt: 1 }} />}
          <TrailPanel
            trail={trail}
            units={units}
            onClose={closeTrail}
            onHover={handleProfileHover}
            onZoomTo={zoomToTrail}
            bare={isMobile}
          />
        </Box>
      )}

      {/* mobile layers sheet */}
      {isMobile && layersOpen && (
        <Box
          sx={{
            ...glassPanel,
            background: "rgba(13,16,21,0.92)",
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            maxHeight: "68%",
            borderRadius: "18px 18px 0 0",
            display: "flex",
            flexDirection: "column",
            zIndex: 4,
          }}
        >
          <Box sx={{ width: 36, height: 4, borderRadius: 2, background: ui.lineStrong, mx: "auto", mt: 1, flexShrink: 0 }} />
          <Box sx={{ overflowY: "auto" }}>{layerPanel}</Box>
        </Box>
      )}

      {showLegend && <MapLegend cliffs={layers.cliffs} snow={layers.snowIndex} mobile={isMobile} />}
    </Box>
  );
};

export default Map;
