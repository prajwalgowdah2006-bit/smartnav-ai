const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const dataStore = require('../data/dataStore');

// 1. Get entire navigation graph & status
router.get('/graph', (req, res) => {
  res.json({
    nodes: dataStore.getNodes(),
    edges: dataStore.getEdges(),
    locations: dataStore.getLocations(),
    building: dataStore.getBuildingInfo()
  });
});

// 2. Toggle edge blocked state
router.post('/edge/toggle-block', (req, res) => {
  const { from, to } = req.body;
  if (!from || !to) {
    return res.status(400).json({ message: 'Both "from" and "to" node IDs are required' });
  }

  const newState = dataStore.toggleEdgeBlock(from, to);
  if (newState === null) {
    return res.status(404).json({ message: 'Edge not found' });
  }

  res.json({
    success: true,
    from,
    to,
    isBlocked: newState,
    message: `Corridor ${from} <-> ${to} is now ${newState ? 'BLOCKED' : 'OPEN'}`
  });
});

// 3. Add or update edge
router.post('/edge', (req, res) => {
  try {
    const edge = dataStore.addEdge(req.body);
    res.json({ success: true, edge });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 4. Delete edge
router.delete('/edge', (req, res) => {
  const { from, to } = req.body;
  const deleted = dataStore.deleteEdge(from, to);
  res.json({ success: deleted });
});

// 5. Add or update node
router.post('/node', (req, res) => {
  try {
    const node = dataStore.addNode(req.body);
    res.json({ success: true, node });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 6. Add or update location
router.post('/location', (req, res) => {
  try {
    const location = dataStore.addLocation(req.body);
    res.json({ success: true, location });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 7. Delete location
router.delete('/location/:id', (req, res) => {
  const deleted = dataStore.deleteLocation(req.params.id);
  res.json({ success: deleted });
});

// 8. Generate QR Code for a location
router.get('/qr/generate/:locationId', async (req, res) => {
  try {
    const location = dataStore.getLocationById(req.params.locationId);
    if (!location) {
      return res.status(404).json({ message: 'Location not found' });
    }

    const qrData = location.qrCode || location.id;
    // Generate data URL
    const qrDataUrl = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 400,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    });

    res.json({
      success: true,
      locationId: location.id,
      locationName: location.name,
      roomNumber: location.roomNumber,
      floor: location.floor,
      qrCodeString: qrData,
      qrDataUrl
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. Batch QR Code Generation for all locations (for printable cards)
router.get('/qr/batch', async (req, res) => {
  try {
    const locations = dataStore.getLocations();
    const batch = [];

    for (const loc of locations) {
      const qrData = loc.qrCode || loc.id;
      const qrDataUrl = await QRCode.toDataURL(qrData, {
        errorCorrectionLevel: 'H',
        margin: 2,
        width: 320,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });

      batch.push({
        id: loc.id,
        name: loc.name,
        roomNumber: loc.roomNumber,
        category: loc.category,
        floor: loc.floor,
        floorName: loc.floor === 0 ? 'Ground Floor' : `Floor ${loc.floor}`,
        qrCode: qrData,
        nearbyLandmarks: loc.nearbyLandmarks,
        qrDataUrl
      });
    }

    res.json({
      success: true,
      total: batch.length,
      items: batch
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
