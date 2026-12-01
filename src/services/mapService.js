/** Map adapter. The base geography is live OpenStreetMap; hazard overlays stay separate. */
export const MAP_PROVIDER_INFO = {
  id: "leaflet-openstreetmap",
  name: "OpenStreetMap geographic context",
  isSimulated: false,
  hasLiveTiles: true,
  note: "Street map tiles come from OpenStreetMap; nearby mapped roads, services, and selected buildings load only when requested. They do not report live road closures, facility capacity, or disaster damage."
};

export function getPrecisionLabel(precision) {
  if (precision === "user_provided") return "User-Provided (No GPS EXIF)";
  if (precision === "approximate") return "Approximate (Coarse / Simulated)";
  return "Approximate";
}

export function getClassColor(className) {
  switch (className) {
    case "person": return "#f87171";
    case "vehicle": return "#fbbf24";
    case "building": return "#38bdf8";
    case "flood_damage": return "#c084fc";
    default: return "#94a3b8";
  }
}

/** Convert the sample SVG's x/y coordinates into approximate map coordinates. */
export function svgPointToLatLng(point, mapBounds) {
  const [south, north] = mapBounds.approxLatRange;
  const [west, east] = mapBounds.approxLonRange;
  const width = mapBounds.width || 1000;
  const height = mapBounds.height || 620;
  const x = Math.max(0, Math.min(width, Number(point.x)));
  const y = Math.max(0, Math.min(height, Number(point.y)));
  return [north - (y / height) * (north - south), west + (x / width) * (east - west)];
}

/** Parse the simple M/L paths used by the sample road layer. */
export function parseSvgPath(path) {
  const numbers = String(path).replace(/[ML]/gi, " ").match(/-?\d+(?:\.\d+)?/g) || [];
  const points = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) {
    points.push({ x: Number(numbers[i]), y: Number(numbers[i + 1]) });
  }
  return points;
}




