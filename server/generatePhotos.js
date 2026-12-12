const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'assets', 'photos');

function createSvgTemplate(title, subtitle, badgeColor, iconPath, wallColor = '#0f172a', floorAccent = '#1e293b') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380" width="100%" height="100%">
  <defs>
    <linearGradient id="wallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#090d16" />
      <stop offset="100%" stop-color="${wallColor}" />
    </linearGradient>
    <linearGradient id="floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
    <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${badgeColor}" />
      <stop offset="100%" stop-color="#38bdf8" />
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Ceiling & Upper Walls -->
  <rect width="600" height="230" fill="url(#wallGrad)" />

  <!-- Perspective Hallway / Corridor Lines -->
  <polygon points="0,0 120,80 120,230 0,270" fill="#111827" opacity="0.7"/>
  <polygon points="600,0 480,80 480,230 600,270" fill="#111827" opacity="0.7"/>
  
  <!-- Ceiling Light Panels -->
  <rect x="220" y="20" width="160" height="15" rx="4" fill="#e0f2fe" opacity="0.85" filter="url(#glow)"/>
  <rect x="250" y="55" width="100" height="10" rx="3" fill="#e0f2fe" opacity="0.7" />
  <rect x="270" y="80" width="60" height="8" rx="2" fill="#e0f2fe" opacity="0.5" />

  <!-- Floor Plane with Reflective Finish -->
  <polygon points="0,270 120,230 480,230 600,270 600,380 0,380" fill="url(#floorGrad)"/>
  <line x1="300" y1="230" x2="300" y2="380" stroke="#334155" stroke-width="1.5" stroke-dasharray="6,4" />
  <line x1="120" y1="230" x2="0" y2="380" stroke="#334155" stroke-width="1" />
  <line x1="480" y1="230" x2="600" y2="380" stroke="#334155" stroke-width="1" />

  <!-- Directional Guiding Path on Floor -->
  <polygon points="270,380 288,240 312,240 330,380" fill="#0284c7" opacity="0.18" />
  <path d="M 300 360 L 300 250" stroke="#38bdf8" stroke-width="3" stroke-dasharray="10,6" filter="url(#glow)"/>
  <polygon points="300,240 293,252 307,252" fill="#38bdf8" />

  <!-- Center Door / Portal / Entrance Frame -->
  <rect x="190" y="90" width="220" height="140" rx="6" fill="#1e293b" stroke="#475569" stroke-width="2"/>
  <rect x="202" y="102" width="94" height="128" rx="3" fill="#0f172a" stroke="#334155"/>
  <rect x="304" y="102" width="94" height="128" rx="3" fill="#0f172a" stroke="#334155"/>
  <!-- Glass Reflections -->
  <line x1="210" y1="110" x2="280" y2="220" stroke="#ffffff" stroke-width="1.5" opacity="0.15"/>
  <line x1="312" y1="110" x2="382" y2="220" stroke="#ffffff" stroke-width="1.5" opacity="0.15"/>
  <!-- Door Handles -->
  <rect x="286" y="160" width="4" height="24" rx="2" fill="#94a3b8"/>
  <rect x="310" y="160" width="4" height="24" rx="2" fill="#94a3b8"/>

  <!-- Official Architectural Signboard above Portal -->
  <g transform="translate(160, 50)">
    <rect width="280" height="34" rx="5" fill="#0b1329" stroke="${badgeColor}" stroke-width="2" filter="url(#glow)"/>
    <text x="140" y="22" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#f8fafc" text-anchor="middle" letter-spacing="1.2">${title.toUpperCase()}</text>
  </g>

  <!-- Visual Feature Icon or Stamp -->
  <g transform="translate(275, 130)">
    ${iconPath}
  </g>

  <!-- Bottom Navigation HUD Tag -->
  <g transform="translate(20, 315)">
    <rect width="560" height="50" rx="8" fill="#090d16" fill-opacity="0.9" stroke="#334155" stroke-width="1.5"/>
    <circle cx="26" cy="25" r="5" fill="${badgeColor}" filter="url(#glow)"/>
    <text x="44" y="23" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" fill="#f8fafc">${title}</text>
    <text x="44" y="40" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="500" fill="#94a3b8">${subtitle}</text>
    <rect x="440" y="14" width="100" height="24" rx="4" fill="url(#badgeGrad)"/>
    <text x="490" y="30" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="700" fill="#090d16" text-anchor="middle">VVIET VERIFIED</text>
  </g>
</svg>`;
}

const icons = {
  entrance: `<circle cx="25" cy="25" r="22" fill="#0284c7" fill-opacity="0.2"/><path d="M 15 35 L 25 15 L 35 35 Z" fill="#38bdf8"/>`,
  reception: `<circle cx="25" cy="25" r="20" fill="#2563eb" fill-opacity="0.3"/><text x="25" y="32" font-family="sans-serif" font-size="20" font-weight="bold" fill="#60a5fa" text-anchor="middle">i</text>`,
  stairs: `<path d="M 10 38 L 18 38 L 18 30 L 26 30 L 26 22 L 34 22 L 34 14 L 42 14" stroke="#a5b4fc" stroke-width="3" fill="none"/>`,
  elevator: `<rect x="12" y="10" width="26" height="30" rx="3" fill="none" stroke="#60a5fa" stroke-width="2"/><path d="M 20 22 L 25 16 L 30 22 M 20 28 L 25 34 L 30 28" stroke="#60a5fa" stroke-width="2" fill="none"/>`,
  computer: `<rect x="10" y="12" width="30" height="20" rx="2" fill="none" stroke="#38bdf8" stroke-width="2"/><line x1="20" y1="32" x2="30" y2="32" stroke="#38bdf8" stroke-width="2"/><line x1="25" y1="32" x2="25" y2="36" stroke="#38bdf8" stroke-width="2"/>`,
  book: `<path d="M 12 14 L 25 18 L 38 14 L 38 34 L 25 38 L 12 34 Z" fill="none" stroke="#38bdf8" stroke-width="2"/><line x1="25" y1="18" x2="25" y2="38" stroke="#38bdf8" stroke-width="2"/>`,
  library: `<path d="M 12 14 L 25 18 L 38 14 L 38 34 L 25 38 L 12 34 Z" fill="none" stroke="#f59e0b" stroke-width="2"/><line x1="25" y1="18" x2="25" y2="38" stroke="#f59e0b" stroke-width="2"/>`,
  emergency: `<rect x="12" y="12" width="26" height="26" rx="3" fill="#dc2626"/><text x="25" y="30" font-family="sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">EXIT</text>`,
  lab: `<path d="M 21 12 L 29 12 L 29 20 L 37 34 A 4 4 0 0 1 33 38 L 17 38 A 4 4 0 0 1 13 34 L 21 20 Z" fill="none" stroke="#ec4899" stroke-width="2"/>`,
  auditorium: `<circle cx="25" cy="25" r="20" fill="none" stroke="#f59e0b" stroke-width="2"/><polygon points="21,17 32,25 21,33" fill="#f59e0b"/>`,
  restroom: `<circle cx="25" cy="16" r="4" fill="#38bdf8"/><path d="M 20 23 L 30 23 L 32 36 L 27 36 L 27 30 L 23 30 L 23 36 L 18 36 Z" fill="#38bdf8"/>`,
  corridor: `<polygon points="25,12 37,34 13,34" fill="#38bdf8" opacity="0.8"/>`,
  compass: `<circle cx="25" cy="25" r="20" fill="none" stroke="#38bdf8" stroke-width="2"/><polygon points="25,10 30,25 25,23 20,25" fill="#38bdf8"/>`
};

const photos = [
  { file: 'main_entrance.svg', title: 'VVIET Main Campus Entrance', sub: 'Ground Floor Grand Portico & Foyer', color: '#0ea5e9', icon: icons.entrance },
  { file: 'reception.svg', title: 'Central Helpdesk & Reception', sub: 'Ground Floor Foyer (B-Block)', color: '#2563eb', icon: icons.reception },
  { file: 'staircase_west.svg', title: 'West Staircase (B-Block)', sub: 'Transit core to 1st, 2nd & 3rd Floors', color: '#6366f1', icon: icons.stairs },
  { file: 'staircase_east.svg', title: 'East Staircase (C-Block)', sub: 'Connecting C-Block Classrooms & ECE Dept', color: '#6366f1', icon: icons.stairs },
  { file: 'elevator.svg', title: 'Central Campus Elevator', sub: 'Servicing Floors Ground, 1, 2 & 3 (ADA Accessible)', color: '#0284c7', icon: icons.elevator },
  { file: 'corridor.svg', title: 'Connecting Central Corridor', sub: 'Illuminated Hallway with Directional Signage', color: '#0ea5e9', icon: icons.corridor },

  // VVIET Classrooms (Ground Floor C-Block)
  { file: 'cse_c001.svg', title: 'CSE Classroom (C-001)', sub: 'Ground Floor, C-Block (Computer Science & Eng)', color: '#06b6d4', icon: icons.book },
  { file: 'ise_c002.svg', title: 'ISE Classroom (C-002)', sub: 'Ground Floor, C-Block (Information Science & Eng)', color: '#0ea5e9', icon: icons.book },
  { file: 'eee_c003.svg', title: 'EEE Classroom (C-003)', sub: 'Ground Floor, C-Block (Electrical & Electronics Eng)', color: '#3b82f6', icon: icons.book },
  { file: 'ece_c004.svg', title: 'ECE Classroom (C-004)', sub: 'Ground Floor, C-Block (Electronics & Comm Eng)', color: '#6366f1', icon: icons.book },

  // VVIET 1st Floor
  { file: 'caed_a107.svg', title: 'CAED Department / Design Lab', sub: '1st Floor, A-Block (Room A-107)', color: '#38bdf8', icon: icons.compass },
  { file: 'physics_lab_b105.svg', title: 'Physics Laboratory (B-105)', sub: '1st Floor, B-Block (Optics & Physics Experiments)', color: '#a855f7', icon: icons.lab },
  { file: 'library.svg', title: 'VVIET Central Library', sub: '1st Floor, B-Block (Room B-120)', color: '#f59e0b', icon: icons.library },

  // VVIET 2nd Floor
  { file: 'physics_dept_b205.svg', title: 'Physics Department (B-205)', sub: '2nd Floor, B-Block (Faculty & HOD Office)', color: '#a855f7', icon: icons.lab },
  { file: 'c_prog_lab.svg', title: 'C Programming Laboratory', sub: '2nd Floor, B-Block (Room B-201)', color: '#06b6d4', icon: icons.computer },
  { file: 'microcontroller_lab.svg', title: 'Microcontroller & Embedded Lab', sub: '2nd Floor, B-Block (Room B-203)', color: '#10b981', icon: icons.computer },
  { file: 'dsp_lab.svg', title: 'DSP Laboratory (B-204)', sub: '2nd Floor, B-Block (Digital Signal Processing)', color: '#ec4899', icon: icons.computer },
  { file: 'ece_dept_c201.svg', title: 'ECE Department (C-201)', sub: '2nd Floor, C-Block (HOD & Staff Cabins)', color: '#38bdf8', icon: icons.computer },

  // VVIET 3rd Floor
  { file: 'maths_dept_b307.svg', title: 'Mathematics Department (B-307)', sub: '3rd Floor, B-Block (Faculty & HOD Office)', color: '#f43f5e', icon: icons.reception },
  { file: 'maths_lab_b302.svg', title: 'Mathematics & Modeling Lab', sub: '3rd Floor, B-Block (Room B-302)', color: '#0ea5e9', icon: icons.computer },
  { file: 'caed_lab_b302.svg', title: 'CAED CAD Laboratory', sub: '3rd Floor, B-Block (Room B-302A)', color: '#10b981', icon: icons.compass },
  { file: 'softskills_lab_b302.svg', title: 'Soft Skills & Language Lab', sub: '3rd Floor, B-Block (Room B-302B)', color: '#f59e0b', icon: icons.auditorium },

  // General Campus Locations
  { file: 'auditorium.svg', title: 'Sir M. Visvesvaraya Auditorium', sub: 'Ground Floor, A-Block Wing (Capacity: 800)', color: '#f59e0b', icon: icons.auditorium },
  { file: 'canteen.svg', title: 'VVIET Cafeteria & Food Court', sub: 'Ground Floor Courtyard Garden', color: '#10b981', icon: icons.entrance },
  { file: 'parking.svg', title: 'Campus Parking Plaza Gate', sub: 'South-West Gate Area', color: '#64748b', icon: icons.corridor },
  { file: 'emergency_exit.svg', title: 'Emergency Fire Exit Door', sub: 'Push-Bar Steel Fire Rated Door', color: '#ef4444', icon: icons.emergency },
  { file: 'washroom.svg', title: 'Campus Restroom Facilities', sub: 'Touchless Sanitized Restrooms', color: '#0ea5e9', icon: icons.restroom }
];

photos.forEach(item => {
  const content = createSvgTemplate(item.title, item.sub, item.color, item.icon);
  fs.writeFileSync(path.join(targetDir, item.file), content, 'utf8');
});

console.log(`Successfully generated ${photos.length} VVIET visual landmark photographs.`);
