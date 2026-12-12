import React, { useState, useMemo } from 'react';
import {
  Search,
  Mic,
  MicOff,
  Navigation,
  MapPin,
  Layers,
  ArrowRight,
  Sparkles,
  BookOpen,
  FlaskConical,
  Building,
  UserCheck,
  Award,
  Theater,
  Coffee,
  Car,
  ShieldAlert,
  Flame
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function DestinationSearch() {
  const {
    locations,
    categories,
    currentLocation,
    navigateToDestination,
    showToast
  } = useNavigation();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isListening, setIsListening] = useState(false);

  // Category Icon resolver
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Classrooms': return <BookOpen className="w-3.5 h-3.5 text-blue-400" />;
      case 'Laboratories': return <FlaskConical className="w-3.5 h-3.5 text-pink-400" />;
      case 'Departments': return <Building className="w-3.5 h-3.5 text-cyan-400" />;
      case 'Library': return <BookOpen className="w-3.5 h-3.5 text-amber-400" />;
      case 'Principal Office': return <Award className="w-3.5 h-3.5 text-rose-400" />;
      case 'HOD Office': return <UserCheck className="w-3.5 h-3.5 text-purple-400" />;
      case 'Auditorium': return <Theater className="w-3.5 h-3.5 text-amber-400" />;
      case 'Washrooms': return <MapPin className="w-3.5 h-3.5 text-cyan-400" />;
      case 'Canteen': return <Coffee className="w-3.5 h-3.5 text-emerald-400" />;
      case 'Parking': return <Car className="w-3.5 h-3.5 text-slate-400" />;
      case 'Emergency Exits': return <ShieldAlert className="w-3.5 h-3.5 text-red-400" />;
      default: return <MapPin className="w-3.5 h-3.5 text-brand-400" />;
    }
  };

  // Voice Search using Web SpeechRecognition API
  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Voice search is not supported in this browser.', 'error');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        showToast('Listening... Speak your destination (e.g. "Library" or "Lab 301")', 'info');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSearchTerm(transcript);
        setIsListening(false);
        showToast(`Heard: "${transcript}"`, 'success');
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  // Filtered locations
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      // Don't show current location as destination
      if (currentLocation && loc.id === currentLocation.id) return false;

      // Category filter
      if (selectedCategory !== 'All' && loc.category !== selectedCategory) {
        return false;
      }

      // Search keyword filter
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          loc.name.toLowerCase().includes(q) ||
          loc.roomNumber.toLowerCase().includes(q) ||
          loc.category.toLowerCase().includes(q) ||
          loc.nearbyLandmarks.toLowerCase().includes(q) ||
          loc.description.toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [locations, selectedCategory, searchTerm, currentLocation]);

  const allCategories = ['All', ...categories];

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6 py-2">
      {/* Search Header */}
      <div className="text-center">
        <h1 className="text-2xl md:text-3xl font-extrabold text-white">
          Where would you like to go?
        </h1>
        <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-lg mx-auto">
          Starting from{' '}
          <span className="font-semibold text-brand-300">
            {currentLocation ? `${currentLocation.name} (${currentLocation.floor === 0 ? 'Floor G' : `Floor ${currentLocation.floor}`})` : 'Main Entrance'}
          </span>
        </p>
      </div>

      {/* Search Bar & Voice Input */}
      <div className="relative max-w-2xl mx-auto w-full">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search room name, lab number (e.g. 301), department, or library..."
            className="w-full pl-12 pr-14 py-3.5 rounded-2xl bg-navy-800/90 border border-navy-600/80 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-brand-500 shadow-xl"
          />

          {/* Voice Search Button */}
          <button
            onClick={startVoiceSearch}
            className={`absolute right-3 p-2 rounded-xl border transition-all ${
              isListening
                ? 'bg-red-600 text-white border-red-500 animate-pulse'
                : 'bg-navy-700/80 hover:bg-navy-600 text-brand-300 border-navy-600'
            }`}
            title="Search with Voice"
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
        </div>

        {isListening && (
          <p className="text-xs text-brand-300 text-center mt-2 animate-pulse">
            🎙️ Listening... Speak now
          </p>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none max-w-full">
        {allCategories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30'
                  : 'bg-navy-800/80 hover:bg-navy-700 text-slate-300 border border-navy-700/80'
              }`}
            >
              {cat !== 'All' && getCategoryIcon(cat)}
              <span>{cat}</span>
            </button>
          );
        })}
      </div>

      {/* Destination Results Grid */}
      <div>
        <div className="flex items-center justify-between mb-3 text-xs text-slate-400">
          <span>Found {filteredLocations.length} registered destinations</span>
          {selectedCategory !== 'All' && (
            <button
              onClick={() => setSelectedCategory('All')}
              className="text-brand-400 hover:underline"
            >
              Clear category filter
            </button>
          )}
        </div>

        {filteredLocations.length === 0 ? (
          <div className="p-10 rounded-2xl bg-navy-800/60 border border-navy-700 text-center">
            <Search className="w-10 h-10 text-slate-500 mx-auto mb-2" />
            <h3 className="font-bold text-white text-base">No matching destinations found</h3>
            <p className="text-xs text-slate-400 mt-1">
              Try searching for "301", "Library", "Physics", or click a different category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredLocations.map((loc) => {
              const isDifferentFloor = currentLocation && loc.floor !== currentLocation.floor;

              return (
                <div
                  key={loc.id}
                  className="p-4 rounded-2xl bg-navy-800/85 hover:bg-navy-800 border border-navy-700/80 hover:border-brand-500/50 shadow-lg hover:shadow-brand-500/10 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Top Row: Category & Floor */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 bg-navy-900 px-2 py-0.5 rounded-md border border-navy-700">
                        {getCategoryIcon(loc.category)}
                        <span>{loc.category}</span>
                      </span>

                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        loc.floor === 0
                          ? 'bg-slate-700 text-slate-200'
                          : loc.floor === 1
                          ? 'bg-indigo-900/60 text-indigo-300 border border-indigo-700/50'
                          : 'bg-cyan-900/60 text-cyan-300 border border-cyan-700/50'
                      }`}>
                        {loc.floor === 0 ? 'Floor G' : `Floor ${loc.floor}`}
                      </span>
                    </div>

                    {/* Room Title & Room Number */}
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-white text-sm group-hover:text-brand-300 transition-colors">
                        {loc.name}
                      </h3>
                      <span className="text-[11px] font-bold font-mono px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20 shrink-0">
                        {loc.roomNumber}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {loc.description}
                    </p>

                    <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{loc.nearbyLandmarks}</span>
                    </p>
                  </div>

                  {/* Bottom Row Action */}
                  <div className="mt-4 pt-3 border-t border-navy-700/60 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {isDifferentFloor ? 'Multi-Floor Transition' : 'Same Floor Route'}
                    </span>

                    <button
                      onClick={() => navigateToDestination(loc)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-all"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Navigate</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
