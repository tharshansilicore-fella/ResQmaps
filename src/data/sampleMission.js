import { SAMPLE_FRAME_SVGS } from "./aerialFrameSvg.js";

/**
 * Sample flood assessment dataset for the ResQMap prototype.
 * Clearly labeled as simulated demo data; no live telemetry or GPS precision is claimed.
 */
export const SAMPLE_MISSION = {
  id: "RESQ-DEMO-2026-04",
  title: "Riverbend Basin Flash-Flood Assessment (Sample Scenario)",
  incidentType: "Urban & Riverine Flash Flood",
  status: "Practice Mission - Review Ready",
  startedAt: "2026-12-01T07:45:00Z",
  imagerySource: "Prepared UAV & satellite practice dataset",
  operatorNote:
    "Prototype scenario for PromptWars × TechSpark. All detections, map geometry, and resource plans are simulated samples requiring human verification.",
  mapBounds: {
    width: 1000,
    height: 620,
    // Relative reference origin only; not calibrated GIS survey data
    approxLatRange: [6.885, 6.915],
    approxLonRange: [79.885, 79.925]
  }
};

export const SAMPLE_SECTORS = [
  {
    id: "sector-a",
    name: "Sector A — North Bridge & Riverside Homes",
    mapCoords: { x: 250, y: 185 },
    approxLatLon: [6.909, 79.895],
    locationPrecision: "approximate",
    precisionReason: "Derived from simulated flight-log sector centroid (no verified RTK GPS).",
    baseAccessDifficulty: 84,
    accessSummary: "Main bridge submerged; approach blocked by fast water and debris.",
    floodDepthEstimate: "1.4m – 2.1m (simulated visual estimate)",
    roadStatus: "Blocked / Submerged"
  },
  {
    id: "sector-b",
    name: "Sector B — Market Junction & Bus Depot",
    mapCoords: { x: 515, y: 270 },
    approxLatLon: [6.902, 79.906],
    locationPrecision: "user_provided",
    precisionReason: "No GPS EXIF in frame; operator pinned approximate intersection.",
    baseAccessDifficulty: 68,
    accessSummary: "Culvert washout on west lane; east alley passable only by high-clearance 4x4.",
    floodDepthEstimate: "0.8m – 1.2m (simulated visual estimate)",
    roadStatus: "Partially Flooded"
  },
  {
    id: "sector-c",
    name: "Sector C — South Clinic Approach Road",
    mapCoords: { x: 430, y: 465 },
    approxLatLon: [6.893, 79.901],
    locationPrecision: "approximate",
    precisionReason: "Coarse satellite crop georeference (~120m uncertainty).",
    baseAccessDifficulty: 72,
    accessSummary: "Embankment scour prevents ambulance crossing; clinic annex perimeter flooded.",
    floodDepthEstimate: "0.7m – 1.1m (simulated visual estimate)",
    roadStatus: "Damaged / Blocked"
  },
  {
    id: "sector-d",
    name: "Sector D — East School Shelter Yard",
    mapCoords: { x: 785, y: 235 },
    approxLatLon: [6.905, 79.918],
    locationPrecision: "user_provided",
    precisionReason: "No GPS EXIF; matched to known school courtyard landmark.",
    baseAccessDifficulty: 22,
    accessSummary: "Primary ridge road dry and passable; courtyard usable for staging.",
    floodDepthEstimate: "0.0m – 0.2m at outer gate",
    roadStatus: "Passable"
  }
];

export const SAMPLE_FRAMES = [
  {
    id: "frame-01",
    title: "Pass 01 — North Bridge Rooftops",
    sectorId: "sector-a",
    platform: "Simulated Quadcopter UAV (120m AGL)",
    timestamp: "2026-12-01T08:14:22Z",
    gpsStatus: "Approximate (Simulated centroid — no verified survey lock)",
    imageUrl: SAMPLE_FRAME_SVGS["frame-01"],
    isUserUploaded: false
  },
  {
    id: "frame-02",
    title: "Pass 02 — Market Junction & Bus Depot",
    sectorId: "sector-b",
    platform: "Simulated Quadcopter UAV (95m AGL)",
    timestamp: "2026-12-01T08:21:05Z",
    gpsStatus: "Missing GPS EXIF — User-Provided Sector",
    imageUrl: SAMPLE_FRAME_SVGS["frame-02"],
    isUserUploaded: false
  },
  {
    id: "frame-03",
    title: "Pass 03 — South Clinic Approach",
    sectorId: "sector-c",
    platform: "Simulated Satellite Tile Crop",
    timestamp: "2026-12-01T08:29:40Z",
    gpsStatus: "Approximate (~120m coarse georeference)",
    imageUrl: SAMPLE_FRAME_SVGS["frame-03"],
    isUserUploaded: false
  },
  {
    id: "frame-04",
    title: "Pass 04 — East School Shelter Yard",
    sectorId: "sector-d",
    platform: "Simulated Quadcopter UAV (110m AGL)",
    timestamp: "2026-12-01T08:36:12Z",
    gpsStatus: "Missing GPS EXIF — Approximate Landmark",
    imageUrl: SAMPLE_FRAME_SVGS["frame-04"],
    isUserUploaded: false
  }
];

export const SAMPLE_DETECTIONS = [
  {
    id: "det-101",
    frameId: "frame-01",
    sectorId: "sector-a",
    className: "person",
    label: "Stranded person on flooded rooftop",
    confidence: 0.91,
    timestamp: "2026-12-01T08:14:22Z",
    bbox: { x: 20, y: 28, w: 7, h: 11 },
    estimatedPeople: 1,
    damageSeverity: 0,
    reviewStatus: "needs_review",
    locationPrecision: "approximate",
    mapCoords: { x: 228, y: 174 },
    approxLatLon: [6.9101, 79.8942],
    notes: "High-visibility figure waving on submerged single-story roof.",
    isSimulated: true
  },
  {
    id: "det-102",
    frameId: "frame-01",
    sectorId: "sector-a",
    className: "building",
    label: "Riverside home surrounded by deep water",
    confidence: 0.89,
    timestamp: "2026-12-01T08:14:22Z",
    bbox: { x: 14, y: 19, w: 22, h: 22 },
    estimatedPeople: 2,
    damageSeverity: 4,
    reviewStatus: "confirmed",
    locationPrecision: "approximate",
    mapCoords: { x: 235, y: 182 },
    approxLatLon: [6.9096, 79.8945],
    notes: "First floor inundated; potential occupants still inside.",
    isSimulated: true
  },
  {
    id: "det-103",
    frameId: "frame-01",
    sectorId: "sector-a",
    className: "flood_damage",
    label: "Roof collapse & silt debris surge",
    confidence: 0.84,
    timestamp: "2026-12-01T08:14:22Z",
    bbox: { x: 44, y: 20, w: 20, h: 18 },
    estimatedPeople: 0,
    damageSeverity: 5,
    reviewStatus: "needs_review",
    locationPrecision: "approximate",
    mapCoords: { x: 274, y: 190 },
    approxLatLon: [6.9091, 79.8962],
    notes: "Structural roof opening visible; debris plume along north channel.",
    isSimulated: true
  },
  {
    id: "det-104",
    frameId: "frame-01",
    sectorId: "sector-a",
    className: "vehicle",
    label: "Partially submerged pickup truck",
    confidence: 0.87,
    timestamp: "2026-12-01T08:14:22Z",
    bbox: { x: 56, y: 52, w: 13, h: 10 },
    estimatedPeople: 1,
    damageSeverity: 3,
    reviewStatus: "needs_review",
    locationPrecision: "approximate",
    mapCoords: { x: 266, y: 212 },
    approxLatLon: [6.9083, 79.8958],
    notes: "Cab window visible above waterline; occupancy unverified.",
    isSimulated: true
  },
  {
    id: "det-201",
    frameId: "frame-02",
    sectorId: "sector-b",
    className: "person",
    label: "Two pedestrians stranded on road median",
    confidence: 0.82,
    timestamp: "2026-12-01T08:21:05Z",
    bbox: { x: 48, y: 41, w: 8, h: 11 },
    estimatedPeople: 2,
    damageSeverity: 0,
    reviewStatus: "confirmed",
    locationPrecision: "user_provided",
    mapCoords: { x: 512, y: 268 },
    approxLatLon: [6.9022, 79.9059],
    notes: "Two individuals standing on narrow dry concrete divider.",
    isSimulated: true
  },
  {
    id: "det-202",
    frameId: "frame-02",
    sectorId: "sector-b",
    className: "vehicle",
    label: "Stranded municipal bus in junction floodwater",
    confidence: 0.94,
    timestamp: "2026-12-01T08:21:05Z",
    bbox: { x: 28, y: 56, w: 19, h: 13 },
    estimatedPeople: 4,
    damageSeverity: 3,
    reviewStatus: "needs_review",
    locationPrecision: "user_provided",
    mapCoords: { x: 492, y: 284 },
    approxLatLon: [6.9016, 79.9051],
    notes: "Water at wheel-arch level; verify whether passengers remain onboard.",
    isSimulated: true
  },
  {
    id: "det-203",
    frameId: "frame-02",
    sectorId: "sector-b",
    className: "building",
    label: "Market warehouse with flooded perimeter",
    confidence: 0.9,
    timestamp: "2026-12-01T08:21:05Z",
    bbox: { x: 62, y: 18, w: 24, h: 26 },
    estimatedPeople: 0,
    damageSeverity: 3,
    reviewStatus: "confirmed",
    locationPrecision: "user_provided",
    mapCoords: { x: 545, y: 256 },
    approxLatLon: [6.9028, 79.9074],
    notes: "Commercial roof intact; loading bay submerged.",
    isSimulated: true
  },
  {
    id: "det-204",
    frameId: "frame-02",
    sectorId: "sector-b",
    className: "flood_damage",
    label: "Washed-out storm culvert / sinkhole",
    confidence: 0.79,
    timestamp: "2026-12-01T08:21:05Z",
    bbox: { x: 14, y: 46, w: 14, h: 22 },
    estimatedPeople: 0,
    damageSeverity: 4,
    reviewStatus: "needs_review",
    locationPrecision: "user_provided",
    mapCoords: { x: 472, y: 274 },
    approxLatLon: [6.902, 79.9042],
    notes: "Pavement collapse risk; blocks standard rescue vehicles.",
    isSimulated: true
  },
  {
    id: "det-301",
    frameId: "frame-03",
    sectorId: "sector-c",
    className: "building",
    label: "South Clinic annex — courtyard flooded",
    confidence: 0.92,
    timestamp: "2026-12-01T08:29:40Z",
    bbox: { x: 18, y: 22, w: 26, h: 26 },
    estimatedPeople: 3,
    damageSeverity: 4,
    reviewStatus: "confirmed",
    locationPrecision: "approximate",
    mapCoords: { x: 405, y: 462 },
    approxLatLon: [6.8932, 79.8998],
    notes: "Clinic structure intact; access ramp underwater.",
    isSimulated: true
  },
  {
    id: "det-302",
    frameId: "frame-03",
    sectorId: "sector-c",
    className: "flood_damage",
    label: "Approach road embankment scour",
    confidence: 0.88,
    timestamp: "2026-12-01T08:29:40Z",
    bbox: { x: 45, y: 42, w: 18, h: 18 },
    estimatedPeople: 0,
    damageSeverity: 4,
    reviewStatus: "needs_review",
    locationPrecision: "approximate",
    mapCoords: { x: 438, y: 472 },
    approxLatLon: [6.8928, 79.9014],
    notes: "Road shoulder eroded by overflow channel; impassable to sedans.",
    isSimulated: true
  },
  {
    id: "det-303",
    frameId: "frame-03",
    sectorId: "sector-c",
    className: "vehicle",
    label: "Ambulance halted before washout",
    confidence: 0.85,
    timestamp: "2026-12-01T08:29:40Z",
    bbox: { x: 64, y: 58, w: 12, h: 10 },
    estimatedPeople: 2,
    damageSeverity: 1,
    reviewStatus: "needs_review",
    locationPrecision: "approximate",
    mapCoords: { x: 462, y: 478 },
    approxLatLon: [6.8924, 79.9025],
    notes: "Emergency vehicle cannot cross scoured gap to reach clinic.",
    isSimulated: true
  },
  {
    id: "det-401",
    frameId: "frame-04",
    sectorId: "sector-d",
    className: "person",
    label: "Evacuee group in dry shelter courtyard",
    confidence: 0.86,
    timestamp: "2026-12-01T08:36:12Z",
    bbox: { x: 36, y: 44, w: 12, h: 13 },
    estimatedPeople: 5,
    damageSeverity: 0,
    reviewStatus: "confirmed",
    locationPrecision: "user_provided",
    mapCoords: { x: 780, y: 235 },
    approxLatLon: [6.9052, 79.9178],
    notes: "Appears to be on dry elevated concrete yard; low immediate hazard.",
    isSimulated: true
  },
  {
    id: "det-402",
    frameId: "frame-04",
    sectorId: "sector-d",
    className: "building",
    label: "East School shelter hall (intact)",
    confidence: 0.95,
    timestamp: "2026-12-01T08:36:12Z",
    bbox: { x: 20, y: 16, w: 30, h: 24 },
    estimatedPeople: 0,
    damageSeverity: 1,
    reviewStatus: "confirmed",
    locationPrecision: "user_provided",
    mapCoords: { x: 798, y: 222 },
    approxLatLon: [6.9058, 79.9184],
    notes: "Dry roof and perimeter; viable temporary shelter & staging site.",
    isSimulated: true
  },
  {
    id: "det-403",
    frameId: "frame-04",
    sectorId: "sector-d",
    className: "vehicle",
    label: "Relief supply van at north gate",
    confidence: 0.91,
    timestamp: "2026-12-01T08:36:12Z",
    bbox: { x: 66, y: 62, w: 13, h: 11 },
    estimatedPeople: 0,
    damageSeverity: 0,
    reviewStatus: "confirmed",
    locationPrecision: "user_provided",
    mapCoords: { x: 814, y: 248 },
    approxLatLon: [6.9045, 79.9191],
    notes: "Dry ground access confirmed along east ridge road.",
    isSimulated: true
  }
];

export const SAMPLE_FLOOD_ZONES = [
  {
    id: "zone-north",
    name: "North Riverbank Overflow Zone (Simulated)",
    severity: "severe",
    points: "80,80 390,70 430,245 310,295 110,255",
    estimatedDepth: "1.4m – 2.1m"
  },
  {
    id: "zone-central",
    name: "Market Basin Flash-Flood Pocket (Simulated)",
    severity: "moderate",
    points: "430,210 615,205 630,340 445,345",
    estimatedDepth: "0.8m – 1.2m"
  },
  {
    id: "zone-south",
    name: "South Clinic Overflow Channel (Simulated)",
    severity: "moderate",
    points: "320,390 540,395 570,545 335,540",
    estimatedDepth: "0.7m – 1.1m"
  }
];

export const SAMPLE_ROADS = [
  {
    id: "road-1",
    name: "North Bridge Arterial",
    status: "blocked",
    path: "M 90 190 L 380 185 L 515 270",
    note: "Submerged deck & debris — impassable"
  },
  {
    id: "road-2",
    name: "Market West Causeway",
    status: "flooded",
    path: "M 360 285 L 515 270 L 650 265",
    note: "Culvert washout on west side; high-clearance only from east"
  },
  {
    id: "road-3",
    name: "Clinic Connector Rd",
    status: "blocked",
    path: "M 515 270 L 430 465 L 610 510",
    note: "Embankment scour at Km 1.4 — ambulance halted"
  },
  {
    id: "road-4",
    name: "East Ridge Highway",
    status: "passable",
    path: "M 650 265 L 785 235 L 930 175",
    note: "Dry elevated corridor — open to staging traffic"
  },
  {
    id: "road-5",
    name: "South-East Bypass",
    status: "passable",
    path: "M 610 510 L 820 420 L 785 235",
    note: "Passable; connects Staging Hub to South Clinic east approach"
  }
];

export const SAMPLE_FACILITIES = [
  {
    id: "fac-1",
    name: "East School Emergency Shelter (Sample)",
    type: "shelter",
    x: 785,
    y: 235,
    status: "Operational (Dry)",
    capacityNote: "Practice scenario capacity estimate ~180; verify with responders"
  },
  {
    id: "fac-2",
    name: "South Community Clinic (Sample)",
    type: "medical",
    x: 398,
    y: 458,
    status: "Access Restricted",
    capacityNote: "Perimeter flooded; road approach damaged"
  },
  {
    id: "fac-3",
    name: "Ridge Fire & Boat Staging Post (Sample)",
    type: "staging",
    x: 845,
    y: 385,
    status: "Ready (Simulated)",
    capacityNote: "Sample swift-water boat & 4x4 depot"
  },
  {
    id: "fac-4",
    name: "Municipal Sports Field LZ (Sample)",
    type: "helipad",
    x: 680,
    y: 135,
    status: "Dry Open Ground",
    capacityNote: "Candidate UAV launch / rotary LZ (unverified)"
  }
];


