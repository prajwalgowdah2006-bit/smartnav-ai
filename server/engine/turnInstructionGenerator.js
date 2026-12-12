/**
 * Turn-by-Turn Indoor Instruction Generator
 * Translates graph coordinate vectors into natural language navigation directions,
 * bearing changes, landmark cues, and matching photographs.
 */

function calculateBearing(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y; // SVG y grows downwards
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
}

function getTurnDirection(prevAngle, currentAngle) {
  let diff = (currentAngle - prevAngle + 360) % 360;
  if (diff > 180) diff -= 360;

  if (Math.abs(diff) <= 25) return 'straight';
  if (diff > 25 && diff <= 65) return 'slight_right';
  if (diff > 65 && diff <= 120) return 'turn_right';
  if (diff > 120) return 'sharp_right';
  if (diff < -25 && diff >= -65) return 'slight_left';
  if (diff < -65 && diff >= -120) return 'turn_left';
  return 'sharp_left';
}

function getStepIcon(turnType) {
  switch (turnType) {
    case 'start': return 'compass';
    case 'straight': return 'arrow-up';
    case 'slight_right': return 'arrow-up-right';
    case 'turn_right': return 'corner-up-right';
    case 'sharp_right': return 'rotate-cw';
    case 'slight_left': return 'arrow-up-left';
    case 'turn_left': return 'corner-up-left';
    case 'sharp_left': return 'rotate-ccw';
    case 'stairs_up': return 'trending-up';
    case 'stairs_down': return 'trending-down';
    case 'elevator': return 'chevrons-up-down';
    case 'arrival': return 'map-pin';
    default: return 'arrow-up';
  }
}

function resolveStepPhoto(node, edge, locations) {
  // If node matches a registered location, use its photo
  const loc = locations.find(l => l.nodeId === node.id || l.id === node.id);
  if (loc && loc.photo) return { photo: loc.photo, caption: loc.name };

  // If node or edge is vertical transition
  if (node.type === 'stairs' || edge?.type === 'stairs') {
    const isWest = node.name.toLowerCase().includes('west') || node.id.includes('WEST');
    return {
      photo: isWest ? '/assets/photos/staircase_west.svg' : '/assets/photos/staircase_east.svg',
      caption: node.name
    };
  }

  if (node.type === 'elevator' || edge?.type === 'elevator') {
    return {
      photo: '/assets/photos/elevator.svg',
      caption: 'Central Elevator Lobby'
    };
  }

  if (node.type === 'exit' || node.isExit) {
    return {
      photo: '/assets/photos/emergency_exit.svg',
      caption: 'Emergency Exit Door'
    };
  }

  if (node.id.includes('CORRIDOR') || node.type === 'corridor' || node.type === 'intersection') {
    return {
      photo: '/assets/photos/corridor.svg',
      caption: `${node.name}`
    };
  }

  return {
    photo: '/assets/photos/corridor.svg',
    caption: node.name
  };
}

function generateTurnInstructions(pathNodes, edgesUsed, locations = []) {
  if (!pathNodes || pathNodes.length === 0) return [];

  const instructions = [];
  const total = pathNodes.length;

  if (total === 1) {
    const n = pathNodes[0];
    const { photo, caption } = resolveStepPhoto(n, null, locations);
    return [{
      stepNumber: 1,
      type: 'arrival',
      icon: 'map-pin',
      instruction: `You are already at ${n.name}.`,
      distanceMeters: 0,
      floor: n.floor,
      nodeId: n.id,
      photo,
      photoCaption: caption,
      hint: 'Your destination is right here.'
    }];
  }

  // Step 1: Start
  const startNode = pathNodes[0];
  const firstEdge = edgesUsed[0];
  const { photo: startPhoto, caption: startCaption } = resolveStepPhoto(startNode, firstEdge, locations);

  instructions.push({
    stepNumber: 1,
    type: 'start',
    icon: 'compass',
    instruction: `Start at ${startNode.name} on Floor ${startNode.floor === 0 ? 'Ground' : startNode.floor}.`,
    distanceMeters: 0,
    floor: startNode.floor,
    nodeId: startNode.id,
    photo: startPhoto,
    photoCaption: startCaption,
    hint: 'Orient yourself facing the main corridor walkway.'
  });

  let previousAngle = null;

  for (let i = 1; i < total; i++) {
    const prevNode = pathNodes[i - 1];
    const currentNode = pathNodes[i];
    const edge = edgesUsed[i - 1];
    const dist = edge ? edge.distance : 10;
    const { photo, caption } = resolveStepPhoto(currentNode, edge, locations);

    // Floor transition
    if (prevNode.floor !== currentNode.floor) {
      const isUp = currentNode.floor > prevNode.floor;
      const targetFloorLabel = currentNode.floor === 0 ? 'Ground Floor' : `Floor ${currentNode.floor}`;
      const isElevator = edge?.type === 'elevator';

      let text = '';
      let icon = '';
      let turnType = '';

      if (isElevator) {
        turnType = 'elevator';
        icon = 'chevrons-up-down';
        text = `Take the Central Elevator to ${targetFloorLabel}.`;
      } else {
        turnType = isUp ? 'stairs_up' : 'stairs_down';
        icon = isUp ? 'trending-up' : 'trending-down';
        text = `${isUp ? 'Climb' : 'Descend'} ${prevNode.name} to ${targetFloorLabel}.`;
      }

      instructions.push({
        stepNumber: instructions.length + 1,
        type: turnType,
        icon,
        instruction: text,
        distanceMeters: dist,
        floor: currentNode.floor,
        nodeId: currentNode.id,
        photo,
        photoCaption: caption,
        hint: `Floor change: Step out at ${targetFloorLabel}.`
      });

      previousAngle = null; // reset bearing after floor change
      continue;
    }

    // Is it final destination?
    const isDestination = i === total - 1;

    // Calculate planar angle
    const currentAngle = calculateBearing(prevNode, currentNode);
    let turnType = 'straight';

    if (previousAngle !== null) {
      turnType = getTurnDirection(previousAngle, currentAngle);
    }
    previousAngle = currentAngle;

    let instructionText = '';
    let hintText = '';

    if (isDestination) {
      instructionText = `Arrive at ${currentNode.name}.`;
      hintText = 'You have reached your destination. Look for the entrance doorway.';
      instructions.push({
        stepNumber: instructions.length + 1,
        type: 'arrival',
        icon: 'map-pin',
        instruction: instructionText,
        distanceMeters: dist,
        floor: currentNode.floor,
        nodeId: currentNode.id,
        photo,
        photoCaption: caption,
        hint: hintText
      });
    } else {
      let turnVerb = 'Walk straight';
      if (turnType === 'turn_right') turnVerb = 'Turn right';
      else if (turnType === 'slight_right') turnVerb = 'Bear slightly right';
      else if (turnType === 'sharp_right') turnVerb = 'Take a sharp right';
      else if (turnType === 'turn_left') turnVerb = 'Turn left';
      else if (turnType === 'slight_left') turnVerb = 'Bear slightly left';
      else if (turnType === 'sharp_left') turnVerb = 'Take a sharp left';

      instructionText = `${turnVerb} along the corridor for approximately ${dist} metres towards ${currentNode.name}.`;
      hintText = `Follow the corridor signage towards ${currentNode.name}.`;

      instructions.push({
        stepNumber: instructions.length + 1,
        type: turnType,
        icon: getStepIcon(turnType),
        instruction: instructionText,
        distanceMeters: dist,
        floor: currentNode.floor,
        nodeId: currentNode.id,
        photo,
        photoCaption: caption,
        hint: hintText
      });
    }
  }

  return instructions;
}

module.exports = {
  generateTurnInstructions
};
