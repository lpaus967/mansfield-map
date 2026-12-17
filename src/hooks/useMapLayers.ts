import { useCallback, useRef } from "react";
import mapboxgl from "mapbox-gl";
import {
  DEM_BOUNDS,
  DEM_TILESET,
  TRAILS_URL,
  type BasemapStyle,
  type LayerVisibility,
} from "../types/map";
import { th } from "../theme";

const TRAILS = "backCountry";

/** Bottom to top. */
const LAYER_ORDER = [
  "hillshade",
  "snow-probability-layer",
  "cliff-areas-layer",
  "contours",
  "trails-casing",
  "trails-line",
  "trails-selected-casing",
  "trails-selected",
  "trails-label",
];

/** Which map layers each UI toggle controls. */
const TOGGLE_LAYERS: Partial<Record<keyof LayerVisibility, string[]>> = {
  trails: ["trails-casing", "trails-line", "trails-selected-casing", "trails-selected", "trails-label"],
  hillshade: ["hillshade"],
  contours: ["contours"],
  cliffs: ["cliff-areas-layer"],
  snowIndex: ["snow-probability-layer"],
};

const isLight = (style: BasemapStyle) => style === "outdoors";

// Lines are drawn like the trail map at a trailhead kiosk: dark wood on the light chart,
// routed cream on aerial and dark. The selected line is sign-paint yellow on a dark casing.
const lineColors = (style: BasemapStyle) =>
  isLight(style)
    ? { line: "#3b2f25", casing: "rgba(241,230,200,0.95)", contour: "#6a5a48", label: "#3b2f25", halo: th.paper }
    : { line: th.route, casing: "rgba(43,33,24,0.8)", contour: th.route, label: th.route, halo: th.woodDark };

export interface MapLayerCallbacks {
  /** a line on the map was clicked (null = empty map clicked) */
  onSelect: (feature: mapboxgl.GeoJSONFeature | null) => void;
}

export const useMapLayers = (
  map: React.MutableRefObject<mapboxgl.Map | null>,
  token: string,
  callbacks: MapLayerCallbacks
) => {
  const selectedId = useRef<string | null>(null);
  const hoveredId = useRef<string | number | null>(null);
  const cb = useRef(callbacks);
  cb.current = callbacks;
  const tooltip = useRef<mapboxgl.Popup | null>(null);
  const handlersBound = useRef(false);

  const maintainLayerOrder = useCallback(() => {
    const m = map.current;
    if (!m) return;
    for (const id of LAYER_ORDER) if (m.getLayer(id)) m.moveLayer(id);
  }, [map]);

  const applySelection = useCallback(() => {
    const m = map.current;
    if (!m) return;
    const filter: mapboxgl.FilterSpecification = ["==", ["get", "id"], selectedId.current ?? "__none__"];
    for (const id of ["trails-selected", "trails-selected-casing"]) if (m.getLayer(id)) m.setFilter(id, filter);
  }, [map]);

  const setSelected = useCallback(
    (id: string | null) => {
      selectedId.current = id;
      applySelection();
    },
    [applySelection]
  );

  const applyVisibility = useCallback(
    (v: LayerVisibility) => {
      const m = map.current;
      if (!m) return;
      for (const [key, ids] of Object.entries(TOGGLE_LAYERS)) {
        for (const id of ids!) {
          if (m.getLayer(id)) m.setLayoutProperty(id, "visibility", v[key as keyof LayerVisibility] ? "visible" : "none");
        }
      }
    },
    [map]
  );

  const addSources = (m: mapboxgl.Map) => {
    if (!m.getSource("mapbox-dem")) {
      m.addSource("mapbox-dem", {
        type: "raster-dem",
        // Request lossless .pngraw tiles directly: a mapbox:// url makes GL JS
        // fetch lossy .webp, which corrupts the encoded elevations.
        tiles: [`https://api.mapbox.com/v4/${DEM_TILESET}/{z}/{x}/{y}@2x.pngraw?access_token=${token}`],
        encoding: "mapbox",
        // 512px tiles declared as 256 -> GL JS loads one zoom deeper = 2x terrain detail
        tileSize: 256,
        minzoom: 8,
        maxzoom: 16,
        bounds: DEM_BOUNDS,
        attribution: "Lidar © VCGI, USGS 3DEP",
      });
    }
    if (!m.getSource(TRAILS)) {
      m.addSource(TRAILS, { type: "geojson", data: TRAILS_URL, promoteId: "id" });
    }
    if (!m.getSource("contours")) {
      m.addSource("contours", { type: "vector", url: "mapbox://mapbox.mapbox-terrain-v2" });
    }
    // Overlays built from the lidar DEM: 512px PNGs with transparency, fetched as
    // lossless @2x PNG and declared 256 so they stay sharp on high-DPI screens.
    if (!m.getSource("cliff-areas-raster")) {
      m.addSource("cliff-areas-raster", {
        type: "raster",
        tiles: [`https://api.mapbox.com/v4/driftwise.zu5ba6/{z}/{x}/{y}@2x.png?access_token=${token}`],
        tileSize: 256,
        minzoom: 11,
        maxzoom: 16,
        bounds: [-72.87544, 44.48332, -72.73396, 44.59079],
      });
    }
    if (!m.getSource("snow-probability-raster")) {
      m.addSource("snow-probability-raster", {
        type: "raster",
        tiles: [`https://api.mapbox.com/v4/driftwise.d0tfbn/{z}/{x}/{y}@2x.png?access_token=${token}`],
        tileSize: 256,
        minzoom: 9,
        maxzoom: 14,
        bounds: [-72.96293, 44.41915, -72.64283, 44.65589],
      });
    }
  };

  const addLayers = (m: mapboxgl.Map, style: BasemapStyle, v: LayerVisibility) => {
    const c = lineColors(style);
    const vis = (on: boolean) => (on ? "visible" : "none") as "visible" | "none";
    const add = (layer: mapboxgl.LayerSpecification) => {
      if (!m.getLayer(layer.id)) m.addLayer(layer);
    };

    add({
      id: "hillshade",
      type: "hillshade",
      source: "mapbox-dem",
      layout: { visibility: vis(v.hillshade) },
      paint: {
        "hillshade-exaggeration": isLight(style) ? 0.45 : 0.8,
        "hillshade-illumination-direction": 315,
        "hillshade-shadow-color": isLight(style) ? "#4a4036" : "#000000",
        "hillshade-highlight-color": "#ffffff",
        "hillshade-accent-color": isLight(style) ? "#4a4036" : "#000000",
      },
    });
    add({
      id: "snow-probability-layer",
      type: "raster",
      source: "snow-probability-raster",
      layout: { visibility: vis(v.snowIndex) },
      paint: { "raster-opacity": isLight(style) ? 0.5 : 0.45, "raster-fade-duration": 150 },
    });
    add({
      id: "cliff-areas-layer",
      type: "raster",
      source: "cliff-areas-raster",
      layout: { visibility: vis(v.cliffs) },
      paint: { "raster-opacity": isLight(style) ? 0.75 : 0.85, "raster-fade-duration": 150 },
    });
    add({
      id: "contours",
      type: "line",
      source: "contours",
      "source-layer": "contour",
      layout: { visibility: vis(v.contours), "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": c.contour,
        "line-width": ["match", ["get", "index"], [5, 10], 1.1, 0.5],
        "line-opacity": ["match", ["get", "index"], [5, 10], 0.45, 0.25],
      },
    });
    const zw = (a: number, b: number): mapboxgl.ExpressionSpecification => [
      "interpolate", ["linear"], ["zoom"], 11, a, 16, b,
    ];
    add({
      id: "trails-casing",
      type: "line",
      source: TRAILS,
      layout: { visibility: vis(v.trails), "line-join": "round", "line-cap": "round" },
      paint: { "line-color": c.casing, "line-width": zw(3.5, 8) },
    });
    add({
      id: "trails-line",
      type: "line",
      source: TRAILS,
      layout: { visibility: vis(v.trails), "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": ["case", ["boolean", ["feature-state", "hover"], false], th.yellow, c.line],
        // zoom must be the outermost expression; hover switches the width at each stop
        "line-width": [
          "interpolate", ["linear"], ["zoom"],
          11, ["case", ["boolean", ["feature-state", "hover"], false], 2.5, 1.4],
          16, ["case", ["boolean", ["feature-state", "hover"], false], 5.5, 3.5],
        ],
      },
    });
    add({
      id: "trails-selected-casing",
      type: "line",
      source: TRAILS,
      filter: ["==", ["get", "id"], "__none__"],
      layout: { visibility: vis(v.trails), "line-join": "round", "line-cap": "round" },
      paint: { "line-color": th.woodDark, "line-width": zw(6, 11) },
    });
    add({
      id: "trails-selected",
      type: "line",
      source: TRAILS,
      filter: ["==", ["get", "id"], "__none__"],
      layout: { visibility: vis(v.trails), "line-join": "round", "line-cap": "round" },
      paint: { "line-color": th.yellow, "line-width": zw(3, 6) },
    });
    add({
      id: "trails-label",
      type: "symbol",
      source: TRAILS,
      minzoom: 14.5,
      layout: {
        visibility: vis(v.trails),
        "symbol-placement": "line",
        "text-field": ["get", "title"],
        "text-font": ["DIN Pro Medium", "Arial Unicode MS Regular"],
        "text-size": 12,
        "text-letter-spacing": 0.04,
        "text-max-angle": 30,
        "symbol-spacing": 400,
      },
      paint: { "text-color": c.label, "text-halo-color": c.halo, "text-halo-width": 1.6 },
    });
  };

  const bindHandlers = (m: mapboxgl.Map) => {
    if (handlersBound.current) return;
    handlersBound.current = true;
    tooltip.current = new mapboxgl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 12,
      className: "line-tooltip",
      maxWidth: "260px",
    });

    const clearHover = () => {
      if (hoveredId.current !== null && m.getSource(TRAILS)) {
        m.setFeatureState({ source: TRAILS, id: hoveredId.current }, { hover: false });
      }
      hoveredId.current = null;
      tooltip.current?.remove();
      m.getCanvas().style.cursor = "";
    };

    // Layer-scoped handlers keep working after setStyle(): they're keyed by layer id.
    m.on("mousemove", "trails-casing", (e) => {
      const f = e.features?.[0];
      if (!f || f.id === undefined) return;
      if (hoveredId.current !== f.id) {
        clearHover();
        hoveredId.current = f.id;
        m.setFeatureState({ source: TRAILS, id: f.id }, { hover: true });
      }
      m.getCanvas().style.cursor = "pointer";
      tooltip.current!.setLngLat(e.lngLat).setText(String(f.properties?.title ?? "Unnamed line").trim()).addTo(m);
    });
    m.on("mouseleave", "trails-casing", clearHover);

    m.on("click", (e) => {
      const hits = m.getLayer("trails-casing")
        ? m.queryRenderedFeatures(
            [
              [e.point.x - 6, e.point.y - 6],
              [e.point.x + 6, e.point.y + 6],
            ],
            { layers: ["trails-casing"] }
          )
        : [];
      clearHover();
      cb.current.onSelect(hits[0] ?? null);
    });
  };

  /** (Re)build sources and layers; call after every style load. */
  const setupMapLayers = useCallback(
    (style: BasemapStyle, v: LayerVisibility) => {
      const m = map.current;
      if (!m) return;
      const run = () => {
        addSources(m);
        addLayers(m, style, v);
        applySelection();
        maintainLayerOrder();
        bindHandlers(m);
      };
      // isStyleLoaded() stays false until every tile source has loaded, even inside a
      // "style.load" handler, so it can't gate setup. Try now; wait only if the style
      // itself isn't ready to accept sources yet.
      try {
        run();
      } catch {
        m.once("style.load", run);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [map, token, applySelection, maintainLayerOrder]
  );

  return { setupMapLayers, applyVisibility, setSelected, maintainLayerOrder };
};
