import React, { useState, useEffect } from 'react';
import {
  Settings,
  ShieldAlert,
  QrCode,
  Download,
  Printer,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Layers,
  MapPin,
  Camera,
  DoorOpen,
  Eye
} from 'lucide-react';
import {
  fetchAdminGraph,
  toggleCorridorBlock,
  fetchBatchQR,
  fetchSingleQR
} from '../services/api';
import { useNavigation } from '../context/NavigationContext';

export default function AdminDashboard() {
  const { building, showToast } = useNavigation();

  const [activeTab, setActiveTab] = useState('blocked'); // 'blocked' | 'qr' | 'locations' | 'photos'
  const [graphData, setGraphData] = useState(null);
  const [batchQR, setBatchQR] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSingleQR, setSelectedSingleQR] = useState(null);

  // New location form state
  const [newLoc, setNewLoc] = useState({
    id: '',
    name: '',
    roomNumber: '',
    category: 'Classrooms',
    floor: 1,
    nearbyLandmarks: '',
    qrCode: '',
    photo: '/assets/photos/corridor.svg',
    description: ''
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const g = await fetchAdminGraph();
      setGraphData(g);

      const qr = await fetchBatchQR();
      setBatchQR(qr.items || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load administrator graph data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleBlock = async (from, to) => {
    try {
      const res = await toggleCorridorBlock(from, to);
      showToast(res.message, res.isBlocked ? 'error' : 'success');
      loadData();
    } catch (err) {
      showToast('Failed to toggle blocked status', 'error');
    }
  };

  const handleDownloadQR = (qrItem) => {
    const a = document.createElement('a');
    a.href = qrItem.qrDataUrl;
    a.download = `SmartNav_QR_${qrItem.id}.png`;
    a.click();
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6 py-2">
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-navy-850 border border-navy-700/80 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-700 flex items-center justify-center text-brand-400 shadow-inner">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-black text-white">Administrator Control Panel</h1>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/30">
                Staff & Facility
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage indoor graph topology, corridor closures, downloadable QR stickers, and location photos.
            </p>
          </div>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-slate-300 text-xs font-semibold border border-navy-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Graph</span>
        </button>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 border-b border-navy-700/80 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('blocked')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'blocked'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25'
              : 'text-slate-400 hover:text-white hover:bg-navy-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>Corridor Closures & Dynamic Routing</span>
        </button>

        <button
          onClick={() => setActiveTab('qr')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'qr'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25'
              : 'text-slate-400 hover:text-white hover:bg-navy-800'
          }`}
        >
          <QrCode className="w-4 h-4 text-cyan-400" />
          <span>Downloadable QR Code Generator</span>
        </button>

        <button
          onClick={() => setActiveTab('locations')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'locations'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25'
              : 'text-slate-400 hover:text-white hover:bg-navy-800'
          }`}
        >
          <DoorOpen className="w-4 h-4 text-emerald-400" />
          <span>Locations & Rooms</span>
        </button>

        <button
          onClick={() => setActiveTab('photos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'photos'
              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25'
              : 'text-slate-400 hover:text-white hover:bg-navy-800'
          }`}
        >
          <Camera className="w-4 h-4 text-pink-400" />
          <span>Visual Landmark Photos</span>
        </button>
      </div>

      {/* Tab 1: Corridor Closures & Dynamic Routing */}
      {activeTab === 'blocked' && (
        <div className="flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-navy-800/80 border border-navy-700 text-xs text-slate-300 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white">Dynamic Obstacle Avoidance in Dijkstra Routing</p>
              <p className="mt-0.5 text-slate-400">
                Marking a corridor as "Blocked" immediately simulates hallway construction, floor cleaning, or emergency barriers. The navigation engine will automatically route users through alternative corridors or staircases without any code change.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-navy-850 border border-navy-700/80 shadow-xl overflow-hidden">
            <h3 className="font-bold text-white text-sm mb-3">All Walkable Hallways & Connections ({graphData?.edges?.length || 0})</h3>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
              {graphData?.edges?.map((edge, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all ${
                    edge.isBlocked
                      ? 'bg-red-950/40 border-red-500/50'
                      : 'bg-navy-900/80 border-navy-700/70 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${edge.isBlocked ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                    <div>
                      <p className="font-bold text-white">
                        {edge.from} <span className="text-slate-500">↔</span> {edge.to}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Type: <span className="text-brand-300 font-semibold">{edge.type}</span> • Walkable Distance: {edge.distance}m
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      edge.isBlocked ? 'bg-red-900 text-red-200' : 'bg-emerald-900/60 text-emerald-200'
                    }`}>
                      {edge.isBlocked ? 'BLOCKED' : 'OPEN'}
                    </span>

                    <button
                      onClick={() => handleToggleBlock(edge.from, edge.to)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        edge.isBlocked
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                          : 'bg-red-600 hover:bg-red-500 text-white shadow-sm'
                      }`}
                    >
                      {edge.isBlocked ? 'Unblock Corridor' : 'Block Corridor'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Downloadable QR Code Generator */}
      {activeTab === 'qr' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-base">Campus QR Badges ({batchQR.length})</h3>
              <p className="text-xs text-slate-400">Download or print high-contrast QR code stickers to mount next to room doorways.</p>
            </div>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-500/20"
            >
              <Printer className="w-4 h-4" />
              <span>Print All Badges</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {batchQR.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white text-navy-900 border border-slate-300 shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
                      SMARTNAV.AI
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                      {item.floorName}
                    </span>
                  </div>

                  <h4 className="font-extrabold text-sm text-slate-900 leading-tight">
                    {item.name}
                  </h4>
                  <p className="text-xs font-mono font-bold text-slate-600 mt-0.5">
                    Room {item.roomNumber}
                  </p>

                  {/* QR Image */}
                  <div className="my-3 flex items-center justify-center p-2 bg-slate-50 rounded-xl border border-slate-200">
                    <img
                      src={item.qrDataUrl}
                      alt={item.name}
                      className="w-36 h-36 object-contain"
                    />
                  </div>

                  <p className="text-[10px] text-slate-500 text-center font-mono">
                    Scan with SmartNav: #{item.qrCode}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-semibold">{building?.campus || 'College Campus'}</span>
                  <button
                    onClick={() => handleDownloadQR(item)}
                    className="flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:text-brand-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PNG</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Locations & Rooms Manager */}
      {activeTab === 'locations' && (
        <div className="p-5 rounded-2xl bg-navy-850 border border-navy-700/80 shadow-xl flex flex-col gap-4">
          <h3 className="font-bold text-white text-base">Registered Building Locations ({graphData?.locations?.length || 0})</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {graphData?.locations?.map((loc) => (
              <div
                key={loc.id}
                className="p-3.5 rounded-xl bg-navy-900 border border-navy-700/80 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-brand-400 font-bold">{loc.category}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-navy-800 text-slate-300">
                      Floor {loc.floor === 0 ? 'Ground' : loc.floor}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-sm">{loc.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Room {loc.roomNumber}</p>
                  <p className="text-[11px] text-slate-500 mt-1 truncate">{loc.nearbyLandmarks}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-navy-700/60 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono">QR: #{loc.qrCode}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Visual Landmark Photos */}
      {activeTab === 'photos' && (
        <div className="p-5 rounded-2xl bg-navy-850 border border-navy-700/80 shadow-xl flex flex-col gap-4">
          <h3 className="font-bold text-white text-base">Configurable Visual Landmark Photographs</h3>
          <p className="text-xs text-slate-400">
            SmartNav AI displays verified photographs and architectural graphics for every major waypoint along navigation routes.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {graphData?.locations?.filter(l => l.photo)?.map((loc) => (
              <div
                key={loc.id}
                className="rounded-xl bg-navy-900 border border-navy-700/80 overflow-hidden shadow-lg flex flex-col"
              >
                <div className="h-36 bg-navy-950 flex items-center justify-center p-2">
                  <img
                    src={loc.photo}
                    alt={loc.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-3">
                  <span className="text-[10px] uppercase font-bold text-brand-400">
                    Floor {loc.floor === 0 ? 'Ground' : loc.floor} • {loc.roomNumber}
                  </span>
                  <h4 className="font-bold text-white text-xs mt-0.5 truncate">{loc.name}</h4>
                  <p className="text-[11px] text-slate-400 truncate mt-1">{loc.nearbyLandmarks}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
