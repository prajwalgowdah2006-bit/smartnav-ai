const fs = require('fs');
const path = require('path');

const dataFilePath = path.join(__dirname, 'buildingData.json');
const layoutFilePath = path.join(__dirname, 'floorLayouts.json');

class DataStore {
  constructor() {
    this.data = null;
    this.layouts = null;
    this.load();
  }

  load() {
    try {
      const raw = fs.readFileSync(dataFilePath, 'utf8');
      this.data = JSON.parse(raw);
    } catch (err) {
      console.error('Failed to load buildingData.json, using fallback:', err.message);
    }

    try {
      const rawLayout = fs.readFileSync(layoutFilePath, 'utf8');
      this.layouts = JSON.parse(rawLayout);
    } catch (err) {
      console.error('Failed to load floorLayouts.json:', err.message);
    }
  }

  save() {
    try {
      fs.writeFileSync(dataFilePath, JSON.stringify(this.data, null, 2), 'utf8');
      return true;
    } catch (err) {
      console.error('Failed to save buildingData.json:', err.message);
      return false;
    }
  }

  getBuildingInfo() {
    return this.data.building;
  }

  getCategories() {
    return this.data.categories;
  }

  getLocations() {
    return this.data.locations;
  }

  getLocationById(id) {
    if (!id) return null;
    return this.data.locations.find(
      loc => loc.id.toLowerCase() === id.toLowerCase() ||
             loc.qrCode.toLowerCase() === id.toLowerCase() ||
             loc.roomNumber.toLowerCase() === id.toLowerCase()
    ) || null;
  }

  getNodes() {
    return this.data.nodes;
  }

  getNodeById(nodeId) {
    return this.data.nodes.find(n => n.id === nodeId);
  }

  getEdges() {
    return this.data.edges;
  }

  getEmergencyData() {
    return this.data.emergency;
  }

  getFloorLayout(floorId) {
    if (!this.layouts || !this.layouts.floors) return null;
    return this.layouts.floors[String(floorId)] || null;
  }

  getAllFloorLayouts() {
    return this.layouts;
  }

  // Location Management
  addLocation(location) {
    if (!location.id || !location.name) throw new Error('Location ID and Name are required');
    const existingIndex = this.data.locations.findIndex(l => l.id === location.id);
    if (existingIndex >= 0) {
      this.data.locations[existingIndex] = { ...this.data.locations[existingIndex], ...location };
    } else {
      this.data.locations.push(location);
    }
    this.save();
    return location;
  }

  updateLocation(id, updates) {
    const loc = this.data.locations.find(l => l.id === id);
    if (!loc) return null;
    Object.assign(loc, updates);
    this.save();
    return loc;
  }

  deleteLocation(id) {
    const idx = this.data.locations.findIndex(l => l.id === id);
    if (idx === -1) return false;
    this.data.locations.splice(idx, 1);
    this.save();
    return true;
  }

  // Blocked Routes Management
  setEdgeBlocked(from, to, isBlocked = true) {
    let updated = false;
    this.data.edges.forEach(edge => {
      if ((edge.from === from && edge.to === to) || (edge.from === to && edge.to === from)) {
        edge.isBlocked = isBlocked;
        updated = true;
      }
    });
    if (updated) this.save();
    return updated;
  }

  toggleEdgeBlock(from, to) {
    let newState = null;
    this.data.edges.forEach(edge => {
      if ((edge.from === from && edge.to === to) || (edge.from === to && edge.to === from)) {
        edge.isBlocked = !edge.isBlocked;
        newState = edge.isBlocked;
      }
    });
    if (newState !== null) this.save();
    return newState;
  }

  // Node & Edge Addition
  addNode(node) {
    if (!node.id || !node.name) throw new Error('Node ID and Name are required');
    const existing = this.data.nodes.findIndex(n => n.id === node.id);
    if (existing >= 0) {
      this.data.nodes[existing] = { ...this.data.nodes[existing], ...node };
    } else {
      this.data.nodes.push(node);
    }
    this.save();
    return node;
  }

  addEdge(edge) {
    if (!edge.from || !edge.to || edge.distance === undefined) throw new Error('From, to, and distance required');
    const existing = this.data.edges.findIndex(
      e => (e.from === edge.from && e.to === edge.to) || (e.from === edge.to && e.to === edge.from)
    );
    if (existing >= 0) {
      this.data.edges[existing] = { ...this.data.edges[existing], ...edge };
    } else {
      this.data.edges.push(edge);
    }
    this.save();
    return edge;
  }

  deleteEdge(from, to) {
    const idx = this.data.edges.findIndex(
      e => (e.from === from && e.to === to) || (e.from === to && e.to === from)
    );
    if (idx === -1) return false;
    this.data.edges.splice(idx, 1);
    this.save();
    return true;
  }
}

module.exports = new DataStore();
