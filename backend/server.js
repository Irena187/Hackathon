const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const graph = require("./graph");
const dijkstra = require("./dijkstra");

let trafficData = {};

// --- Hardcoded intersection coordinates ---
const nodeCoords = {
  A: [42.698, 23.322],
  B: [42.699, 23.330],
  C: [42.702, 23.335],
  D: [42.705, 23.340],
  E: [42.708, 23.345]
};

// Find the node closest to GPS
function getNearestNode(lat, lng) {
  let nearest = null;
  let bestDist = Infinity;

  for (let node in nodeCoords) {
    const [nlat, nlng] = nodeCoords[node];
    const d = Math.hypot(lat - nlat, lng - nlng);
    if (d < bestDist) {
      bestDist = d;
      nearest = node;
    }
  }
  return nearest;
}

// Receive camera traffic
app.post("/traffic", (req, res) => {
  const { intersection, traffic } = req.body;

  if (!intersection || traffic === undefined) {
    return res.status(400).json({ error: "Invalid data" });
  }

  trafficData[intersection] = traffic;
  console.log("Updated traffic:", trafficData);

  res.json({ status: "ok" });
});

// Calculate routes
app.get("/routes", (req, res) => {
  let { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({ error: "Missing start or end" });
  }

  // Handle CURRENT
  if (start === "CURRENT") {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    start = getNearestNode(lat, lng);
    console.log("Converted CURRENT →", start);
  }

  // Best route
  const bestRoute = dijkstra(graph, start, end, trafficData);

  // Find busiest node
  let busiest =
    Object.entries(trafficData).sort((a, b) => b[1] - a[1])[0]?.[0];

  // Alternative route (remove busiest)
  let altGraph = JSON.parse(JSON.stringify(graph));
  if (busiest) {
    delete altGraph[busiest];
    for (let node in altGraph) delete altGraph[node][busiest];
  }

  const alternativeRoute = dijkstra(altGraph, start, end, trafficData);

  res.json({
    bestRoute,
    alternativeRoute,
    trafficData
  });
});

app.listen(3000, "0.0.0.0", () =>
  console.log("Backend running on http://localhost:3000")
);
