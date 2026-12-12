const express = require('express');
const router = express.Router();
const dataStore = require('../data/dataStore');
const GraphRoutingEngine = require('../engine/dijkstra');
const { generateTurnInstructions } = require('../engine/turnInstructionGenerator');

// Helper to instantiate routing engine
function getRoutingEngine() {
  return new GraphRoutingEngine(dataStore.getNodes(), dataStore.getEdges());
}

// 1. Get Building Metadata
router.get('/building', (req, res) => {
  res.json({
    building: dataStore.getBuildingInfo(),
    categories: dataStore.getCategories(),
    totalLocations: dataStore.getLocations().length
  });
});

// 2. Get Locations (with optional category or search filter)
router.get('/locations', (req, res) => {
  const { category, floor, search } = req.query;
  let list = dataStore.getLocations();

  if (category && category !== 'All') {
    list = list.filter(l => l.category.toLowerCase() === category.toLowerCase());
  }

  if (floor !== undefined && floor !== 'All' && floor !== '') {
    list = list.filter(l => String(l.floor) === String(floor));
  }

  if (search) {
    const s = search.toLowerCase();
    list = list.filter(l =>
      l.name.toLowerCase().includes(s) ||
      l.roomNumber.toLowerCase().includes(s) ||
      l.category.toLowerCase().includes(s) ||
      l.nearbyLandmarks.toLowerCase().includes(s)
    );
  }

  res.json(list);
});

// 3. Scan QR Code & Identify Location
router.get('/location/qr/:code', (req, res) => {
  const code = (req.params.code || '').trim();
  const location = dataStore.getLocationById(code);

  if (!location) {
    return res.status(404).json({
      success: false,
      message: `Unknown QR code: "${code}". No matching registered location found.`
    });
  }

  res.json({
    success: true,
    message: 'Your current location has been identified.',
    location: {
      ...location,
      buildingName: dataStore.getBuildingInfo().name,
      floorLabel: location.floor === 0 ? 'Ground Floor' : `Floor ${location.floor}`
    }
  });
});

// 4. Get Location by ID
router.get('/location/:id', (req, res) => {
  const location = dataStore.getLocationById(req.params.id);
  if (!location) {
    return res.status(404).json({ message: 'Location not found' });
  }
  res.json(location);
});

// 5. Calculate Route (Dijkstra Shortest Path)
router.post('/navigate', (req, res) => {
  const { fromId, toId, wheelchairOnly = false, preferElevator = false } = req.body;

  if (!fromId || !toId) {
    return res.status(400).json({ message: 'fromId and toId are required' });
  }

  const fromLocation = dataStore.getLocationById(fromId);
  const toLocation = dataStore.getLocationById(toId);

  const startNodeId = fromLocation ? fromLocation.nodeId : fromId;
  const targetNodeId = toLocation ? toLocation.nodeId : toId;

  const routingEngine = getRoutingEngine();
  const primaryResult = routingEngine.findShortestPath(startNodeId, targetNodeId, {
    avoidBlocked: true,
    wheelchairOnly,
    preferElevator
  });

  if (!primaryResult.found) {
    return res.status(404).json({
      success: false,
      error: primaryResult.error || 'No route could be calculated. The destination may be unreachable due to blocked corridors.'
    });
  }

  const locations = dataStore.getLocations();
  const instructions = generateTurnInstructions(primaryResult.path, primaryResult.edgesUsed, locations);

  // Check for alternative route
  const alternativeResult = routingEngine.findAlternativeRoute(startNodeId, targetNodeId, primaryResult);
  let alternativeRoute = null;
  if (alternativeResult && alternativeResult.found) {
    alternativeRoute = {
      ...alternativeResult,
      instructions: generateTurnInstructions(alternativeResult.path, alternativeResult.edgesUsed, locations)
    };
  }

  res.json({
    success: true,
    from: fromLocation || { id: fromId, name: startNodeId },
    to: toLocation || { id: toId, name: targetNodeId },
    primaryRoute: {
      ...primaryResult,
      instructions
    },
    alternativeRoute
  });
});

// 6. Emergency Evacuation Route
router.post('/emergency/evacuate', (req, res) => {
  const { currentLocationId = 'MAIN_GATE_GROUND' } = req.body;
  const fromLocation = dataStore.getLocationById(currentLocationId);
  const startNodeId = fromLocation ? fromLocation.nodeId : currentLocationId;

  const routingEngine = getRoutingEngine();
  const nearestExitRoute = routingEngine.findNearestExit(startNodeId);

  if (!nearestExitRoute || !nearestExitRoute.found) {
    return res.status(404).json({
      success: false,
      message: 'No safe evacuation route found. Please follow on-site emergency staff instructions.'
    });
  }

  const locations = dataStore.getLocations();
  const instructions = generateTurnInstructions(nearestExitRoute.path, nearestExitRoute.edgesUsed, locations);

  res.json({
    success: true,
    emergencyMode: true,
    evacuationExit: nearestExitRoute.exitNode,
    totalDistance: nearestExitRoute.totalDistance,
    estimatedTimeSeconds: nearestExitRoute.estimatedTimeSeconds,
    floorsTraversed: nearestExitRoute.floorsTraversed,
    instructions,
    path: nearestExitRoute.path
  });
});

// 7. Emergency Contacts & Safety Info
router.get('/emergency/info', (req, res) => {
  res.json(dataStore.getEmergencyData());
});

// 8. Floor Blueprint Layout
router.get('/layouts', (req, res) => {
  res.json(dataStore.getAllFloorLayouts());
});

router.get('/layouts/:floor', (req, res) => {
  const layout = dataStore.getFloorLayout(req.params.floor);
  if (!layout) {
    return res.status(404).json({ message: 'Floor layout not found' });
  }
  res.json(layout);
});

module.exports = router;
