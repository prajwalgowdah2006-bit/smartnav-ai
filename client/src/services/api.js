const API_BASE = '/api';

export async function fetchBuildingInfo() {
  const res = await fetch(`${API_BASE}/building`);
  if (!res.ok) throw new Error('Failed to load building data');
  return res.json();
}

export async function fetchLocations(params = {}) {
  const query = new URLSearchParams();
  if (params.category) query.append('category', params.category);
  if (params.floor !== undefined) query.append('floor', params.floor);
  if (params.search) query.append('search', params.search);

  const res = await fetch(`${API_BASE}/locations?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch locations');
  return res.json();
}

export async function fetchLocationByQR(qrCode) {
  const res = await fetch(`${API_BASE}/location/qr/${encodeURIComponent(qrCode)}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || 'Location not found for QR code');
  }
  return res.json();
}

export async function calculateRoute(fromId, toId, options = {}) {
  const res = await fetch(`${API_BASE}/navigate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fromId,
      toId,
      wheelchairOnly: options.wheelchairOnly || false,
      preferElevator: options.preferElevator || false
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to calculate shortest path');
  }
  return res.json();
}

export async function fetchEmergencyRoute(currentLocationId) {
  const res = await fetch(`${API_BASE}/emergency/evacuate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentLocationId })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to calculate emergency evacuation route');
  }
  return res.json();
}

export async function fetchEmergencyInfo() {
  const res = await fetch(`${API_BASE}/emergency/info`);
  if (!res.ok) throw new Error('Failed to fetch emergency contacts');
  return res.json();
}

export async function fetchFloorLayouts() {
  const res = await fetch(`${API_BASE}/layouts`);
  if (!res.ok) throw new Error('Failed to load floor layouts');
  return res.json();
}

export async function sendAIChatMessage(message, currentLocationId, language = 'en') {
  const res = await fetch(`${API_BASE}/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      currentLocationId,
      language
    })
  });
  if (!res.ok) throw new Error('AI Assistant communication failed');
  return res.json();
}

// Admin APIs
export async function fetchAdminGraph() {
  const res = await fetch(`${API_BASE}/admin/graph`);
  if (!res.ok) throw new Error('Failed to fetch admin graph');
  return res.json();
}

export async function toggleCorridorBlock(from, to) {
  const res = await fetch(`${API_BASE}/admin/edge/toggle-block`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to })
  });
  if (!res.ok) throw new Error('Failed to toggle blocked corridor');
  return res.json();
}

export async function fetchBatchQR() {
  const res = await fetch(`${API_BASE}/admin/qr/batch`);
  if (!res.ok) throw new Error('Failed to generate batch QR codes');
  return res.json();
}

export async function fetchSingleQR(locationId) {
  const res = await fetch(`${API_BASE}/admin/qr/generate/${encodeURIComponent(locationId)}`);
  if (!res.ok) throw new Error('Failed to generate QR code');
  return res.json();
}
