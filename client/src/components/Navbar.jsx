import React from 'react';
import {
  Compass,
  QrCode,
  Search,
  MapPin,
  Bot,
  ShieldAlert,
  Settings,
  Volume2,
  VolumeX,
  Accessibility,
  Building2
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function Navbar() {
  const {
    currentLocation,
    activeFloor,
    activeView,
    setActiveView,
    isEmergencyMode,
    startEmergencyEvacuation,
    exitEmergencyMode,
    speechEnabled,
    setSpeechEnabled,
    wheelchairOnly,
    setWheelchairOnly
  } = useNavigation();

  return (
    <header className="sticky top-0 z-40 bg-navy-900/90 backdrop-blur-md border-b border-navy-700/80 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 md:gap-4">
        {/* Brand / Logo */}
        <div
          onClick={() => setActiveView('home')}
          className="flex items-center gap-2.5 cursor-pointer group select-none"
        >
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-cyan-400 p-0.5 shadow-lg shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-all">
            <div className="w-full h-full bg-navy-900 rounded-[10px] flex items-center justify-center">
              <Compass className="w-5 h-5 text-brand-400 group-hover:rotate-45 transition-transform duration-300" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-brand-300 bg-clip-text text-transparent">
                SmartNav<span className="text-brand-400">.AI</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20">
                Indoor
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">Intelligent Indoor Navigation</p>
          </div>
        </div>

        {/* Current Location Pill */}
        <div
          onClick={() => setActiveView('scanner')}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-800/90 border border-navy-600/60 hover:border-brand-500/40 transition-colors cursor-pointer text-xs"
          title="Click to scan QR or change location"
        >
          <MapPin className="w-3.5 h-3.5 text-brand-400" />
          <div className="flex flex-col text-left">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Current Location</span>
            <span className="text-slate-200 font-medium truncate max-w-[170px]">
              {currentLocation ? `${currentLocation.name}` : 'Main Entrance'}
            </span>
          </div>
          <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded bg-navy-700 text-brand-300 border border-brand-500/30">
            {activeFloor === 0 ? 'Floor G' : `Floor ${activeFloor}`}
          </span>
        </div>

        {/* Main Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-1.5">
          <button
            onClick={() => setActiveView('scanner')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'scanner'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                : 'text-slate-300 hover:text-white hover:bg-navy-800'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span className="hidden sm:inline">Scan QR</span>
          </button>

          <button
            onClick={() => setActiveView('search')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'search'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                : 'text-slate-300 hover:text-white hover:bg-navy-800'
            }`}
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            onClick={() => setActiveView('nav')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'nav'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                : 'text-slate-300 hover:text-white hover:bg-navy-800'
            }`}
          >
            <Compass className="w-4 h-4 text-brand-400" />
            <span className="hidden sm:inline">Map & Nav</span>
          </button>

          <button
            onClick={() => setActiveView('ai')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'ai'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                : 'text-slate-300 hover:text-white hover:bg-navy-800'
            }`}
          >
            <Bot className="w-4 h-4 text-purple-400" />
            <span className="hidden sm:inline">AI Assistant</span>
          </button>

          <button
            onClick={() => setActiveView('admin')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'admin'
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-white hover:bg-navy-800'
            }`}
            title="Admin Dashboard"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden lg:inline">Admin</span>
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Audio TTS Toggle */}
          <button
            onClick={() => setSpeechEnabled(!speechEnabled)}
            className={`p-1.5 sm:p-2 rounded-lg border text-xs transition-colors ${
              speechEnabled
                ? 'border-brand-500/40 bg-brand-500/10 text-brand-300 hover:bg-brand-500/20'
                : 'border-navy-700 bg-navy-800 text-slate-400 hover:text-slate-200'
            }`}
            title={speechEnabled ? 'Voice Guidance Enabled' : 'Voice Guidance Muted'}
          >
            {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Wheelchair Accessibility Toggle */}
          <button
            onClick={() => setWheelchairOnly(!wheelchairOnly)}
            className={`p-1.5 sm:p-2 rounded-lg border text-xs transition-colors ${
              wheelchairOnly
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-navy-700 bg-navy-800 text-slate-400 hover:text-slate-200'
            }`}
            title={wheelchairOnly ? 'Elevator-only accessible route active' : 'Click to avoid stairs (wheelchair accessible)'}
          >
            <Accessibility className="w-4 h-4" />
          </button>

          {/* Emergency Alert Button */}
          {isEmergencyMode ? (
            <button
              onClick={exitEmergencyMode}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 animate-pulse"
            >
              Exit Safe Mode
            </button>
          ) : (
            <button
              onClick={startEmergencyEvacuation}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all"
              title="Immediate emergency evacuation to nearest exit"
            >
              <ShieldAlert className="w-4 h-4" />
              <span className="hidden md:inline">Emergency</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
