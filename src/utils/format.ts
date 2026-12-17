import type { Units } from "../types/map";

const FT = 3.28084;
const MI = 0.621371;

export const fmtElevation = (m: number, units: Units) =>
  units === "imperial"
    ? `${Math.round(m * FT).toLocaleString()} ft`
    : `${Math.round(m).toLocaleString()} m`;

export const fmtDistance = (km: number, units: Units) => {
  if (units === "imperial") {
    const mi = km * MI;
    return mi < 0.2 ? `${Math.round(km * 1000 * FT).toLocaleString()} ft` : `${mi.toFixed(2)} mi`;
  }
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(2)} km`;
};

/** Split "1,234 ft" into value + unit for typographic treatment. */
export const splitUnit = (s: string) => {
  const i = s.lastIndexOf(" ");
  return { value: s.slice(0, i), unit: s.slice(i + 1) };
};

export const elevationValue = (m: number, units: Units) => (units === "imperial" ? m * FT : m);
export const distanceValue = (km: number, units: Units) => (units === "imperial" ? km * MI : km);
export const elevationUnit = (units: Units) => (units === "imperial" ? "ft" : "m");
export const distanceUnit = (units: Units) => (units === "imperial" ? "mi" : "km");
