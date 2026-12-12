import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  QrCode,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Building,
  Layers,
  ArrowRight,
  Compass,
  Sparkles,
  RefreshCw,
  Search
} from 'lucide-react';
import { fetchLocationByQR } from '../services/api';
import { useNavigation } from '../context/NavigationContext';

export default function QRScannerView() {
  const {
    locations,
    onLocationIdentified,
    setActiveView,
    building
  } = useNavigation();

  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [identifiedLocation, setIdentifiedLocation] = useState(null);
  const [manualCode, setManualCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const html5QrCodeRef = useRef(null);

  // Initialize camera scanner
  const startCamera = async () => {
    setCameraError(null);
    setIdentifiedLocation(null);

    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('qr-reader');
      }

      const qrConfig = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      };

      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        qrConfig,
        async (decodedText) => {
          // Success callback
          await handleQRCodeDetected(decodedText);
          stopCamera();
        },
        () => {
          // Frame error (ignore normal no-qr frame)
        }
      );

      setScanning(true);
    } catch (err) {
      console.warn('Camera start error:', err);
      setCameraError('Camera access denied or unavailable. Please use manual selection or quick-test buttons below.');
      setScanning(false);
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && scanning) {
      try {
        await html5QrCodeRef.current.stop();
        setScanning(false);
      } catch (err) {
        console.warn('Camera stop error:', err);
      }
    }
  };

  // Process detected QR code string
  const handleQRCodeDetected = async (code) => {
    setIsLoading(true);
    try {
      const res = await fetchLocationByQR(code);
      if (res.success && res.location) {
        setIdentifiedLocation(res.location);
        onLocationIdentified(res.location);
      }
    } catch (err) {
      setCameraError(`QR Code detected ("${code}"), but no matching building location was found.`);
    } finally {
      setIsLoading(false);
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch(() => {});
      }
    };
  }, []);

  // Quick sample QR codes for immediate testing
  const sampleQRCodes = [
    { code: 'CSE_C001', label: 'CSE Room C-001 (C-Block)', floor: 'Floor G' },
    { code: 'CAED_DEPT_A107', label: 'CAED Dept A-107 (A-Block)', floor: 'Floor 1' },
    { code: 'PHYSICS_LAB_B105', label: 'Physics Lab B-105 (B-Block)', floor: 'Floor 1' },
    { code: 'C_PROG_LAB_B201', label: 'C Prog Lab B-201 (B-Block)', floor: 'Floor 2' },
    { code: 'ECE_DEPT_C201', label: 'ECE Dept C-201 (C-Block)', floor: 'Floor 2' },
    { code: 'MATHS_DEPT_B307', label: 'Maths Dept B-307 (B-Block)', floor: 'Floor 3' },
    { code: 'MATHS_LAB_B302', label: 'Maths Lab B-302 (B-Block)', floor: 'Floor 3' },
    { code: 'MAIN_GATE_GROUND', label: 'VVIET Main Portico', floor: 'Floor G' }
  ];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 py-2">
      {/* Page Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold mb-2">
          <QrCode className="w-3.5 h-3.5" />
          <span>Location Detection</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white">
          Scan Indoor QR Code
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-lg mx-auto">
          Point your device camera at any SmartNav QR badge mounted on hallway walls, entrances, or office doors.
        </p>
      </div>

      {/* Main Scanner Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Camera Scanner Viewport */}
        <div className="md:col-span-7 flex flex-col gap-3">
          <div className="relative rounded-2xl bg-navy-950 border border-navy-700/80 shadow-2xl overflow-hidden min-h-[340px] flex flex-col items-center justify-center p-4">
            {/* HTML5 QR Code Video Target */}
            <div
              id="qr-reader"
              className={`w-full max-w-[340px] rounded-xl overflow-hidden ${scanning ? 'block' : 'hidden'}`}
            />

            {!scanning && (
              <div className="text-center p-6 flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-navy-900 border border-navy-700 flex items-center justify-center mb-4 shadow-inner">
                  <Camera className="w-8 h-8 text-brand-400 animate-pulse" />
                </div>
                <h3 className="text-base font-bold text-white">Camera Standby</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Click the button below to grant camera access and start scanning location QR codes.
                </p>

                <button
                  onClick={startCamera}
                  disabled={isLoading}
                  className="mt-5 flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-lg shadow-brand-500/30 transition-all"
                >
                  <Camera className="w-4 h-4" />
                  <span>Start Live Camera Scanner</span>
                </button>
              </div>
            )}

            {scanning && (
              <div className="mt-3 flex items-center gap-3">
                <button
                  onClick={stopCamera}
                  className="px-4 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300 text-xs font-semibold border border-navy-600"
                >
                  Stop Camera
                </button>
              </div>
            )}

            {/* Error Message */}
            {cameraError && (
              <div className="mt-3 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2 max-w-sm text-left">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{cameraError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Simulator & Manual Fallback */}
        <div className="md:col-span-5 flex flex-col gap-4">
          {/* Quick-Scan Simulator (Crucial for Instant Testing) */}
          <div className="p-4 rounded-2xl bg-navy-800/90 border border-navy-700/80 shadow-xl">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Instant QR Test Simulator</h3>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Tap any sample campus QR code below to simulate an instant scan:
            </p>

            <div className="grid grid-cols-2 gap-2">
              {sampleQRCodes.map((s) => (
                <button
                  key={s.code}
                  onClick={() => handleQRCodeDetected(s.code)}
                  className="p-2.5 rounded-xl bg-navy-900/90 hover:bg-brand-600/20 border border-navy-700/80 hover:border-brand-500/40 text-left transition-all group"
                >
                  <p className="text-xs font-bold text-slate-200 group-hover:text-brand-300 truncate">
                    {s.label}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span>{s.floor}</span>
                    <span className="text-brand-400 font-mono">#{s.code}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Manual Location Dropdown Selection */}
          <div className="p-4 rounded-2xl bg-navy-800/90 border border-navy-700/80 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-1">Manual Location Select</h3>
            <p className="text-xs text-slate-400 mb-3">
              Select your registered location from the building directory if camera scanning fails:
            </p>

            <select
              value={manualCode}
              onChange={(e) => {
                setManualCode(e.target.value);
                if (e.target.value) handleQRCodeDetected(e.target.value);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-navy-900 border border-navy-700 text-xs text-white focus:outline-none focus:border-brand-500"
            >
              <option value="">-- Choose Registered Location --</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.qrCode || loc.id}>
                  {loc.name} ({loc.roomNumber}) - Floor {loc.floor === 0 ? 'Ground' : loc.floor}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Confirmation Modal: "Your current location has been identified." */}
      {identifiedLocation && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-navy-800 to-navy-900 border border-emerald-500/40 shadow-2xl animate-in fade-in duration-300">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Location Identified
                </span>
                <h3 className="text-lg md:text-xl font-extrabold text-white mt-0.5">
                  Your current location has been identified.
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Registered Node: <span className="font-semibold text-emerald-300">{identifiedLocation.name}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => setIdentifiedLocation(null)}
              className="text-slate-400 hover:text-white p-1 text-sm"
            >
              ✕
            </button>
          </div>

          {/* Location Meta Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-navy-700/60">
            <div className="p-2.5 rounded-xl bg-navy-900/80 border border-navy-700/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Building</span>
              <p className="text-xs font-bold text-white truncate">
                {identifiedLocation.buildingName || building?.name || 'Main Block'}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-navy-900/80 border border-navy-700/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Floor Level</span>
              <p className="text-xs font-bold text-brand-300">
                {identifiedLocation.floor === 0 ? 'Ground Floor (G)' : `Floor ${identifiedLocation.floor}`}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-navy-900/80 border border-navy-700/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Room / Zone</span>
              <p className="text-xs font-bold text-white">{identifiedLocation.roomNumber}</p>
            </div>

            <div className="p-2.5 rounded-xl bg-navy-900/80 border border-navy-700/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Nearby Landmark</span>
              <p className="text-xs font-medium text-slate-300 truncate" title={identifiedLocation.nearbyLandmarks}>
                {identifiedLocation.nearbyLandmarks || 'Near Central Corridor'}
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-end gap-3 mt-5">
            <button
              onClick={() => setActiveView('nav')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-semibold text-xs border border-navy-600 transition-colors"
            >
              <Compass className="w-4 h-4 text-brand-400" />
              <span>View On Floor Map</span>
            </button>

            <button
              onClick={() => setActiveView('search')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all"
            >
              <span>Where would you like to go?</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
