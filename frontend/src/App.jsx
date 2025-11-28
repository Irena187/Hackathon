import { useState } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup } from "react-leaflet";

export default function App() {
  const [route, setRoute] = useState([]);

  // --- REAL LOCATIONS IN STARA ZAGORA ---
  const points = {
    start: {
      name: "Mall Galleria",
      coord: [42.432240, 25.624130]
    },
    end: {
      name: "PPMG Geo Milev",
      coord: [42.428950, 25.634880]
    },
    intersection1: {
      name: "Intersection 1",
      coord: [42.431450, 25.628300]
    },
    intersection2: {
      name: "Intersection 2",
      coord: [42.430350, 25.631950]
    }
  };

  async function calculate() {
    const apiKey = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjRjNjliOWEyNzJmYzQ1OWI5ZTNiNjMxMDI5YTBmNmE4IiwiaCI6Im11cm11cjY0In0=";

    const startCoord = [points.start.coord[1], points.start.coord[0]]; // lng, lat
    const endCoord = [points.end.coord[1], points.end.coord[0]];       // lng, lat

    const response = await fetch(
      "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
      {
        method: "POST",
        headers: {
          "Authorization": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          coordinates: [startCoord, endCoord]
        }),
      }
    );

    const data = await response.json();

    // Convert route to Leaflet coords [lat, lng]
    setRoute(data.features[0].geometry.coordinates.map(c => [c[1], c[0]]));
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Ambulance Route Planner</h1>

      <button onClick={calculate}>Calculate Real Route</button>

      {/* MAP */}
      <div style={{ height: "500px", marginTop: 20 }}>
        <MapContainer
          center={[42.4315, 25.6280]}  // Center between Galleria and Geo Milev
          zoom={15}
          style={{ height: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {/* BEST ROUTE (REAL ROADS) */}
          {route.length > 0 && (
            <Polyline positions={route} color="blue" weight={6} />
          )}

          {/* MARKERS */}
          {Object.values(points).map((p) => (
            <Marker key={p.name} position={p.coord}>
              <Popup>{p.name}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
