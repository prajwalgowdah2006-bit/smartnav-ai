/**
 * Dijkstra Shortest Path Navigation Engine
 * Supports multi-floor navigation, vertical transitions (stairs/elevators),
 * dynamic blocked edge avoidance, and accessibility preferences.
 */

class GraphRoutingEngine {
  constructor(nodes, edges) {
    this.nodes = new Map();
    nodes.forEach(n => this.nodes.set(n.id, n));
    this.edges = edges;
  }

  buildAdjacency(options = {}) {
    const { avoidBlocked = true, wheelchairOnly = false, preferElevator = false, avoidElevator = false } = options;
    const adj = new Map();

    this.nodes.forEach((_, id) => adj.set(id, []));

    for (const edge of this.edges) {
      if (avoidBlocked && edge.isBlocked) {
        continue; // Skip blocked corridor/door
      }

      // Wheelchair accessibility check
      if (wheelchairOnly && edge.type === 'stairs') {
        continue;
      }

      let weight = edge.distance;

      // Vertical transitions weight adjustments based on user preferences
      if (edge.type === 'stairs') {
        if (preferElevator) weight += 40; // Penalty on stairs
      } else if (edge.type === 'elevator') {
        if (avoidElevator) weight += 40; // Penalty on elevator
        else weight += 5; // Slight elevator wait penalty
      }

      // Indoor edges are bidirectional unless specified
      adj.get(edge.from)?.push({ to: edge.to, weight, edge });
      adj.get(edge.to)?.push({ to: edge.from, weight, edge });
    }

    return adj;
  }

  findShortestPath(startNodeId, targetNodeId, options = {}) {
    if (!this.nodes.has(startNodeId)) {
      return { found: false, error: `Start node '${startNodeId}' not found in building graph.` };
    }
    if (!this.nodes.has(targetNodeId)) {
      return { found: false, error: `Target node '${targetNodeId}' not found in building graph.` };
    }

    if (startNodeId === targetNodeId) {
      const node = this.nodes.get(startNodeId);
      return {
        found: true,
        path: [node],
        totalDistance: 0,
        estimatedTimeSeconds: 0,
        floorsTraversed: [node.floor],
        floorTransitions: [],
        edgesUsed: []
      };
    }

    const adj = this.buildAdjacency(options);
    const distances = new Map();
    const previous = new Map();
    const prevEdge = new Map();
    const unvisited = new Set();

    this.nodes.forEach((_, id) => {
      distances.set(id, Infinity);
      unvisited.add(id);
    });

    distances.set(startNodeId, 0);

    while (unvisited.size > 0) {
      // Find node with minimum distance
      let current = null;
      let minDistance = Infinity;

      for (const node of unvisited) {
        const d = distances.get(node);
        if (d < minDistance) {
          minDistance = d;
          current = node;
        }
      }

      if (current === null || minDistance === Infinity) {
        break; // No reachable remaining nodes
      }

      if (current === targetNodeId) {
        break; // Found destination!
      }

      unvisited.delete(current);

      const neighbors = adj.get(current) || [];
      for (const neighbor of neighbors) {
        if (!unvisited.has(neighbor.to)) continue;

        const alt = distances.get(current) + neighbor.weight;
        if (alt < distances.get(neighbor.to)) {
          distances.set(neighbor.to, alt);
          previous.set(neighbor.to, current);
          prevEdge.set(neighbor.to, neighbor.edge);
        }
      }
    }

    if (!previous.has(targetNodeId)) {
      return {
        found: false,
        error: 'No available route found. The path may be blocked or inaccessible.'
      };
    }

    // Reconstruct path
    const pathIds = [];
    const edgesUsed = [];
    let curr = targetNodeId;
    while (curr) {
      pathIds.unshift(curr);
      const edge = prevEdge.get(curr);
      if (edge) edgesUsed.unshift(edge);
      curr = previous.get(curr);
    }

    const pathNodes = pathIds.map(id => this.nodes.get(id));

    // Calculate real physical distance (using edge.distance, ignoring preference penalties)
    let totalPhysicalDistance = 0;
    const floorTransitions = [];
    const floorsSet = new Set();

    for (let i = 0; i < pathNodes.length; i++) {
      floorsSet.add(pathNodes[i].floor);
      if (i > 0) {
        const prevNode = pathNodes[i - 1];
        const currentNode = pathNodes[i];
        const edge = edgesUsed[i - 1];
        totalPhysicalDistance += (edge?.distance || 10);

        if (prevNode.floor !== currentNode.floor) {
          floorTransitions.push({
            fromFloor: prevNode.floor,
            toFloor: currentNode.floor,
            type: edge?.type === 'elevator' ? 'elevator' : 'stairs',
            atNodeId: prevNode.id,
            toNodeId: currentNode.id
          });
        }
      }
    }

    // Walking speed: ~1.1 meters/sec (4 km/h), plus 15s per floor change
    const walkTime = Math.ceil(totalPhysicalDistance / 1.1) + (floorTransitions.length * 15);

    return {
      found: true,
      path: pathNodes,
      totalDistance: Math.round(totalPhysicalDistance),
      estimatedTimeSeconds: walkTime,
      floorsTraversed: Array.from(floorsSet).sort(),
      floorTransitions,
      edgesUsed
    };
  }

  // Find Alternative Route (e.g. Accessible Route via Elevator, or secondary staircase)
  findAlternativeRoute(startNodeId, targetNodeId, primaryPath) {
    const primaryUsesStairs = primaryPath.edgesUsed.some(e => e.type === 'stairs');
    const primaryUsesElevator = primaryPath.edgesUsed.some(e => e.type === 'elevator');

    let altOptions = {};
    if (primaryUsesStairs) {
      // Try finding a route that prefers elevator
      altOptions = { preferElevator: true };
    } else if (primaryUsesElevator) {
      // Try route that prefers stairs
      altOptions = { avoidElevator: true };
    } else {
      return null;
    }

    const altRoute = this.findShortestPath(startNodeId, targetNodeId, altOptions);
    if (!altRoute.found) return null;

    // Check if it is actually different
    const isSame = altRoute.path.length === primaryPath.path.length &&
      altRoute.path.every((node, idx) => node.id === primaryPath.path[idx].id);

    if (isSame) return null;

    return {
      ...altRoute,
      label: primaryUsesStairs ? 'Elevator Accessible Route' : 'Stairs Alternative Route'
    };
  }

  // Find Nearest Emergency Exit Node from current position
  findNearestExit(startNodeId) {
    const exitNodes = Array.from(this.nodes.values()).filter(n => n.isExit || n.type === 'exit' || n.type === 'entrance');
    if (!exitNodes.length) return null;

    let bestRoute = null;
    let minDistance = Infinity;

    for (const exitNode of exitNodes) {
      const result = this.findShortestPath(startNodeId, exitNode.id, { avoidBlocked: true });
      if (result.found && result.totalDistance < minDistance) {
        minDistance = result.totalDistance;
        bestRoute = {
          ...result,
          exitNode
        };
      }
    }

    return bestRoute;
  }
}

module.exports = GraphRoutingEngine;
