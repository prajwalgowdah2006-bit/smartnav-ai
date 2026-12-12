import React from 'react';
import { Compass, Search, MapPin, Layers, Footprints, Clock, ArrowRight } from 'lucide-react';
import FloorMap from './FloorMap';
import TurnByTurnNav from './TurnByTurnNav';
import { useNavigation } from '../context/NavigationContext';

export default function NavigationPageView() {
  const {
    currentLocation,
    destination,
    routeData,
    activeRouteType,
    setActiveView,
    isEmergencyMode,
    emergencyData
  } = useNavigation();

  const activeRoute = isEmergencyMode
    ? emergencyData
    : activeRouteType === 'primary'
    ? routeData?.primaryRoute
    : routeData?.alternativeRoute;

  return (
    <div className="flex flex-col gap-6 py-2 max-w-7xl mx-auto">
      {/* Top Banner if no destination is selected */}
      {!activeRoute && (
        <div className="p-4 rounded-2xl bg-navy-850 border border-navy-700/80 shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center text-brand-400">
              <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-bold text-white">Interactive 2D Building Map</h2>
              <p className="text-xs text-slate-400">
                You are currently at{' '}
                <span className="font-semibold text-brand-300">
                  {currentLocation ? `${currentLocation.name} (${currentLocation.roomNumber})` : 'Main Entrance'}
                </span>
                . Select any room on the map or search for a destination.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveView('search')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Search Destination</span>
          </button>
        </div>
      )}

      {/* Main Two-Row / Two-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Top: Interactive 2D Floor Map */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <FloorMap />
        </div>

        {/* Right / Bottom: Step-By-Step Instruction HUD & Visual Guidance */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <TurnByTurnNav />
        </div>
      </div>
    </div>
  );
}
