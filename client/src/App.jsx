import React from 'react';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import QRScannerView from './components/QRScannerView';
import DestinationSearch from './components/DestinationSearch';
import NavigationPageView from './components/NavigationPageView';
import AIAssistantView from './components/AIAssistantView';
import AdminDashboard from './components/AdminDashboard';
import EmergencyModal from './components/EmergencyModal';
import {
  Compass,
  CheckCircle2,
  AlertCircle,
  Info,
  ShieldAlert,
  Building2,
  QrCode
} from 'lucide-react';

function AppContent() {
  const {
    activeView,
    notification,
    isEmergencyMode,
    building
  } = useNavigation();

  return (
    <div className="min-h-screen flex flex-col bg-navy-900 text-slate-100">
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Toast Notification */}
        {notification && (
          <div
            className={`fixed top-16 right-4 z-50 max-w-sm p-4 rounded-xl shadow-2xl backdrop-blur-md border animate-in slide-in-from-top duration-300 flex items-start gap-3 text-xs ${
              notification.type === 'error'
                ? 'bg-red-950/90 border-red-500/50 text-red-100'
                : notification.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100'
                : 'bg-navy-800/90 border-brand-500/50 text-slate-100'
            }`}
          >
            {notification.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            ) : notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
            )}
            <p className="font-semibold leading-relaxed">{notification.message}</p>
          </div>
        )}

        {/* Emergency Mode View Override or Regular View */}
        {isEmergencyMode ? (
          <div className="flex flex-col gap-6">
            <EmergencyModal />
            <NavigationPageView />
          </div>
        ) : (
          <>
            {activeView === 'home' && <HomeView />}
            {activeView === 'scanner' && <QRScannerView />}
            {activeView === 'search' && <DestinationSearch />}
            {activeView === 'nav' && <NavigationPageView />}
            {activeView === 'ai' && <AIAssistantView />}
            {activeView === 'admin' && <AdminDashboard />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-navy-950 border-t border-navy-800/80 py-6 px-4 mt-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-brand-400" />
            <span className="font-bold text-slate-200">
              SmartNav AI
            </span>
            <span>— Intelligent Indoor Navigation System</span>
          </div>

          <div className="flex items-center gap-4 text-slate-500 text-[11px]">
            <span>Building: {building?.name || 'Tech Innovations Complex'}</span>
            <span>•</span>
            <span>Dijkstra Shortest Path Engine</span>
            <span>•</span>
            <span>Kannada & English AI</span>
          </div>

          <div className="text-[11px] text-slate-500">
            QR Code Grounded Positioning • Multi-Floor Visual Guidance
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <NavigationProvider>
      <AppContent />
    </NavigationProvider>
  );
}
