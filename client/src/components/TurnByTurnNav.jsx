import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  ArrowUp,
  CornerUpRight,
  CornerUpLeft,
  ArrowUpRight,
  ArrowUpLeft,
  TrendingUp,
  TrendingDown,
  ChevronsUpDown,
  MapPin,
  Volume2,
  Clock,
  Footprints,
  Layers,
  Sparkles,
  Camera,
  CheckCircle2,
  RotateCcw,
  ListOrdered
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function TurnByTurnNav() {
  const {
    currentLocation,
    destination,
    routeData,
    activeRouteType,
    setActiveRouteType,
    activeStepIndex,
    goToStep,
    nextStep,
    prevStep,
    speakText,
    isEmergencyMode,
    emergencyData
  } = useNavigation();

  const [showAllSteps, setShowAllSteps] = useState(false);

  const activeRoute = isEmergencyMode
    ? emergencyData
    : activeRouteType === 'primary'
    ? routeData?.primaryRoute
    : routeData?.alternativeRoute;

  const instructions = activeRoute?.instructions || [];
  const currentStep = instructions[activeStepIndex] || instructions[0];
  const totalSteps = instructions.length;

  if (!activeRoute || totalSteps === 0) {
    return (
      <div className="p-8 rounded-2xl bg-navy-800/90 border border-navy-700 text-center">
        <Compass className="w-12 h-12 text-slate-500 mx-auto mb-3 animate-pulse" />
        <h3 className="text-lg font-bold text-white">No Active Navigation</h3>
        <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
          Scan a QR code or search for a destination from the menu above to calculate the shortest indoor route.
        </p>
      </div>
    );
  }

  // Calculate remaining distance and time from current step to end
  const remainingDistance = instructions
    .slice(activeStepIndex)
    .reduce((acc, step) => acc + (step.distanceMeters || 0), 0);
  const remainingTimeSeconds = Math.ceil(remainingDistance / 1.1) + 5;
  const etaMinutes = Math.floor(remainingTimeSeconds / 60);
  const etaSeconds = remainingTimeSeconds % 60;

  const progressPercent = Math.round(((activeStepIndex + 1) / totalSteps) * 100);

  // Direction Icon resolver
  const renderDirectionIcon = (type) => {
    switch (type) {
      case 'start':
        return <Compass className="w-8 h-8 text-cyan-400" />;
      case 'straight':
        return <ArrowUp className="w-8 h-8 text-cyan-400" />;
      case 'turn_right':
      case 'sharp_right':
        return <CornerUpRight className="w-8 h-8 text-amber-400" />;
      case 'slight_right':
        return <ArrowUpRight className="w-8 h-8 text-amber-400" />;
      case 'turn_left':
      case 'sharp_left':
        return <CornerUpLeft className="w-8 h-8 text-amber-400" />;
      case 'slight_left':
        return <ArrowUpLeft className="w-8 h-8 text-amber-400" />;
      case 'stairs_up':
        return <TrendingUp className="w-8 h-8 text-indigo-400" />;
      case 'stairs_down':
        return <TrendingDown className="w-8 h-8 text-indigo-400" />;
      case 'elevator':
        return <ChevronsUpDown className="w-8 h-8 text-blue-400" />;
      case 'arrival':
        return <CheckCircle2 className="w-8 h-8 text-emerald-400" />;
      default:
        return <ArrowUp className="w-8 h-8 text-cyan-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Route Header Card */}
      <div className="p-4 rounded-2xl bg-navy-800/90 backdrop-blur border border-navy-700/80 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-navy-700/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                {isEmergencyMode ? 'EMERGENCY EVACUATION' : 'SHORTEST ROUTE (DIJKSTRA)'}
              </span>
              {routeData?.alternativeRoute && !isEmergencyMode && (
                <div className="flex items-center gap-1 bg-navy-900 rounded-lg p-0.5 border border-navy-600">
                  <button
                    onClick={() => setActiveRouteType('primary')}
                    className={`px-2 py-0.5 text-[11px] font-bold rounded ${
                      activeRouteType === 'primary' ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Primary Route
                  </button>
                  <button
                    onClick={() => setActiveRouteType('alternative')}
                    className={`px-2 py-0.5 text-[11px] font-bold rounded ${
                      activeRouteType === 'alternative' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Accessible / Alt Route
                  </button>
                </div>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-white mt-1.5 flex items-center gap-2">
              <span>{destination ? destination.name : 'Destination'}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-navy-700 text-slate-300 border border-navy-600">
                {destination?.roomNumber || 'Room'}
              </span>
            </h2>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900/80 border border-navy-700/70">
              <Footprints className="w-4 h-4 text-cyan-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Remaining</p>
                <p className="text-xs font-bold text-white">{remainingDistance} m</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900/80 border border-navy-700/70">
              <Clock className="w-4 h-4 text-emerald-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Walking ETA</p>
                <p className="text-xs font-bold text-white">
                  {etaMinutes > 0 ? `${etaMinutes}m ` : ''}{etaSeconds}s
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span>Step {activeStepIndex + 1} of {totalSteps}</span>
            <span className="font-semibold text-brand-300">{progressPercent}% Completed</span>
          </div>
          <div className="w-full h-2 rounded-full bg-navy-900 overflow-hidden border border-navy-700/60">
            <div
              className={`h-full transition-all duration-300 ${
                isEmergencyMode
                  ? 'bg-gradient-to-r from-red-600 to-amber-500'
                  : 'bg-gradient-to-r from-brand-500 via-cyan-400 to-emerald-400'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Active Step Instruction & Photographic Visual Guidance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Step Instruction Card */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-navy-800/90 backdrop-blur border border-navy-700/80 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center font-bold text-brand-300 text-sm">
                  {activeStepIndex + 1}
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-navy-900 text-slate-300 border border-navy-700">
                  {currentStep.floor === 0 ? 'Ground Floor' : `Floor ${currentStep.floor}`}
                </span>
              </div>

              {/* Audio playback button */}
              <button
                onClick={() => speakText(currentStep.instruction)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-navy-900 hover:bg-navy-700 text-brand-300 border border-brand-500/30 text-xs font-semibold transition-colors"
                title="Hear audio instruction"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen</span>
              </button>
            </div>

            {/* Instruction Body */}
            <div className="flex items-start gap-4 mt-5">
              <div className="p-3.5 rounded-2xl bg-navy-900/90 border border-navy-700/80 shadow-inner shrink-0">
                {renderDirectionIcon(currentStep.type)}
              </div>

              <div>
                <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
                  {currentStep.instruction}
                </h3>
                {currentStep.hint && (
                  <p className="text-xs md:text-sm text-slate-400 mt-2 bg-navy-900/50 p-2 rounded-lg border border-navy-700/40">
                    💡 <span className="font-medium text-slate-300">Landmark Cue:</span> {currentStep.hint}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Step Navigation Controls (Prev / Next) */}
          <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-navy-700/60">
            <button
              onClick={prevStep}
              disabled={activeStepIndex === 0}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeStepIndex === 0
                  ? 'opacity-40 cursor-not-allowed bg-navy-900 text-slate-500'
                  : 'bg-navy-700 hover:bg-navy-600 text-white shadow-md'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Step</span>
            </button>

            <button
              onClick={() => setShowAllSteps(!showAllSteps)}
              className="px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors flex items-center gap-1"
            >
              <ListOrdered className="w-4 h-4" />
              <span>{showAllSteps ? 'Hide Step List' : 'View All Steps'}</span>
            </button>

            <button
              onClick={nextStep}
              disabled={activeStepIndex === totalSteps - 1}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeStepIndex === totalSteps - 1
                  ? 'bg-emerald-600/50 text-emerald-200 cursor-default'
                  : 'bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/25'
              }`}
            >
              <span>{activeStepIndex === totalSteps - 1 ? 'Arrived!' : 'Next Instruction'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* IMAGE-BASED NAVIGATION: Actual Landmark Photo Display */}
        <div className="lg:col-span-5 rounded-2xl bg-navy-800/90 backdrop-blur border border-navy-700/80 shadow-xl overflow-hidden flex flex-col">
          <div className="p-3 bg-navy-900/80 border-b border-navy-700/60 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <Camera className="w-4 h-4 text-brand-400" />
              <span>Visual Indoor Guidance</span>
            </div>
            <span className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
              Actual Landmark
            </span>
          </div>

          <div className="relative flex-1 min-h-[220px] bg-navy-950 flex items-center justify-center p-2 group overflow-hidden">
            <img
              src={currentStep.photo || '/assets/photos/corridor.svg'}
              alt={currentStep.photoCaption || 'Navigation Landmark'}
              className="w-full h-full object-contain max-h-[260px] rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
              onError={(e) => {
                // Fallback to corridor if image fails
                e.target.src = '/assets/photos/corridor.svg';
              }}
            />

            {/* Photo HUD Overlay */}
            <div className="absolute bottom-4 left-4 right-4 bg-navy-900/90 backdrop-blur-md p-2.5 rounded-xl border border-navy-600/70 shadow-lg">
              <p className="text-xs font-bold text-white">{currentStep.photoCaption || 'Current Point'}</p>
              <p className="text-[11px] text-slate-400 truncate">
                Look for this sign and architectural layout at this navigation checkpoint.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Full Route Step-by-Step List */}
      {showAllSteps && (
        <div className="p-4 rounded-2xl bg-navy-800/95 border border-navy-700/80 shadow-xl animate-in fade-in duration-200">
          <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-brand-400" />
            <span>Complete Turn-by-Turn Route ({totalSteps} steps)</span>
          </h4>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-2">
            {instructions.map((step, idx) => {
              const isActive = idx === activeStepIndex;
              return (
                <div
                  key={idx}
                  onClick={() => goToStep(idx)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-brand-600/20 border-brand-500/50 text-white shadow-md'
                      : 'bg-navy-900/60 border-navy-700/60 text-slate-300 hover:bg-navy-900 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        isActive ? 'bg-brand-500 text-white' : 'bg-navy-800 text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-xs font-semibold">{step.instruction}</p>
                      <p className="text-[10px] text-slate-400">
                        Floor {step.floor === 0 ? 'Ground' : step.floor} • {step.distanceMeters}m
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-navy-800 text-slate-400">
                    {step.type}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
