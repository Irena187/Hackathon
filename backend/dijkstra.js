function dijkstra(graph, start, end, traffic) {
  let dist = {};
  let prev = {};
  let pq = new Set(Object.keys(graph));

  for (let node of pq) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist[start] = 0;

  while (pq.size > 0) {
    let u = [...pq].reduce((a, b) => (dist[a] < dist[b] ? a : b));
    pq.delete(u);

    if (u === end) break;

    for (let v in graph[u]) {
      let baseCost = graph[u][v];
      let trafficCost = traffic[v] || 0;
      let weight = baseCost + trafficCost;

      let alt = dist[u] + weight;

      if (alt < dist[v]) {
        dist[v] = alt;
        prev[v] = u;
      }
    }
  }

  let path = [];
  let u = end;

  while (prev[u]) {
    path.unshift(u);
    u = prev[u];
  }

  path.unshift(start);
  return path;
}

module.exports = dijkstra;
