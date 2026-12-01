import { escapeHtml, formatClassLabel } from "../utils/html.js";
import { getClassColor, getPrecisionLabel, MAP_PROVIDER_INFO, svgPointToLatLng, parseSvgPath } from "../services/mapService.js";
import { fetchNearbyOsmFeatures } from "../services/geoDataService.js";

let activeMapState = null;
let leafletMap = null;
let currentMapCenter = null;
let currentPlaceLabel = "";
let nearbyOsmFeatures = [];
let referenceMarker = null;

function selectedDetails(state) {
  const item = state.selectedMapItem;
  if (!item) return '<div class="map-inspector-empty">Set a map center or load nearby OpenStreetMap features. Click a sample marker to inspect it.</div>';
  if (item.kind === "detection") {
    const det = state.detections.find((x) => x.id === item.id);
    if (!det) return "";
    return '<div class="map-inspector-content"><div class="map-inspector-badges"><span class="badge badge--neutral">' +
      escapeHtml(formatClassLabel(det.className)) + '</span><span class="badge ' +
      (det.reviewStatus === "confirmed" ? "badge--confirmed" : "badge--review") + '">' +
      (det.reviewStatus === "confirmed" ? "Confirmed" : "Needs Review") + '</span></div><strong>' +
      escapeHtml(det.label) + '</strong><div>Approx. Lat/Lon: <span class="mono">' +
      det.approxLatLon[0].toFixed(4) + ", " + det.approxLatLon[1].toFixed(4) +
      '</span></div><span class="badge badge--review">' + escapeHtml(getPrecisionLabel(det.locationPrecision)) +
      '</span><div class="map-inspector-note">' + escapeHtml(det.notes) +
      '</div><button class="btn btn--secondary btn--sm" data-jump-det="' + escapeHtml(det.id) +
      '">Open in Detection Review</button></div>';
  }
  if (item.kind === "facility") {
    const fac = state.facilities.find((x) => x.id === item.id);
    return fac ? '<div class="map-inspector-content"><span class="badge badge--demo">Sample Facility</span><strong>' +
      escapeHtml(fac.name) + '</strong><div>Status: ' + escapeHtml(fac.status) + '</div><div>' +
      escapeHtml(fac.capacityNote) + '</div></div>' : "";
  }
  if (item.kind === "road") {
    const road = state.roads.find((x) => x.id === item.id);
    return road ? '<div class="map-inspector-content"><span class="badge badge--review">Sample road status</span><strong>' +
      escapeHtml(road.name) + '</strong><div>' + escapeHtml(road.note) + '</div></div>' : "";
  }
  return '<div class="map-inspector-empty">This feature comes from the selected map layer.</div>';
}

function layerCheckbox(key, label, checked) {
  return '<label><input type="checkbox" data-layer-toggle="' + key + '"' + (checked ? " checked" : "") +
    '><span>' + label + '</span></label>';
}

export function renderMapView(state) {
  activeMapState = state;
  const layers = state.mapLayers;
  const toggles = [
    layerCheckbox("osmFacilities", "OSM services", layers.osmFacilities),
    layerCheckbox("osmRoads", "OSM roads", layers.osmRoads),
    layerCheckbox("osmBuildings", "OSM key buildings", layers.osmBuildings),
    layerCheckbox("floodZones", "Sample flood zones", layers.floodZones),
    layerCheckbox("roads", "Sample road status", layers.roads),
    layerCheckbox("facilities", "Sample facilities", layers.facilities),
    layerCheckbox("detections", "Sample detections", layers.detections),
    layerCheckbox("uncertaintyRings", "Sample uncertainty rings", layers.uncertaintyRings)
  ].join("");
  const roadRows = state.roads.map((road) =>
    '<div><span>' + escapeHtml(road.name) + '</span><span class="badge badge--neutral">Sample</span></div>'
  ).join("");
  return '<div class="view-header"><div>' +
    '<div class="map-title-badges"><span class="badge badge--confirmed">REAL-WORLD MAP</span>' +
    '<span class="badge badge--neutral">NO LIVE DISASTER FEED</span></div>' +
    '<h1>Geographic Assessment Workspace</h1><p>' + escapeHtml(MAP_PROVIDER_INFO.note) +
    ' Enter coordinates or use your device location, then load nearby mapped roads and services. Sample hazard layers are off by default.</p></div></div>' +
    '<div class="grid-asymmetric"><section class="card">' +
    '<div class="card__header map-layer-header"><h2 class="card__title">Map layers</h2><div class="map-layer-toggles">' + toggles + '</div></div>' +
    '<div class="geo-tools"><form id="place-search-form" class="geo-search-form">' +
    '<label class="sr-only" for="place-search-input">Enter latitude and longitude</label>' +
    '<input id="place-search-input" class="input" type="text" inputmode="decimal" placeholder="Latitude, longitude (e.g. 13.0827, 80.2707)" autocomplete="off" required>' +
    '<button class="btn btn--primary" type="submit">Set map center</button></form>' +
    '<button class="btn btn--secondary" id="locate-me-btn" type="button">Use my location</button>' +
    '<button class="btn btn--secondary" id="load-osm-features-btn" type="button">Load nearby map features</button></div>' +
    '<div id="geo-status" class="geo-status" role="status" aria-live="polite">The map starts at the practice mission’s approximate coordinates. Enter new coordinates, use your device location, or click the map, then load nearby OpenStreetMap features.</div>' +
    '<div class="map-container leaflet-map-container"><div class="map-watermark">OPENSTREETMAP GEOGRAPHY | SAMPLE HAZARD LAYERS OFF</div>' +
    '<div id="leaflet-map" class="leaflet-map-canvas" role="application" aria-label="Interactive geographic map">Loading map…</div></div>' +
    '<div class="map-legend"><span class="legend-item"><span class="legend-swatch" style="background:#0284c7"></span>Mapped road</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:#15803d"></span>Mapped service</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:#7c3aed"></span>Tagged key building</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:#f87171"></span>Sample person marker</span>' +
    '<span class="legend-item"><span class="legend-swatch" style="background:#38bdf8"></span>Sample flood zone</span></div></section>' +
    '<aside class="map-side-panel"><section class="card"><div class="card__header"><h2 class="card__title">Map Selection Inspector</h2></div>' +
    selectedDetails(state) + '</section><section class="card"><div class="card__header"><h2 class="card__title">Geographic data sources</h2></div>' +
    '<div id="osm-feature-summary" class="map-road-list"><div><span>Street tiles</span><span class="badge badge--confirmed">OpenStreetMap</span></div>' +
    '<div><span>Nearby roads and services</span><span class="badge badge--neutral">' +
    (nearbyOsmFeatures.length ? nearbyOsmFeatures.length + " loaded" : "Not loaded") +
    '</span></div></div>' + (layers.roads ? '<div id="sample-road-list" class="map-road-list map-sample-list">' + roadRows + '</div>' : '') +
    '<div class="map-data-note"><strong>Important:</strong> Map features show geographic context only. They do not confirm road access, facility status, capacity, or disaster damage. Verify conditions with responders.</div>' +
    '<div class="map-data-note">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></div>' +
    '</section></aside></div>';
}

function statusMessage(message, isError = false) {
  const status = document.getElementById("geo-status");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

function updateFeatureSummary(elements) {
  const target = document.getElementById("osm-feature-summary");
  if (!target) return;
  const services = elements.filter((el) => el.tags && el.tags.amenity).length;
  const roads = elements.filter((el) => el.tags && el.tags.highway).length;
  const buildings = elements.filter((el) => el.tags && el.tags.building).length;
  target.innerHTML = '<div><span>Street tiles</span><span class="badge badge--confirmed">OpenStreetMap</span></div>' +
    '<div><span>Nearby services</span><span class="badge badge--neutral">' + services + ' mapped</span></div>' +
    '<div><span>Nearby roads</span><span class="badge badge--neutral">' + roads + ' mapped</span></div>' +
    '<div><span>Key buildings</span><span class="badge badge--neutral">' + buildings + ' mapped</span></div>' +
    '<div><span>Loaded at</span><span class="badge badge--neutral">' +
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + '</span></div>';
}

function addOsmLayers(map, L, state, features, actions) {
  for (const el of features) {
    const tags = el.tags || {};
    const name = tags.name || tags.amenity || tags.highway || "Unnamed OpenStreetMap feature";
    if (tags.building && stateLayer(state, "osmBuildings") && Array.isArray(el.geometry) && el.geometry.length > 2) {
      const polygon = el.geometry.map((p) => [Number(p.lat), Number(p.lon)]).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
      if (polygon.length > 2) {
        L.polygon(polygon, { color: "#7c3aed", weight: 1.5, fillColor: "#a78bfa", fillOpacity: 0.2 })
          .bindPopup("<strong>" + escapeHtml(name) + "</strong><br>OpenStreetMap building tag: " + escapeHtml(tags.building) +
            "<br><small>Map listing only. No damage or occupancy assessment.</small>").addTo(map);
      }
    }
    if (tags.highway && stateLayer(state, "osmRoads") && Array.isArray(el.geometry) && el.geometry.length > 1) {
      const roadPoints = el.geometry.map((p) => [Number(p.lat), Number(p.lon)]).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
      if (roadPoints.length > 1) {
        L.polyline(roadPoints, { color: "#0284c7", weight: 3, opacity: 0.82 })
          .bindPopup("<strong>" + escapeHtml(name) + "</strong><br>OpenStreetMap road tag: " + escapeHtml(tags.highway) +
            "<br><small>Not a live road-closure report.</small>").addTo(map);
      }
    }
    if (tags.amenity && stateLayer(state, "osmFacilities")) {
      const lat = Number(el.lat ?? (el.center && el.center.lat));
      const lon = Number(el.lon ?? (el.center && el.center.lon));
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const color = tags.amenity === "hospital" || tags.amenity === "clinic" ? "#dc2626" :
        tags.amenity === "fire_station" ? "#ea580c" : tags.amenity === "shelter" ? "#15803d" : "#7c3aed";
      const marker = L.circleMarker([lat, lon], { radius: 8, color: "#fff", weight: 2, fillColor: color, fillOpacity: 0.95 });
      marker.bindPopup("<strong>" + escapeHtml(name) + "</strong><br>OSM amenity: " + escapeHtml(tags.amenity) +
        "<br><small>Map listing only; verify availability and operating status.</small>");
      marker.addTo(map);
    }
  }
  if (stateLayer(state, "floodZones")) {
    for (const zone of activeMapState.floodZones) {
      const points = zone.points.trim().split(/\s+/).map((pair) => {
        const xy = pair.split(",").map(Number);
        return svgPointToLatLng({ x: xy[0], y: xy[1] }, activeMapState.mission.mapBounds);
      });
      L.polygon(points, { color: "#0284c7", weight: 2, dashArray: "7 5", fillColor: "#38bdf8", fillOpacity: 0.16 })
        .bindTooltip(escapeHtml(zone.name) + " — sample incident layer").addTo(map);
    }
  }
  if (stateLayer(state, "roads")) {
    for (const road of activeMapState.roads) {
      const points = parseSvgPath(road.path).map((point) => svgPointToLatLng(point, activeMapState.mission.mapBounds));
      const color = road.status === "blocked" ? "#dc2626" : road.status === "flooded" ? "#d97706" : "#15803d";
      L.polyline(points, { color, weight: 4, opacity: 0.82, dashArray: "7 6" })
        .bindTooltip(escapeHtml(road.name) + " — sample status")
        .on("click", () => actions.selectMapItem({ kind: "road", id: road.id })).addTo(map);
    }
  }
  if (stateLayer(state, "facilities")) {
    for (const fac of activeMapState.facilities) {
      const point = svgPointToLatLng({ x: fac.x, y: fac.y }, activeMapState.mission.mapBounds);
      L.circleMarker(point, { radius: 8, color: "#fff", weight: 2, fillColor: "#15803d", fillOpacity: 0.95 })
        .bindPopup("<strong>" + escapeHtml(fac.name) + "</strong><br>Sample facility — verify status.")
        .on("click", () => actions.selectMapItem({ kind: "facility", id: fac.id })).addTo(map);
    }
  }
  if (stateLayer(state, "detections")) {
    for (const det of activeMapState.detections) {
      const point = svgPointToLatLng(det.mapCoords, activeMapState.mission.mapBounds);
      const color = getClassColor(det.className);
      if (stateLayer(state, "uncertaintyRings")) {
        L.circle(point, { radius: det.locationPrecision === "approximate" ? 85 : 45, color, weight: 1, dashArray: "4 5", fillOpacity: 0.05 }).addTo(map);
      }
      L.circleMarker(point, { radius: 7, color: det.reviewStatus === "confirmed" ? "#fff" : "#111827", weight: 2, fillColor: color, fillOpacity: 1 })
        .bindPopup("<strong>" + escapeHtml(det.label) + "</strong><br>Sample detection · " +
          escapeHtml(getPrecisionLabel(det.locationPrecision)) + "<br><small>Not a live AI result.</small>")
        .on("click", () => actions.selectMapItem({ kind: "detection", id: det.id })).addTo(map);
    }
  }
}

function stateLayer(state, key) {
  return state.mapLayers[key] ?? false;
}

function setLocation(lat, lon, label, actions) {
  currentMapCenter = { lat: Number(lat), lon: Number(lon) };
  currentPlaceLabel = label || "Selected map point";
  nearbyOsmFeatures = [];
  actions.rerender();
}

export function bindMapEvents(container, actions) {
  container.querySelectorAll("[data-layer-toggle]").forEach((checkbox) =>
    checkbox.addEventListener("change", () => actions.toggleMapLayer(checkbox.dataset.layerToggle))
  );
  const jump = container.querySelector("[data-jump-det]");
  jump?.addEventListener("click", () => actions.jumpToDetection(jump.dataset.jumpDet));

  const mapElement = container.querySelector("#leaflet-map");
  if (!mapElement) return;
  if (leafletMap) {
    leafletMap.remove();
    leafletMap = null;
  }
  if (!window.L) {
    mapElement.innerHTML = '<div class="leaflet-map-error">The map library did not load. Check your internet connection and refresh.</div>';
    return;
  }

  const L = window.L;
  const bounds = activeMapState.mission.mapBounds;
  const initialCenter = currentMapCenter ? [currentMapCenter.lat, currentMapCenter.lon] :
    svgPointToLatLng({ x: bounds.width / 2, y: bounds.height / 2 }, bounds);
  const map = L.map(mapElement, { scrollWheelZoom: true, preferCanvas: true }).setView(initialCenter, currentMapCenter ? 14 : 13);
  leafletMap = map;
  referenceMarker = null;
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  L.control.scale({ imperial: false, metric: true }).addTo(map);
  map.on("moveend", () => {
    const center = map.getCenter();
    currentMapCenter = { lat: center.lat, lon: center.lng };
    if (!currentPlaceLabel) currentPlaceLabel = "Current map view";
  });

  if (currentMapCenter) {
    referenceMarker = L.marker([currentMapCenter.lat, currentMapCenter.lon]).addTo(map)
      .bindPopup("<strong>" + escapeHtml(currentPlaceLabel) + "</strong><br>Current map center");
  }
  if (nearbyOsmFeatures.length) addOsmLayers(map, L, activeMapState, nearbyOsmFeatures, actions);
  else addOsmLayers(map, L, activeMapState, [], actions);

  map.on("click", (event) => {
    currentMapCenter = { lat: event.latlng.lat, lon: event.latlng.lng };
    currentPlaceLabel = "Selected map point";
    nearbyOsmFeatures = [];
    actions.rerender();
    statusMessage("Map center selected. Use Load nearby map features to fetch roads and services.");
  });

  const form = container.querySelector("#place-search-form");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = container.querySelector("#place-search-input");
    const query = input.value.trim();
    const parts = query.split(/[ ,]+/).map(Number).filter(Number.isFinite);
    if (parts.length !== 2 || Math.abs(parts[0]) > 90 || Math.abs(parts[1]) > 180) {
      statusMessage("Enter coordinates as latitude, longitude, for example 13.0827, 80.2707.", true);
      return;
    }
    setLocation(parts[0], parts[1], "User-provided coordinates", actions);
    statusMessage("Map centered on " + parts[0].toFixed(5) + ", " + parts[1].toFixed(5) +
      ". Load nearby map features to see OpenStreetMap roads and services.");
  });

  const locateButton = container.querySelector("#locate-me-btn");
  locateButton?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      statusMessage("This browser does not provide location access.", true);
      return;
    }
    statusMessage("Waiting for your browser's location permission…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation(position.coords.latitude, position.coords.longitude, "Your selected location", actions);
        statusMessage("Device location selected. Use Load nearby map features to fetch geographic context.");
      },
      (error) => statusMessage(error.code === 1 ? "Location access was not allowed. Enter coordinates or click the map instead." : "Could not read your location. Enter coordinates or click the map instead.", true),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  });

  const loadButton = container.querySelector("#load-osm-features-btn");
  loadButton?.addEventListener("click", async () => {
    const center = map.getCenter();
    currentMapCenter = { lat: center.lat, lon: center.lng };
    statusMessage("Loading nearby OpenStreetMap roads and services…");
    loadButton.disabled = true;
    try {
      nearbyOsmFeatures = await fetchNearbyOsmFeatures(center.lat, center.lng, 1400);
      if (!nearbyOsmFeatures.length) {
        updateFeatureSummary([]);
        statusMessage("The map-data query returned no mapped roads or services nearby. Try another location.");
        return;
      }
      addOsmLayers(map, L, activeMapState, nearbyOsmFeatures, actions);
      updateFeatureSummary(nearbyOsmFeatures);
      const serviceCount = nearbyOsmFeatures.filter((x) => x.tags?.amenity).length;
      const roadCount = nearbyOsmFeatures.filter((x) => x.tags?.highway).length;
      const buildingCount = nearbyOsmFeatures.filter((x) => x.tags?.building).length;
      statusMessage("Loaded " + serviceCount + " mapped services, " + roadCount + " roads, and " + buildingCount +
        " key buildings near " + (currentPlaceLabel || "the map center") + ". These are map listings, not live status reports.");
    } catch (error) {
      statusMessage(error.message || "Nearby map features could not be loaded. The public data service may be busy.", true);
    } finally {
      loadButton.disabled = false;
    }
  });

  requestAnimationFrame(() => map.invalidateSize());
}








