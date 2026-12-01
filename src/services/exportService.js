/**
 * Export Service (CSV & GeoJSON)
 * ------------------------------
 * Produces downloadable sample records reflecting current human review status
 * and explicit data_origin / location_precision metadata.
 */

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildDetectionsCsv(detections, sectors) {
  const sectorMap = new Map(sectors.map((s) => [s.id, s]));
  const headers = [
    "id",
    "frame_id",
    "sector_id",
    "sector_name",
    "class",
    "label",
    "confidence",
    "review_status",
    "timestamp_utc",
    "estimated_people",
    "damage_severity_0_to_5",
    "approx_latitude",
    "approx_longitude",
    "location_precision",
    "data_origin",
    "notes"
  ];

  const rows = detections.map((det) => {
    const sector = sectorMap.get(det.sectorId);
    const [lat, lon] = det.approxLatLon || [null, null];
    return [
      det.id,
      det.frameId,
      det.sectorId,
      sector ? sector.name : det.sectorId,
      det.className,
      det.label,
      det.confidence.toFixed(2),
      det.reviewStatus,
      det.timestamp,
      det.estimatedPeople ?? 0,
      det.damageSeverity ?? 0,
      lat ?? "",
      lon ?? "",
      det.locationPrecision || "approximate",
      det.isSimulated ? "DEMO_SAMPLE_SIMULATED" : "LOCAL_UPLOAD_DEMO",
      det.notes || ""
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

export function buildDetectionsGeoJson(mission, detections, sectors) {
  const sectorMap = new Map(sectors.map((s) => [s.id, s]));

  const features = detections.map((det) => {
    const sector = sectorMap.get(det.sectorId);
    const [lat, lon] = det.approxLatLon || [0, 0];

    return {
      type: "Feature",
      id: det.id,
      geometry: {
        type: "Point",
        // GeoJSON coordinate order is [longitude, latitude]
        coordinates: [lon, lat]
      },
      properties: {
        frameId: det.frameId,
        sectorId: det.sectorId,
        sectorName: sector ? sector.name : det.sectorId,
        class: det.className,
        label: det.label,
        confidence: Number(det.confidence.toFixed(2)),
        reviewStatus: det.reviewStatus,
        timestamp: det.timestamp,
        estimatedPeople: det.estimatedPeople ?? 0,
        damageSeverity: det.damageSeverity ?? 0,
        bboxPercent: det.bbox,
        locationPrecision: det.locationPrecision || "approximate",
        locationDisclaimer:
          "Approximate or user-provided coordinates for hackathon demo only. Not RTK/survey GPS.",
        dataOrigin: det.isSimulated ? "DEMO_SAMPLE_SIMULATED" : "LOCAL_UPLOAD_DEMO",
        notes: det.notes || ""
      }
    };
  });

  return JSON.stringify(
    {
      type: "FeatureCollection",
      metadata: {
        missionId: mission.id,
        missionTitle: mission.title,
        exportedAt: new Date().toISOString(),
        disclaimer:
          "SAMPLE / SIMULATED DATA ONLY. Coordinates are approximate or user-provided; human review required before operational use."
      },
      features
    },
    null,
    2
  );
}

export function triggerFileDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


