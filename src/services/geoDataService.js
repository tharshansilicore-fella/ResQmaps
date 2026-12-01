const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const osmCache = new Map();

/** Fetch a small, user-requested OpenStreetMap context window around a point. */
export async function fetchNearbyOsmFeatures(latitude, longitude, radiusMeters = 1400) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("The selected map center is invalid.");
  const radius = Math.max(500, Math.min(2000, Number(radiusMeters) || 1400));
  const key = lat.toFixed(4) + "," + lon.toFixed(4) + "," + radius;
  if (osmCache.has(key)) return osmCache.get(key);

  const query = '[out:json][timeout:20];(' +
    'nwr(around:' + radius + ',' + lat + ',' + lon + ')["amenity"~"hospital|clinic|doctors|pharmacy|fire_station|police|shelter"];' +
    'way(around:' + radius + ',' + lat + ',' + lon + ')["highway"~"primary|secondary|tertiary|residential|unclassified"];' +
    'way(around:' + radius + ',' + lat + ',' + lon + ')["building"~"hospital|school|university|public|government|fire_station"];' +
    ');out center geom qt;';
  const response = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8", Accept: "application/json" },
    body: "data=" + encodeURIComponent(query)
  });
  if (!response.ok) throw new Error("OpenStreetMap feature query failed (" + response.status + "). The public map-data service may be busy.");
  const payload = await response.json();
  const features = Array.isArray(payload.elements) ? payload.elements : [];
  osmCache.set(key, features);
  return features;
}


