import type { BasemapStyle, LayerVisibility } from "../types/map";

/** Map key on a small sign plank. Lists only what is switched on. */
const MapKey = ({ layers, style, windShown }: { layers: LayerVisibility; style: BasemapStyle; windShown: boolean }) => {
  const light = style === "outdoors";
  return (
    <div className="plank key" aria-label="Map key">
      <div className="key-t routed">Map key</div>
      {layers.trails && (
        <>
          <div className="key-r">
            <i className={light ? "sw-line" : "sw-line on-dark"} />
            Ski line
          </div>
          <div className="key-r">
            <i className="sw-sel" />
            Line on the notice
          </div>
        </>
      )}
      {layers.cliffs && (
        <>
          <div className="key-r">
            <i style={{ background: "#f59e0b" }} />
            Cliff band, 40–50°
          </div>
          <div className="key-r">
            <i style={{ background: "#dc2626" }} />
            Cliff band, over 50°
          </div>
        </>
      )}
      {layers.wind && windShown && (
        <div className="key-r">
          <i className={light ? "sw-wind" : "sw-wind on-dark"} />
          Wind, faster streaks are stronger
        </div>
      )}
      {layers.snowIndex && (
        <div className="key-r">
          <i style={{ background: "linear-gradient(90deg, #93c5fd, #ffffff)" }} />
          Snow lasts longest
        </div>
      )}
    </div>
  );
};

export default MapKey;
