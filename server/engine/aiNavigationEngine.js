/**
 * SmartNav AI Navigation Assistant
 * Intelligent bilingual engine (English & Kannada) grounded strictly in the VVIET campus database.
 */

class AINavigationEngine {
  constructor(dataStore, routingEngineFactory) {
    this.dataStore = dataStore;
    this.routingEngineFactory = routingEngineFactory;
  }

  detectLanguage(query) {
    // Check if query contains Kannada unicode range (\u0C80-\u0CFF)
    const kannadaRegex = /[\u0C80-\u0CFF]/;
    return kannadaRegex.test(query) ? 'kn' : 'en';
  }

  processQuery(rawQuery, currentLocationId = 'MAIN_GATE_GROUND') {
    const query = (rawQuery || '').trim().toLowerCase();
    const isKannada = this.detectLanguage(rawQuery);
    const locations = this.dataStore.getLocations();
    const currentLoc = this.dataStore.getLocationById(currentLocationId) || locations[0];

    // Intent 1: Nearest Washroom / ಶೌಚಾಲಯ
    if (
      query.includes('washroom') || query.includes('restroom') || query.includes('toilet') ||
      query.includes('ಶೌಚಾಲಯ') || query.includes('ಟಾಯ್ಲೆಟ್') || query.includes('ಬಾತ್‌ರೂಮ್')
    ) {
      const washrooms = locations.filter(l => l.category === 'Washrooms');
      const sameFloor = washrooms.find(w => w.floor === currentLoc.floor);
      const target = sameFloor || washrooms[0];

      return {
        reply: `The nearest washroom is located on Floor ${target.floor === 0 ? 'Ground' : target.floor} (${target.nearbyLandmarks}). Follow the hallway signs behind the central elevator foyer.`,
        replyKannada: `ಹತ್ತಿರದ ಶೌಚಾಲಯವು ${target.floor === 0 ? 'ನೆಲ ಮಹಡಿ (Ground Floor)' : `${target.floor}ನೇ ಮಹಡಿ`}ಯಲ್ಲಿದೆ (${target.nearbyLandmarks}). ಸೆಂಟ್ರಲ್ ಲಿಫ್ಟ್ ಹಿಂಭಾಗದಲ್ಲಿ ಇದು ಲಭ್ಯವಿದೆ.`,
        targetLocation: target,
        action: {
          type: 'NAVIGATE',
          destinationId: target.id,
          label: isKannada ? 'ಮಾರ್ಗ ತೋರಿಸಿ (Navigate Now)' : 'Navigate to Restroom'
        }
      };
    }

    // Intent 2: Emergency Exit / Evacuation / ತುರ್ತು ನಿರ್ಗಮನ
    if (
      query.includes('emergency') || query.includes('fire') || query.includes('evacuat') ||
      query.includes('ತುರ್ತು') || query.includes('ಬೆಂಕಿ') || query.includes('ನಿರ್ಗಮನ') || query.includes('ಎಕ್ಸಿಟ್')
    ) {
      const exits = locations.filter(l => l.category === 'Emergency Exits');
      const exitTarget = exits.find(e => e.floor === currentLoc.floor) || exits[0];

      return {
        reply: `Emergency exits are marked with illuminated safety signs. On Floor ${currentLoc.floor === 0 ? 'Ground' : currentLoc.floor}, the closest exit is ${exitTarget.name} (${exitTarget.nearbyLandmarks}). You can activate Emergency Mode immediately.`,
        replyKannada: `ತುರ್ತು ನಿರ್ಗಮನ ದ್ವಾರವು ${currentLoc.floor === 0 ? 'ನೆಲ ಮಹಡಿ' : `${currentLoc.floor}ನೇ ಮಹಡಿ`}ಯಲ್ಲಿದೆ: ${exitTarget.name} (${exitTarget.nearbyLandmarks}). ತಕ್ಷಣ ತುರ್ತು ಮೋಡ್ ಸಕ್ರಿಯಗೊಳಿಸಬಹುದು.`,
        targetLocation: exitTarget,
        action: {
          type: 'EMERGENCY_EVACUATE',
          destinationId: exitTarget.id,
          label: isKannada ? 'ತಕ್ಷಣ ನಿರ್ಗಮಿಸಿ (Evacuate Now)' : 'Emergency Evacuation Route'
        }
      };
    }

    // Intent 3: Match VVIET specific location by query
    const matchedLoc = this.findLocationByQuery(query, locations);

    if (matchedLoc) {
      const floorStr = matchedLoc.floor === 0 ? 'Ground Floor' : `Floor ${matchedLoc.floor}`;
      const blockStr = matchedLoc.block ? `${matchedLoc.block}` : '';
      const isMultiFloor = matchedLoc.floor !== currentLoc.floor;

      const transitionHint = isMultiFloor
        ? `You will need to take the staircase or elevator to ${floorStr}.`
        : `It is located on the same floor as your current position.`;

      const knTransitionHint = isMultiFloor
        ? `ನೀವು ಮೆಟ್ಟಿಲು ಅಥವಾ ಲಿಫ್ಟ್ ಮೂಲಕ ${matchedLoc.floor === 0 ? 'ನೆಲ ಮಹಡಿಗೆ' : `${matchedLoc.floor}ನೇ ಮಹಡಿಗೆ`} ಹೋಗಬೇಕು.`
        : `ಇದು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಮಹಡಿಯಲ್ಲೇ ಇದೆ.`;

      return {
        reply: `${matchedLoc.name} (Room ${matchedLoc.roomNumber}) is located on ${floorStr}, ${blockStr}. ${transitionHint} Landmark: ${matchedLoc.nearbyLandmarks}.`,
        replyKannada: `${matchedLoc.name} (ಕೊಠಡಿ ${matchedLoc.roomNumber}) ${matchedLoc.floor === 0 ? 'ನೆಲ ಮಹಡಿ (Ground Floor)' : `${matchedLoc.floor}ನೇ ಮಹಡಿ`}, ${blockStr} ನಲ್ಲಿದೆ. ${knTransitionHint} ಗುರುತು: ${matchedLoc.nearbyLandmarks}.`,
        targetLocation: matchedLoc,
        action: {
          type: 'NAVIGATE',
          destinationId: matchedLoc.id,
          label: isKannada ? `${matchedLoc.roomNumber} ಗೆ ಮಾರ್ಗ ತೋರಿಸಿ` : `Navigate to ${matchedLoc.name}`
        }
      };
    }

    // Intent 4: Block overview query
    if (query.includes('c-block') || query.includes('c block') || query.includes('ಸಿ-ಬ್ಲಾಕ್') || query.includes('ಸಿ ಬ್ಲಾಕ್')) {
      return {
        reply: `C-Block houses Ground Floor classrooms: CSE (C-001), ISE (C-002), EEE (C-003), ECE (C-004), and the 2nd Floor ECE Department (C-201).`,
        replyKannada: `ಸಿ-ಬ್ಲಾಕ್‌ನಲ್ಲಿ ನೆಲ ಮಹಡಿಯಲ್ಲಿ ಸಿಎಸ್ಇ (C-001), ಐಎಸ್ಇ (C-002), ಇಇಇ (C-003), ಇಸಿಇ (C-004) ತರಗತಿಗಳು ಮತ್ತು 2ನೇ ಮಹಡಿಯಲ್ಲಿ ಇಸಿಇ ವಿಭಾಗವಿದೆ (C-201).`,
        targetLocation: locations.find(l => l.id === 'CSE_C001'),
        action: {
          type: 'NAVIGATE',
          destinationId: 'CSE_C001',
          label: isKannada ? 'ಸಿ-ಬ್ಲಾಕ್‌ಗೆ ಹೋಗಿ' : 'Navigate to C-Block (C-001)'
        }
      };
    }

    if (query.includes('b-block') || query.includes('b block') || query.includes('ಬಿ-ಬ್ಲಾಕ್') || query.includes('ಬಿ ಬ್ಲಾಕ್')) {
      return {
        reply: `B-Block houses 1st Floor Physics Lab (B-105), 2nd Floor Physics Dept (B-205) and Computing Labs (B-201, B-203, B-204), and 3rd Floor Mathematics Dept (B-307) and Labs (B-302).`,
        replyKannada: `ಬಿ-ಬ್ಲಾಕ್‌ನಲ್ಲಿ 1ನೇ ಮಹಡಿಯಲ್ಲಿ ಫಿಸಿಕ್ಸ್ ಲ್ಯಾಬ್ (B-105), 2ನೇ ಮಹಡಿಯಲ್ಲಿ ಫಿಸಿಕ್ಸ್ ವಿಭಾಗ (B-205) ಮತ್ತು ಕಂಪ್ಯೂಟಿಂಗ್ ಲ್ಯಾಬ್‌ಗಳು (B-201, B-203, B-204), 3ನೇ ಮಹಡಿಯಲ್ಲಿ ಗಣಿತ ವಿಭಾಗ (B-307) ಮತ್ತು ಲ್ಯಾಬ್‌ಗಳಿವೆ (B-302).`,
        targetLocation: locations.find(l => l.id === 'PHYSICS_LAB_B105'),
        action: {
          type: 'NAVIGATE',
          destinationId: 'PHYSICS_LAB_B105',
          label: isKannada ? 'ಬಿ-ಬ್ಲಾಕ್‌ಗೆ ಹೋಗಿ' : 'Navigate to B-Block (B-105)'
        }
      };
    }

    if (query.includes('a-block') || query.includes('a block') || query.includes('ಎ-ಬ್ಲಾಕ್') || query.includes('ಎ ಬ್ಲಾಕ್')) {
      const caed = locations.find(l => l.id === 'CAED_DEPT_A107');
      return {
        reply: `A-Block houses the CAED Department / Design Lab on the 1st Floor (Room A-107) and the Grand Auditorium on the Ground Floor.`,
        replyKannada: `ಎ-ಬ್ಲಾಕ್‌ನಲ್ಲಿ 1ನೇ ಮಹಡಿಯಲ್ಲಿ CAED ವಿಭಾಗ / ಡಿಸೈನ್ ಲ್ಯಾಬ್ (ಕೊಠಡಿ A-107) ಮತ್ತು ನೆಲ ಮಹಡಿಯಲ್ಲಿ ಆಡಿಟೋರಿಯಂ ಇದೆ.`,
        targetLocation: caed,
        action: {
          type: 'NAVIGATE',
          destinationId: 'CAED_DEPT_A107',
          label: isKannada ? 'ಎ-ಬ್ಲಾಕ್‌ಗೆ ಹೋಗಿ' : 'Navigate to A-Block (A-107)'
        }
      };
    }

    // Default Fallback with VVIET suggestions
    return {
      reply: `I can help you navigate to any classroom, department, or laboratory across A-Block, B-Block, and C-Block at VVIET. Try asking: "Where is C Programming Lab?", "Which floor is Mathematics department on?", "Where is CSE classroom C-001?", or "How do I reach Physics Lab B-105?"`,
      replyKannada: `ನಾನು VVIET ಕ್ಯಾಂಪಸ್‌ನ ಎ-ಬ್ಲಾಕ್, ಬಿ-ಬ್ಲಾಕ್ ಮತ್ತು ಸಿ-ಬ್ಲಾಕ್‌ನ ಯಾವುದೇ ತರಗತಿ, ಲ್ಯಾಬ್ ಅಥವಾ ವಿಭಾಗಕ್ಕೆ ದಾರಿ ತೋರಿಸಬಲ್ಲೆ. "ಸಿ ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಲ್ಯಾಬ್ ಎಲ್ಲಿದೆ?", "ಗಣಿತ ವಿಭಾಗ ಯಾವ ಮಹಡಿಯಲ್ಲಿದೆ?", "ಫಿಸಿಕ್ಸ್ ಲ್ಯಾಬ್ ಎಲ್ಲಿ?", ಅಥವಾ "ಸಿಎಸ್ಇ ಕ್ಲಾಸ್‌ರೂಮ್ C-001 ಎಲ್ಲಿದೆ?" ಎಂದು ಕೇಳಿ.`,
      targetLocation: null,
      suggestions: [
        { en: 'Where is CSE classroom C-001?', kn: 'ಸಿಎಸ್ಇ ಕ್ಲಾಸ್‌ರೂಮ್ C-001 ಎಲ್ಲಿದೆ?' },
        { en: 'Where is Physics Lab B-105?', kn: 'ಫಿಸಿಕ್ಸ್ ಲ್ಯಾಬ್ B-105 ಎಲ್ಲಿದೆ?' },
        { en: 'Where is C Programming Lab B-201?', kn: 'ಸಿ ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಲ್ಯಾಬ್ B-201 ಎಲ್ಲಿದೆ?' },
        { en: 'Where is Microcontroller Lab B-203?', kn: 'ಮೈಕ್ರೋಕಂಟ್ರೋಲರ್ ಲ್ಯಾಬ್ ಎಲ್ಲಿದೆ?' },
        { en: 'Where is Mathematics Dept B-307?', kn: 'ಗಣಿತ ವಿಭಾಗ B-307 ಎಲ್ಲಿದೆ?' },
        { en: 'Where is CAED Department A-107?', kn: 'CAED ವಿಭಾಗ A-107 ಎಲ್ಲಿದೆ?' },
        { en: 'Where is ECE Department C-201?', kn: 'ಇಸಿಇ ವಿಭಾಗ C-201 ಎಲ್ಲಿದೆ?' }
      ]
    };
  }

  findLocationByQuery(query, locations) {
    const q = query.toLowerCase();

    // 1. Classrooms C-Block Ground Floor
    if (q.includes('c-001') || q.includes('c001') || (q.includes('cse') && (q.includes('class') || q.includes('room') || q.includes('ಕ್ಲಾಸ್')))) {
      return locations.find(l => l.id === 'CSE_C001');
    }
    if (q.includes('c-002') || q.includes('c002') || (q.includes('ise') && (q.includes('class') || q.includes('room') || q.includes('ಕ್ಲಾಸ್')))) {
      return locations.find(l => l.id === 'ISE_C002');
    }
    if (q.includes('c-003') || q.includes('c003') || (q.includes('eee') && (q.includes('class') || q.includes('room') || q.includes('ಕ್ಲಾಸ್')))) {
      return locations.find(l => l.id === 'EEE_C003');
    }
    if (q.includes('c-004') || q.includes('c004') || (q.includes('ece') && (q.includes('class') || q.includes('c-004') || q.includes('ground') || q.includes('ನೆಲ')))) {
      return locations.find(l => l.id === 'ECE_C004');
    }

    // 2. Departments & Labs
    if (q.includes('b-307') || q.includes('b307') || q.includes('mathematics') || q.includes('maths') || q.includes('ಗಣಿತ')) {
      if (q.includes('lab') || q.includes('ಲ್ಯಾಬ್') || q.includes('302')) {
        return locations.find(l => l.id === 'MATHS_LAB_B302');
      }
      return locations.find(l => l.id === 'MATHS_DEPT_B307');
    }
    if (q.includes('b-205') || q.includes('b205') || (q.includes('physics') && (q.includes('dept') || q.includes('department') || q.includes('office') || q.includes('ವಿಭಾಗ')))) {
      return locations.find(l => l.id === 'PHYSICS_DEPT_B205');
    }
    if (q.includes('b-105') || q.includes('b105') || q.includes('physics') || q.includes('ಭೌತಶಾಸ್ತ್ರ')) {
      return locations.find(l => l.id === 'PHYSICS_LAB_B105');
    }
    if (q.includes('a-107') || q.includes('a107') || (q.includes('caed') && (q.includes('dept') || q.includes('department') || q.includes('design') || q.includes('a-block') || q.includes('a block') || q.includes('1st floor')))) {
      return locations.find(l => l.id === 'CAED_DEPT_A107');
    }
    if (q.includes('caed') || q.includes('cad')) {
      return locations.find(l => l.id === 'CAED_LAB_B302');
    }
    if (q.includes('c-201') || q.includes('c201') || (q.includes('ece') && (q.includes('dept') || q.includes('department') || q.includes('floor 2') || q.includes('2nd floor') || q.includes('ವಿಭಾಗ')))) {
      return locations.find(l => l.id === 'ECE_DEPT_C201');
    }
    if (q.includes('c prog') || q.includes('c language') || q.includes('b-201') || q.includes('b201') || q.includes('ಸಿ ಪ್ರೋಗ್ರಾಮಿಂಗ್')) {
      return locations.find(l => l.id === 'C_PROG_LAB_B201');
    }
    if (q.includes('microcontroller') || q.includes('embedded') || q.includes('b-203') || q.includes('b203') || q.includes('ಮೈಕ್ರೋಕಂಟ್ರೋಲರ್')) {
      return locations.find(l => l.id === 'MICROCONTROLLER_LAB_B203');
    }
    if (q.includes('dsp') || q.includes('signal processing') || q.includes('b-204') || q.includes('b204') || q.includes('ಡಿಎಸ್‌ಪಿ')) {
      return locations.find(l => l.id === 'DSP_LAB_B204');
    }
    if (q.includes('soft skills') || q.includes('softskills') || q.includes('language lab') || q.includes('ಸಾಫ್ಟ್ ಸ್ಕಿಲ್ಸ್')) {
      return locations.find(l => l.id === 'SOFTSKILLS_LAB_B302');
    }
    if (q.includes('caed lab') || q.includes('cad lab') || (q.includes('caed') && q.includes('302'))) {
      return locations.find(l => l.id === 'CAED_LAB_B302');
    }
    if (q.includes('maths lab') || q.includes('mathematics lab') || (q.includes('maths') && q.includes('lab'))) {
      return locations.find(l => l.id === 'MATHS_LAB_B302');
    }

    // 4. General Facilities
    if (q.includes('library') || q.includes('ಗ್ರಂಥಾಲಯ') || q.includes('ಲೈಬ್ರರಿ')) {
      return locations.find(l => l.id === 'LIBRARY_FLOOR_1');
    }
    if (q.includes('auditorium') || q.includes('visvesvaraya') || q.includes('ಆಡಿಟೋರಿಯಂ') || q.includes('ಸಭಾಂಗಣ')) {
      return locations.find(l => l.id === 'AUDITORIUM_G05');
    }
    if (q.includes('canteen') || q.includes('food') || q.includes('ಕ್ಯಾಂಟೀನ್') || q.includes('ಊಟ')) {
      return locations.find(l => l.id === 'CANTEEN_G20');
    }
    if (q.includes('reception') || q.includes('helpdesk') || q.includes('ರಿಸೆಪ್ಷನ್')) {
      return locations.find(l => l.id === 'RECEPTION_G01');
    }
    if (q.includes('parking') || q.includes('ಪಾರ್ಕಿಂಗ್')) {
      return locations.find(l => l.id === 'PARKING_GATE_G');
    }
    if (q.includes('main gate') || q.includes('portico') || q.includes('entrance') || q.includes('ಪ್ರವೇಶ')) {
      return locations.find(l => l.id === 'MAIN_GATE_GROUND');
    }

    // Generic match
    for (const loc of locations) {
      if (q.includes(loc.name.toLowerCase()) || q.includes(loc.roomNumber.toLowerCase())) {
        return loc;
      }
    }

    return null;
  }
}

module.exports = AINavigationEngine;
