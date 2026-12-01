# ResQMap — Geographic Assessment Workspace

A browser-based disaster-assessment workspace for the PromptWars × TechSpark challenge.

## Run locally

1. Extract the whole ZIP into a folder.
2. Open PowerShell in the folder containing `index.html`.
3. Run `python -m http.server 4173`.
4. Open `http://localhost:4173`.

The map needs an internet connection. It uses Leaflet and OpenStreetMap street tiles, and can enter coordinates or use browser location, then request nearby mapped roads and services from a public OpenStreetMap data service. Feature queries happen only after a user action; this build does not use a public address geocoder. Public community endpoints can throttle or be temporarily unavailable.

## Geographic workflow

- Enter latitude/longitude, click the map to set a center, or choose the browser's current location.
- Click **Load nearby map features** to request mapped roads, tagged services such as hospitals and shelters, and selected key-building footprints.
- Toggle the **OpenStreetMap roads**, **OpenStreetMap services**, and **OpenStreetMap key buildings** layers.
- Sample flood zones, sample road status, facilities, detections, and uncertainty rings are off by default and can be enabled separately.
- OpenStreetMap features describe map listings. They do not verify road passability, facility operation, shelter capacity, live hazards, or rescue availability. Confirm those details with local responders.

## Other workspace features

- Mission dashboard and assessment summary
- Local image/video intake and JPEG EXIF GPS inspection
- Detection-review workflow with human confirmation controls
- Transparent priority scoring and response-plan review
- CSV and GeoJSON export

## Current integration limits

This package does not connect to a live satellite/drone feed, an AI detection model, official emergency alerts, or dispatch systems. Preloaded incident detections, flood extents, road conditions, and response recommendations are sample records. Uploaded media is previewed locally; it is not automatically analyzed by an AI model. The actual map geography and requested nearby OSM features are sourced from OpenStreetMap.

For larger or production use, choose contracted/self-hosted map, geocoding, and feature services with appropriate availability, privacy, and usage terms. Do not use this prototype as the sole basis for emergency decisions.

Map data © OpenStreetMap contributors, licensed under the Open Database License. See https://www.openstreetmap.org/copyright.




