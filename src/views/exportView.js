import { escapeHtml } from "../utils/html.js";
import { buildDetectionsCsv, buildDetectionsGeoJson, triggerFileDownload } from "../services/exportService.js";

export function renderExportView(state, exportUiState) {
  const { mission, detections, sectors, summary } = state;
  const activeFormat = exportUiState.previewFormat || "geojson";

  const csvText = buildDetectionsCsv(detections, sectors);
  const geoJsonText = buildDetectionsGeoJson(mission, detections, sectors);
  const previewContent = activeFormat === "csv" ? csvText : geoJsonText;

  return `
    <div class="view-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="badge badge--demo">SAMPLE RECORDS EXPORT</span>
          <span class="badge badge--neutral">Includes Review Status & Precision Metadata</span>
        </div>
        <h1>Export Assessment Records (CSV & GeoJSON)</h1>
        <p>Download the current detection table (including your human-review decisions) as CSV or GeoJSON. Exported files embed explicit sample-data and approximate-location disclaimers.</p>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:16px;">
      <section class="card">
        <div class="card__header">
          <h2 class="card__title">Download Sample Outputs</h2>
        </div>
        <p style="color:var(--text-secondary);font-size:13px;margin-top:0;">
          Ready to export <strong>${summary.totalDetections}</strong> sample detection records
          (<strong>${summary.confirmedCount}</strong> confirmed, <strong>${summary.needsReviewCount}</strong> needs review).
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn--primary" id="download-csv-btn">Download CSV (.csv)</button>
          <button class="btn btn--secondary" id="download-geojson-btn">Download GeoJSON (.geojson)</button>
        </div>
      </section>

      <section class="card">
        <div class="card__header">
          <h2 class="card__title">Export Guardrails Included in Schema</h2>
        </div>
        <ul class="reason-list">
          <li><code>data_origin</code> is tagged <code>DEMO_SAMPLE_SIMULATED</code> or <code>LOCAL_UPLOAD_DEMO</code>.</li>
          <li><code>location_precision</code> explicitly states <code>approximate</code> or <code>user_provided</code>.</li>
          <li>GeoJSON <code>metadata.disclaimer</code> warns downstream GIS tools that coordinates are not survey GPS.</li>
        </ul>
      </section>
    </div>

    <section class="card">
      <div class="card__header">
        <h2 class="card__title">Live Payload Preview (${activeFormat.toUpperCase()})</h2>
        <div style="display:flex;gap:6px;">
          <button class="btn btn--sm ${activeFormat === "geojson" ? "btn--primary" : "btn--ghost"}" data-preview-fmt="geojson">GeoJSON</button>
          <button class="btn btn--sm ${activeFormat === "csv" ? "btn--primary" : "btn--ghost"}" data-preview-fmt="csv">CSV</button>
        </div>
      </div>
      <pre class="code-preview">${escapeHtml(previewContent)}</pre>
    </section>
  `;
}

export function bindExportEvents(container, state, exportUiState, actions) {
  const csvBtn = container.querySelector("#download-csv-btn");
  if (csvBtn) {
    csvBtn.addEventListener("click", () => {
      const content = buildDetectionsCsv(state.detections, state.sectors);
      triggerFileDownload("resqmap-sample-detections.csv", content, "text/csv;charset=utf-8");
      actions.toast("Downloaded resqmap-sample-detections.csv (sample records).");
    });
  }

  const geoBtn = container.querySelector("#download-geojson-btn");
  if (geoBtn) {
    geoBtn.addEventListener("click", () => {
      const content = buildDetectionsGeoJson(state.mission, state.detections, state.sectors);
      triggerFileDownload("resqmap-sample-detections.geojson", content, "application/geo+json;charset=utf-8");
      actions.toast("Downloaded resqmap-sample-detections.geojson (sample records).");
    });
  }

  container.querySelectorAll("[data-preview-fmt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      exportUiState.previewFormat = btn.dataset.previewFmt;
      actions.rerender();
    });
  });
}



