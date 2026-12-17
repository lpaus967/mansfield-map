export interface ElevationPoint {
  /** metres above sea level */
  elevation: number;
  /** km from the start of the line */
  distance: number;
  coordinates: [number, number];
}

export interface Trail {
  id: string;
  name: string;
  description: string;
  /** colour the line's author gave it in the source data */
  color: string;
  coordinates: Array<[number, number]>;
  /** null while the profile is still being sampled */
  elevationData: ElevationPoint[] | null;
}

/** Light-weight entry for search. */
export interface TrailSummary {
  id: string;
  name: string;
  color: string;
  lengthKm: number;
  /** several lines share this name: show their length to tell them apart */
  duplicate?: boolean;
}

export interface MapRef {
  updateHoverMarker: (coordinates: [number, number] | null) => void;
}

export interface MapProps {
  token: string;
}

export type Units = "imperial" | "metric";

export interface LayerVisibility {
  trails: boolean;
  hillshade: boolean;
  contours: boolean;
  cliffs: boolean;
  snowIndex: boolean;
  terrain3d: boolean;
  /** HRRR forecast wind particles; only drawn on the flat (2D) map */
  wind: boolean;
}

export const MANSFIELD_CENTER: [number, number] = [-72.8146, 44.5438];

export const TRAILS_URL =
  "https://gist.githubusercontent.com/liampaus/db98df1f74962a1030ab5d858048c504/raw/7da27f7ae6bfe74f5b481fddc9fd43ab8a498f84/mansfieldTrails.geojson";

/** Terrain-RGB lidar DEM (VCGI 0.35 m at z15-16, USGS 1 m below, USGS 10 m around the edges). */
export const DEM_TILESET = "driftwise.da2wfo";
export const DEM_BOUNDS: [number, number, number, number] = [-72.935, 44.44, -72.672, 44.635];

export const BASEMAP_STYLES = {
  outdoors: "mapbox://styles/driftwise/cmoksqmhl003y01s482bt7l26", // Driftwise Glacial Chart
  satellite: "mapbox://styles/mapbox/satellite-streets-v12",
  dark: "mapbox://styles/mapbox/dark-v11",
} as const;

export type BasemapStyle = keyof typeof BASEMAP_STYLES;
