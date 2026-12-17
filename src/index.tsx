import Map from "./components/Map";

const token = import.meta.env.VITE_MAPBOX_TOKEN;
if (!token) console.error("VITE_MAPBOX_TOKEN is not set: copy .env.example to .env.local and add a Mapbox token.");

const Index = () => <Map token={token ?? ""} />;

export default Index;
