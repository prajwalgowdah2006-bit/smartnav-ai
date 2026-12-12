import React from 'react';
import {
  Compass,
  QrCode,
  Search,
  Navigation,
  Bot,
  ShieldAlert,
  ArrowRight,
  Layers,
  MapPin,
  Sparkles,
  Footprints,
  Cpu,
  BookOpen,
  Theater,
  Award
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function HomeView() {
  const {
    setActiveView,
    locations,
    navigateToDestination,
    currentLocation,
    startEmergencyEvacuation
  } = useNavigation();

  // Featured destinations
  const featured = [
    {
      id: 'CSE_C001',
      title: 'CSE Classroom (C-Block)',
      roomNumber: 'C-001',
      floor: 'Floor G',
      desc: 'Computer Science & Engineering lecture hall, Ground Floor C-Block.',
      icon: <BookOpen className="w-5 h-5 text-cyan-400" />
    },
    {
      id: 'CAED_DEPT_A107',
      title: 'CAED Dept / Design Lab',
      roomNumber: 'A-107',
      floor: 'Floor 1',
      desc: 'Computer Aided Engineering Design Dept, 1st Floor A-Block.',
      icon: <Compass className="w-5 h-5 text-brand-400" />
    },
    {
      id: 'PHYSICS_LAB_B105',
      title: 'Physics Laboratory',
      roomNumber: 'B-105',
      floor: 'Floor 1',
      desc: 'Engineering Physics experimental lab, 1st Floor B-Block.',
      icon: <Sparkles className="w-5 h-5 text-purple-400" />
    },
    {
      id: 'C_PROG_LAB_B201',
      title: 'C Programming Lab',
      roomNumber: 'B-201',
      floor: 'Floor 2',
      desc: 'C Programming & Data Structures workstation lab, 2nd Floor B-Block.',
      icon: <Cpu className="w-5 h-5 text-emerald-400" />
    },
    {
      id: 'MATHS_DEPT_B307',
      title: 'Mathematics Department',
      roomNumber: 'B-307',
      floor: 'Floor 3',
      desc: 'Department of Mathematics faculty cabins & HOD suite, 3rd Floor B-Block.',
      icon: <Award className="w-5 h-5 text-rose-400" />
    },
    {
      id: 'ECE_DEPT_C201',
      title: 'ECE Department',
      roomNumber: 'C-201',
      floor: 'Floor 2',
      desc: 'Electronics & Communication Eng Department, 2nd Floor C-Block.',
      icon: <Cpu className="w-5 h-5 text-cyan-400" />
    }
  ];

  return (
    <div className="flex flex-col gap-10 py-4 max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-850 via-navy-800 to-navy-950 border border-navy-700/80 p-8 md:p-14 shadow-2xl text-center flex flex-col items-center">
        {/* Ambient background glow */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Indoor Navigation Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-bold mb-6 shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Intelligent Multi-Floor Indoor Navigation Engine</span>
        </div>

        {/* Required Headline & Subtitle */}
        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight max-w-3xl">
          Never Get Lost Indoors Again.
        </h1>

        <p className="text-lg md:text-2xl font-semibold bg-gradient-to-r from-slate-200 via-brand-200 to-cyan-300 bg-clip-text text-transparent mt-4 max-w-2xl">
          Scan. Discover. Navigate. Reach your destination.
        </p>

        <p className="text-sm md:text-base text-slate-400 mt-3 max-w-xl">
          Instant QR-based indoor location detection, Dijkstra shortest-path calculations, multi-floor maps, and image-guided turn-by-turn navigation.
        </p>

        {/* Required Main Button & Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 mt-8">
          <button
            onClick={() => setActiveView('search')}
            className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-600 via-brand-500 to-cyan-500 hover:from-brand-500 hover:to-cyan-400 text-white font-extrabold text-base shadow-xl shadow-brand-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Compass className="w-5 h-5" />
            <span>Start Navigation</span>
            <ArrowRight className="w-5 h-5 ml-1" />
          </button>

          <button
            onClick={() => setActiveView('scanner')}
            className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-navy-900/90 hover:bg-navy-750 text-slate-100 font-bold text-sm border border-navy-600/80 shadow-lg transition-all"
          >
            <QrCode className="w-5 h-5 text-brand-400" />
            <span>Scan Location QR</span>
          </button>

          <button
            onClick={startEmergencyEvacuation}
            className="flex items-center gap-2 px-5 py-4 rounded-2xl bg-red-950/60 hover:bg-red-900/80 text-red-200 font-bold text-sm border border-red-500/50 shadow-lg transition-all"
          >
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <span>Emergency Evacuation</span>
          </button>
        </div>

        {/* Current Position Status Pill */}
        <div className="mt-8 pt-6 border-t border-navy-700/60 flex items-center gap-2 text-xs text-slate-400">
          <MapPin className="w-3.5 h-3.5 text-brand-400" />
          <span>Current registered location:</span>
          <span className="font-bold text-white">
            {currentLocation ? `${currentLocation.name} (${currentLocation.roomNumber})` : 'Main Building Entrance'}
          </span>
          <button
            onClick={() => setActiveView('scanner')}
            className="text-brand-400 hover:underline font-semibold ml-1"
          >
            Change
          </button>
        </div>
      </section>

      {/* 4 Pillars of the System */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveView('scanner')}
          className="p-5 rounded-2xl bg-navy-850/90 border border-navy-700/80 hover:border-brand-500/50 shadow-lg transition-all cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <QrCode className="w-6 h-6 text-brand-400" />
          </div>
          <h3 className="font-bold text-white text-base">1. QR Identification</h3>
          <p className="text-xs text-slate-400 mt-1">
            Instant indoor location pinpointing via device camera or quick simulator badges.
          </p>
        </div>

        <div
          onClick={() => setActiveView('search')}
          className="p-5 rounded-2xl bg-navy-850/90 border border-navy-700/80 hover:border-brand-500/50 shadow-lg transition-all cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <Search className="w-6 h-6 text-cyan-400" />
          </div>
          <h3 className="font-bold text-white text-base">2. Smart Search</h3>
          <p className="text-xs text-slate-400 mt-1">
            Autocomplete directory, 11 categories, and voice-enabled destination input.
          </p>
        </div>

        <div
          onClick={() => setActiveView('nav')}
          className="p-5 rounded-2xl bg-navy-850/90 border border-navy-700/80 hover:border-brand-500/50 shadow-lg transition-all cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <Compass className="w-6 h-6 text-indigo-400" />
          </div>
          <h3 className="font-bold text-white text-base">3. Shortest Routing</h3>
          <p className="text-xs text-slate-400 mt-1">
            Dijkstra graph engine with staircases, elevators, and obstacle avoidance.
          </p>
        </div>

        <div
          onClick={() => setActiveView('ai')}
          className="p-5 rounded-2xl bg-navy-850/90 border border-navy-700/80 hover:border-brand-500/50 shadow-lg transition-all cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <Bot className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="font-bold text-white text-base">4. Bilingual AI Guide</h3>
          <p className="text-xs text-slate-400 mt-1">
            Voice & text AI assistant in English and Kannada, grounded in real building data.
          </p>
        </div>
      </section>

      {/* Popular Destinations Quick Jump */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-white">Popular Campus Destinations</h2>
            <p className="text-xs text-slate-400">One-tap navigation to frequently visited rooms</p>
          </div>
          <button
            onClick={() => setActiveView('search')}
            className="text-xs font-semibold text-brand-400 hover:underline flex items-center gap-1"
          >
            <span>View All Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featured.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                const loc = locations.find(l => l.id === item.id);
                if (loc) navigateToDestination(loc);
              }}
              className="p-4 rounded-2xl bg-navy-850 border border-navy-700/80 hover:border-brand-500/60 shadow-lg hover:shadow-brand-500/10 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-xl bg-navy-900 border border-navy-700">
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-navy-900 text-brand-300 border border-navy-700">
                    {item.floor}
                  </span>
                </div>
                <h3 className="font-bold text-white text-sm group-hover:text-brand-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {item.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-navy-700/60 flex items-center justify-between text-xs font-bold text-brand-400">
                <span>Room {item.roomNumber}</span>
                <span className="group-hover:translate-x-1 transition-transform">Navigate →</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
