import React, { useState, useRef } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Navigation,
  ArrowUpRight,
  ShieldAlert,
  Flame,
  Info,
  Layers,
  Sparkles
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function FloorMap() {
  const {
    building,
    floorLayouts,
    activeFloor,
    setActiveFloor,
    currentLocation,
    destination,
    routeData,
    activeRouteType,
    activeStepIndex,
    isEmergencyMode,
    emergencyData,
    navigateToDestination
  } = useNavigation();

  const [zoom, setZoom] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const activeRoute = isEmergencyMode
    ? emergencyData
    : activeRouteType === 'primary'
    ? routeData?.primaryRoute
    : routeData?.alternativeRoute;

  const currentLayout = floorLayouts?.floors?.[String(activeFloor)] || null;
  const pathNodes = activeRoute?.path || [];

  // Filter path nodes for active floor
  const floorPathNodes = pathNodes.filter(n => n.floor === activeFloor);

  // Build SVG polyline points for current floor
  let routePolylinePoints = '';
  if (floorPathNodes.length > 1) {
    routePolylinePoints = floorPathNodes.map(n => `${n.x},${n.y}`).join(' ');
  }

  // Find floor transitions on this floor
  const floorTransitions = activeRoute?.floorTransitions || [];
  const currentFloorTransitions = floorTransitions.filter(t => t.fromFloor === activeFloor);

  // Active step node
  const activeStep = activeRoute?.instructions?.[activeStepIndex];
  const activeStepNode = pathNodes.find(n => n.id === activeStep?.nodeId);

  // Pan / drag handlers
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const resetMap = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="relative w-full h-[520px] lg:h-[620px] rounded-2xl bg-navy-850 border border-navy-700/80 shadow-2xl overflow-hidden flex flex-col select-none">
      {/* Top Map Toolbar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Floor Switcher Buttons */}
        <div className="flex items-center gap-1 p-1 bg-navy-900/90 backdrop-blur-md rounded-xl border border-navy-600/80 shadow-lg pointer-events-auto">
          {(building?.floors?.map(f => f.id) || [0, 1, 2, 3]).map((floorNum) => {
            const hasRouteOnThisFloor = pathNodes.some(n => n.floor === floorNum);
            const isCurrentPosFloor = currentLocation && currentLocation.floor === floorNum;
            const isDestFloor = destination && destination.floor === floorNum;

            return (
              <button
                key={floorNum}
                onClick={() => setActiveFloor(floorNum)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeFloor === floorNum
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-navy-800'
                }`}
              >
                <span>{floorNum === 0 ? 'Floor G' : `Floor ${floorNum}`}</span>
                {hasRouteOnThisFloor && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" title="Route traverses this floor" />
                )}
                {isDestFloor && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400" title="Destination on this floor" />
                )}
              </button>
            );
          })}
        </div>

        {/* Zoom & View Controls */}
        <div className="flex items-center gap-1.5 p-1 bg-navy-900/90 backdrop-blur-md rounded-xl border border-navy-600/80 shadow-lg pointer-events-auto">
          <button
            onClick={() => setZoom(z => Math.min(z + 0.25, 2.5))}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-navy-800 rounded-lg transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(z => Math.max(z - 0.25, 0.75))}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-navy-800 rounded-lg transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={resetMap}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-navy-800 rounded-lg transition-colors"
            title="Reset Map View"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SVG Map Canvas */}
      <div
        className="w-full h-full cursor-grab active:cursor-grabbing flex items-center justify-center overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <svg
          viewBox="0 0 1000 620"
          className="w-full h-full max-h-full transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center'
          }}
        >
          <defs>
            {/* Architectural Grid pattern */}
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" opacity="0.6" />
            </pattern>

            {/* Glowing route filter */}
            <filter id="routeGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Room shadow */}
            <filter id="roomShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Blueprint Grid Background */}
          <rect width="1000" height="620" fill="#090d19" />
          <rect width="1000" height="620" fill="url(#grid)" />

          {/* Building Outer Structural Boundary */}
          <rect
            x="20"
            y="70"
            width="960"
            height="520"
            rx="16"
            fill="#0d1527"
            stroke="#1e3a8a"
            strokeWidth="3"
            opacity="0.8"
          />

          {/* Corridors Paths (Walkways) */}
          {currentLayout?.corridors?.map((c, idx) => (
            <path
              key={`corr-${idx}`}
              d={c.d}
              stroke="#1e293b"
              strokeWidth="24"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
          {currentLayout?.corridors?.map((c, idx) => (
            <path
              key={`corr-inner-${idx}`}
              d={c.d}
              stroke="#0f172a"
              strokeWidth="20"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}

          {/* Rooms and Zones */}
          {currentLayout?.rooms?.map((room) => {
            const isCurrentLoc = currentLocation && currentLocation.id === room.id && currentLocation.floor === activeFloor;
            const isDest = destination && destination.id === room.id && destination.floor === activeFloor;
            const isSelected = selectedRoom?.id === room.id;

            return (
              <g
                key={room.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedRoom(room);
                }}
                className="cursor-pointer group"
              >
                {/* Room Boundary */}
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.w}
                  height={room.h}
                  rx="8"
                  fill={isDest ? '#064e3b' : isCurrentLoc ? '#0c4a6e' : room.color || '#1e293b'}
                  stroke={isDest ? '#10b981' : isCurrentLoc ? '#38bdf8' : isSelected ? '#a855f7' : '#334155'}
                  strokeWidth={isDest || isCurrentLoc || isSelected ? 2.5 : 1.2}
                  filter="url(#roomShadow)"
                  className="transition-all duration-200 group-hover:stroke-brand-400 group-hover:brightness-110"
                />

                {/* Room Number Badge */}
                <rect
                  x={room.x + 8}
                  y={room.y + 8}
                  width={room.roomNumber.length * 7 + 10}
                  height="16"
                  rx="3"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="0.8"
                />
                <text
                  x={room.x + 12}
                  y={room.y + 20}
                  fill="#94a3b8"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="system-ui"
                >
                  {room.roomNumber}
                </text>

                {/* Room Title */}
                <text
                  x={room.x + room.w / 2}
                  y={room.y + room.h / 2 + 6}
                  fill={room.textColor || '#f8fafc'}
                  fontSize={room.w > 140 ? '11' : '10'}
                  fontWeight="600"
                  textAnchor="middle"
                  fontFamily="system-ui"
                >
                  {room.name}
                </text>
              </g>
            );
          })}

          {/* Active Navigation Route (Polyline on this floor) */}
          {routePolylinePoints && (
            <>
              {/* Outer Glow */}
              <polyline
                points={routePolylinePoints}
                fill="none"
                stroke={isEmergencyMode ? '#ef4444' : '#38bdf8'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.3"
                filter="url(#routeGlow)"
              />
              {/* Animated Core Path */}
              <polyline
                points={routePolylinePoints}
                fill="none"
                stroke={isEmergencyMode ? '#ef4444' : '#38bdf8'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="route-dash-animation"
              />
            </>
          )}

          {/* Route Nodes on this floor */}
          {floorPathNodes.map((node, i) => (
            <circle
              key={`node-${node.id}-${i}`}
              cx={node.x}
              cy={node.y}
              r="4"
              fill={isEmergencyMode ? '#ef4444' : '#0284c7'}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          ))}

          {/* Floor Transition Indicator (Staircase / Elevator to another floor) */}
          {currentFloorTransitions.map((t, idx) => {
            const node = pathNodes.find(n => n.id === t.atNodeId);
            if (!node) return null;
            const targetFloorLabel = t.toFloor === 0 ? 'Floor G' : `Floor ${t.toFloor}`;

            return (
              <g
                key={`trans-${idx}`}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setActiveFloor(t.toFloor)}
                className="cursor-pointer group"
              >
                <circle r="18" fill="#1e1b4b" stroke="#818cf8" strokeWidth="2" className="animate-ping" />
                <circle r="14" fill="#4338ca" stroke="#c7d2fe" strokeWidth="1.5" />
                <text y="4" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">
                  {t.type === 'elevator' ? 'LIFT' : 'STAIR'}
                </text>
                <g transform="translate(0, -24)">
                  <rect x="-42" width="84" height="18" rx="4" fill="#0f172a" stroke="#818cf8" strokeWidth="1" />
                  <text y="12" textAnchor="middle" fill="#c7d2fe" fontSize="9" fontWeight="700">
                    Switch to {targetFloorLabel}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Active Step Marker (Yellow radar showing current navigation point) */}
          {activeStepNode && activeStepNode.floor === activeFloor && (
            <g transform={`translate(${activeStepNode.x}, ${activeStepNode.y})`}>
              <circle r="14" fill="#eab308" opacity="0.3" className="animate-ping" />
              <circle r="7" fill="#eab308" stroke="#ffffff" strokeWidth="2" />
            </g>
          )}

          {/* Current Location Marker (Blue radar) */}
          {currentLocation && currentLocation.floor === activeFloor && (
            <g transform={`translate(${currentLocation.mapCoordinates?.x || 500}, ${currentLocation.mapCoordinates?.y || 480})`}>
              <circle r="20" fill="#0ea5e9" opacity="0.25" className="animate-ping" />
              <circle r="12" fill="#0284c7" stroke="#ffffff" strokeWidth="2.5" />
              <circle r="4" fill="#ffffff" />
              <g transform="translate(0, -22)">
                <rect x="-45" width="90" height="18" rx="4" fill="#0284c7" />
                <text y="12" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">
                  YOU ARE HERE
                </text>
              </g>
            </g>
          )}

          {/* Destination Marker (Green Pin) */}
          {destination && destination.floor === activeFloor && (
            <g transform={`translate(${destination.mapCoordinates?.x || 190}, ${destination.mapCoordinates?.y || 390})`}>
              <circle r="18" fill="#10b981" opacity="0.25" className="animate-ping" />
              <path
                d="M 0 -22 C -8 -22 -14 -16 -14 -8 C -14 4 0 16 0 16 C 0 16 14 4 14 -8 C 14 -16 8 -22 0 -22 Z"
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="-10" r="4" fill="#ffffff" />
              <g transform="translate(0, -32)">
                <rect x="-48" width="96" height="18" rx="4" fill="#065f46" stroke="#10b981" strokeWidth="1" />
                <text y="12" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="800">
                  DESTINATION
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Selected Room Popup Modal */}
      {selectedRoom && (
        <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-30 p-4 rounded-xl bg-navy-900/95 backdrop-blur-md border border-navy-600 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30">
                {selectedRoom.roomNumber}
              </span>
              <h4 className="font-bold text-white text-base mt-1">{selectedRoom.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">Floor {activeFloor === 0 ? 'Ground' : activeFloor}</p>
            </div>
            <button
              onClick={() => setSelectedRoom(null)}
              className="text-slate-400 hover:text-white text-sm p-1"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => {
                const loc = useNavigation.locations?.find?.(l => l.id === selectedRoom.id);
                navigateToDestination(loc || { id: selectedRoom.id, name: selectedRoom.name, floor: activeFloor });
                setSelectedRoom(null);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all"
            >
              <Navigation className="w-3.5 h-3.5" />
              Navigate Here
            </button>
          </div>
        </div>
      )}

      {/* Bottom Map Legend */}
      <div className="absolute bottom-2 left-3 right-3 z-10 hidden sm:flex items-center justify-between text-[11px] text-slate-400 pointer-events-none">
        <div className="flex items-center gap-3 bg-navy-900/80 backdrop-blur px-2.5 py-1 rounded-lg border border-navy-700/60 pointer-events-auto">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span>You</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span>Destination</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span>Active Step</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
            <span>Stair/Lift Transition</span>
          </div>
        </div>

        <div className="bg-navy-900/80 backdrop-blur px-2.5 py-1 rounded-lg border border-navy-700/60">
          <span>Click and drag to pan • Scroll / +/- to zoom</span>
        </div>
      </div>
    </div>
  );
}
