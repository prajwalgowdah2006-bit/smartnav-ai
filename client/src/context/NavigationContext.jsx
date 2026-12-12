import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  fetchBuildingInfo,
  fetchLocations,
  calculateRoute,
  fetchEmergencyRoute,
  fetchFloorLayouts
} from '../services/api';

const NavigationContext = createContext();

export function NavigationProvider({ children }) {
  const [building, setBuilding] = useState(null);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [floorLayouts, setFloorLayouts] = useState(null);

  // Current user state
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState(null);
  const [routeData, setRouteData] = useState(null);
  const [activeRouteType, setActiveRouteType] = useState('primary');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [activeFloor, setActiveFloor] = useState(0);

  // Options & Modes
  const [wheelchairOnly, setWheelchairOnly] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const [emergencyData, setEmergencyData] = useState(null);
  const [activeView, setActiveView] = useState('home'); // 'home' | 'scanner' | 'search' | 'nav' | 'ai' | 'admin'
  const [notification, setNotification] = useState(null);

  // Initialize data
  useEffect(() => {
    async function init() {
      try {
        const [bInfo, locs, layouts] = await Promise.all([
          fetchBuildingInfo(),
          fetchLocations(),
          fetchFloorLayouts()
        ]);
        setBuilding(bInfo.building);
        setCategories(bInfo.categories || []);
        setLocations(locs);
        setFloorLayouts(layouts);

        // Default initial location to Main Entrance
        const mainGate = locs.find(l => l.id === 'MAIN_GATE_GROUND') || locs[0];
        setCurrentLocation(mainGate);
        setActiveFloor(mainGate ? mainGate.floor : 0);
      } catch (err) {
        console.error('Failed to initialize application data:', err);
      }
    }
    init();
  }, []);

  // Show transient toast / notification
  const showToast = (message, type = 'info') => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => setNotification(null), 4500);
  };

  // Text-To-Speech helper
  const speakText = (text) => {
    if (!speechEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis error:', err);
    }
  };

  // When step changes, speak & auto-update active floor
  const goToStep = (index) => {
    const currentRoute = activeRouteType === 'primary' ? routeData?.primaryRoute : routeData?.alternativeRoute;
    if (!currentRoute?.instructions?.[index]) return;

    const step = currentRoute.instructions[index];
    setActiveStepIndex(index);

    // Auto-switch map floor to match step floor
    if (step.floor !== undefined) {
      setActiveFloor(step.floor);
    }

    // Voice guidance
    speakText(step.instruction);

    // If arrival step, trigger celebration confetti!
    if (step.type === 'arrival') {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }
  };

  const nextStep = () => {
    const currentRoute = activeRouteType === 'primary' ? routeData?.primaryRoute : routeData?.alternativeRoute;
    if (currentRoute && activeStepIndex < currentRoute.instructions.length - 1) {
      goToStep(activeStepIndex + 1);
    }
  };

  const prevStep = () => {
    if (activeStepIndex > 0) {
      goToStep(activeStepIndex - 1);
    }
  };

  // Calculate route between current location & destination
  const navigateToDestination = async (targetLoc, fromLoc = currentLocation) => {
    if (!fromLoc || !targetLoc) return;

    try {
      setDestination(targetLoc);
      const res = await calculateRoute(fromLoc.id, targetLoc.id, { wheelchairOnly });
      setRouteData(res);
      setActiveRouteType('primary');
      setActiveStepIndex(0);
      setActiveFloor(fromLoc.floor);
      setActiveView('nav');

      if (res.primaryRoute?.instructions?.[0]) {
        speakText(res.primaryRoute.instructions[0].instruction);
      }
      showToast(`Route calculated to ${targetLoc.name} (${res.primaryRoute.totalDistance}m)`, 'success');
    } catch (err) {
      console.error('Route calculation error:', err);
      showToast(err.message, 'error');
    }
  };

  // Called when QR code is scanned and identified
  const onLocationIdentified = (loc) => {
    setCurrentLocation(loc);
    setActiveFloor(loc.floor);
    showToast(`Your current location has been identified: ${loc.name}`, 'success');
  };

  // Activate Emergency Evacuation Mode
  const startEmergencyEvacuation = async () => {
    try {
      setIsEmergencyMode(true);
      const currId = currentLocation ? currentLocation.id : 'MAIN_GATE_GROUND';
      const evacData = await fetchEmergencyRoute(currId);
      setEmergencyData(evacData);
      setActiveFloor(currentLocation ? currentLocation.floor : 0);
      setActiveView('nav');

      speakText('Emergency evacuation route activated. Follow the green exit signs immediately.');
      showToast('EMERGENCY: Evacuation route to nearest safe exit generated!', 'error');
    } catch (err) {
      showToast('Unable to calculate evacuation route. Look for physical exit signs.', 'error');
    }
  };

  const exitEmergencyMode = () => {
    setIsEmergencyMode(false);
    setEmergencyData(null);
    showToast('Emergency mode deactivated.', 'info');
  };

  return (
    <NavigationContext.Provider
      value={{
        building,
        categories,
        locations,
        floorLayouts,
        currentLocation,
        setCurrentLocation,
        destination,
        setDestination,
        routeData,
        setRouteData,
        activeRouteType,
        setActiveRouteType,
        activeStepIndex,
        setActiveStepIndex,
        activeFloor,
        setActiveFloor,
        wheelchairOnly,
        setWheelchairOnly,
        speechEnabled,
        setSpeechEnabled,
        isEmergencyMode,
        emergencyData,
        activeView,
        setActiveView,
        notification,
        showToast,
        speakText,
        goToStep,
        nextStep,
        prevStep,
        navigateToDestination,
        onLocationIdentified,
        startEmergencyEvacuation,
        exitEmergencyMode
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within NavigationProvider');
  }
  return context;
}
