import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Flame,
  PhoneCall,
  MapPin,
  ArrowRight,
  LifeBuoy,
  AlertTriangle,
  X,
  Compass,
  CheckCircle2
} from 'lucide-react';
import { fetchEmergencyInfo } from '../services/api';
import { useNavigation } from '../context/NavigationContext';

export default function EmergencyModal() {
  const {
    currentLocation,
    emergencyData,
    exitEmergencyMode,
    setActiveView,
    activeFloor
  } = useNavigation();

  const [emergencyInfo, setEmergencyInfo] = useState(null);

  useEffect(() => {
    fetchEmergencyInfo()
      .then(data => setEmergencyInfo(data))
      .catch(err => console.error(err));
  }, []);

  const floorEquipment = emergencyInfo?.equipment?.filter(eq => eq.floor === activeFloor) || [];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-5 py-2">
      {/* High Alert Siren Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950 via-red-900 to-navy-950 border-2 border-red-500 shadow-2xl flex items-center justify-between gap-4 animate-pulse">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-lg">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-red-200 bg-red-800/80 px-2 py-0.5 rounded">
              LIFE SAFETY PROTOCOL
            </span>
            <h2 className="text-xl md:text-2xl font-black text-white mt-1">
              EMERGENCY EVACUATION MODE ACTIVE
            </h2>
            <p className="text-xs text-red-200 mt-0.5">
              Follow highlighted green escape path immediately. Do not use elevators in case of fire.
            </p>
          </div>
        </div>

        <button
          onClick={exitEmergencyMode}
          className="px-4 py-2 rounded-xl bg-navy-900/90 hover:bg-navy-800 text-white font-bold text-xs border border-red-500/50 shadow transition-colors"
        >
          Deactivate
        </button>
      </div>

      {/* Evacuation Route Card */}
      {emergencyData && (
        <div className="p-5 rounded-2xl bg-navy-850 border border-red-500/40 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-navy-700">
            <div>
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                Nearest Safe Emergency Exit
              </span>
              <h3 className="text-lg font-extrabold text-white mt-0.5">
                {emergencyData.evacuationExit?.name || 'Ground Fire Exit Gate'}
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 rounded-xl bg-navy-900 border border-navy-700">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Exit Distance</span>
                <p className="text-sm font-extrabold text-white">{emergencyData.totalDistance} metres</p>
              </div>

              <button
                onClick={() => setActiveView('nav')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all"
              >
                <Compass className="w-4 h-4" />
                <span>Follow Map Route</span>
              </button>
            </div>
          </div>

          {/* Quick Step Sequence */}
          <div className="mt-4 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Immediate Safe Actions:
            </h4>
            {emergencyData.instructions?.slice(0, 4).map((step, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-navy-900/80 border border-navy-700 flex items-center gap-3 text-xs"
              >
                <span className="w-5 h-5 rounded-full bg-red-600 text-white font-bold flex items-center justify-center text-[10px]">
                  {idx + 1}
                </span>
                <span className="text-slate-200 font-medium">{step.instruction}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Two Column Section: Safety Equipment & Emergency Hotline Contacts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Safety Equipment on Floor */}
        <div className="p-5 rounded-2xl bg-navy-850 border border-navy-700/80 shadow-xl">
          <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Safety Equipment on Floor {activeFloor === 0 ? 'Ground' : activeFloor}</span>
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Fire extinguishers and medical kits verified by campus safety:
          </p>

          <div className="space-y-2.5">
            {floorEquipment.length === 0 ? (
              <p className="text-xs text-slate-500">No equipment recorded on this floor.</p>
            ) : (
              floorEquipment.map((eq) => (
                <div
                  key={eq.id}
                  className="p-3 rounded-xl bg-navy-900/90 border border-navy-700/80 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    {eq.type.includes('Extinguisher') ? (
                      <Flame className="w-4 h-4 text-red-400 shrink-0" />
                    ) : (
                      <LifeBuoy className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    <div>
                      <p className="font-bold text-white">{eq.type}</p>
                      <p className="text-[11px] text-slate-400">{eq.location}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-navy-800 text-slate-300">
                    ID: {eq.id}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Emergency Helpline Contacts */}
        <div className="p-5 rounded-2xl bg-navy-850 border border-navy-700/80 shadow-xl">
          <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-emerald-400" />
            <span>Emergency Rapid Helplines</span>
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Tap any hotline number to connect directly:
          </p>

          <div className="space-y-2.5">
            {emergencyInfo?.contacts?.map((contact, idx) => (
              <a
                key={idx}
                href={`tel:${contact.number.replace(/\s+/g, '')}`}
                className="p-3 rounded-xl bg-navy-900/90 hover:bg-navy-800 border border-navy-700/80 hover:border-emerald-500/40 flex items-center justify-between gap-3 text-xs transition-colors group"
              >
                <div>
                  <p className="font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {contact.role}
                  </p>
                  <p className="text-[11px] text-slate-400">24/7 Response Desk</p>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-bold font-mono">
                  <PhoneCall className="w-3 h-3" />
                  <span>{contact.number}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
