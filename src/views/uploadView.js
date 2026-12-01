import { escapeHtml, formatUtcShort } from "../utils/html.js";

export function renderUploadView(state, localState) {
  const { frames, sectors, uploadedMediaHistory } = state;
  const selectedFileMeta = localState.pendingFileMeta;
  const previewUrl = localState.pendingPreviewUrl;

  return `
    <div class="view-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="badge badge--demo">LOCAL MEDIA ONLY • LOCAL MEDIA PREVIEW</span>
          <span class="badge badge--review">NO REAL AI INFERENCE</span>
        </div>
        <h1>Media Intake & Metadata Review</h1>
        <p>Select a drone/aerial image or video from your device to inspect file metadata and preview how ResQMap handles missing GPS telemetry and human-reviewed sample overlays.</p>
      </div>
    </div>

    <div class="feature-banner-inline">
      <img src="./assets/feature-drone-survey.svg" alt="Aerial drone survey preview illustration" />
      <div style="font-size:13px;color:var(--text-secondary);">
        <strong style="color:var(--text-primary);display:block;margin-bottom:2px;">What happens to your media</strong>
        Selecting an image or video inspects local file headers (checking whether JPEG EXIF GPS tags exist) and displays it locally in your browser. <strong>No real AI detection model runs on uploaded files.</strong> You can optionally attach clearly labeled sample placeholder boxes to test the review workflow.
      </div>
    </div>

    <div class="grid-2">
      <section class="card">
        <div class="card__header">
          <h2 class="card__title">1. Select Image or Video from Device</h2>
        </div>

        <label class="dropzone" id="upload-dropzone" for="media-file-input">
          <input id="media-file-input" type="file" accept="image/*,video/*" hidden />
          <div style="font-weight:700;font-size:15px;margin-bottom:6px;">
            Choose an image or video file (or drag & drop here)
          </div>
          <div style="color:var(--text-secondary);font-size:13px;">
            Supports JPG, PNG, WebP, MP4, WebM • Stays 100% local in your browser
          </div>
        </label>

        ${
          selectedFileMeta
            ? `
          <div style="margin-top:16px;display:flex;flex-direction:column;gap:12px;">
            <div class="media-preview-box">
              ${
                selectedFileMeta.mediaKind === "video"
                  ? `<video src="${previewUrl}" controls muted playsinline></video>`
                  : `<img src="${previewUrl}" alt="Local upload preview" />`
              }
            </div>

            <div style="background:var(--bg-inset);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:12px;font-size:12px;">
              <div><strong>File:</strong> ${escapeHtml(selectedFileMeta.fileName)} (${Math.round(selectedFileMeta.fileSizeBytes / 1024)} KB)</div>
              <div><strong>Type:</strong> ${escapeHtml(selectedFileMeta.mimeType)} • <strong>Modified:</strong> ${escapeHtml(formatUtcShort(selectedFileMeta.lastModifiedIso))}</div>
              <div style="margin-top:6px;">
                <span class="badge ${selectedFileMeta.hasGpsTag ? "badge--review" : "badge--critical"}">
                  ${escapeHtml(selectedFileMeta.gpsLabel)}
                </span>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              <label for="upload-sector-select" style="font-size:12px;font-weight:700;color:var(--text-secondary);">
                Assign Approximate / User-Provided Sector:
              </label>
              <select id="upload-sector-select" class="select">
                ${sectors
                  .map(
                    (s) =>
                      `<option value="${escapeHtml(s.id)}" ${localState.selectedSectorId === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`
                  )
                  .join("")}
              </select>

              <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;margin-top:4px;">
                <input type="checkbox" id="attach-demo-boxes-cb" ${localState.attachDemoBoxes ? "checked" : ""} />
                <span>Attach 2 clearly labeled <strong>sample placeholder detections</strong> (not real AI)</span>
              </label>

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
                <button class="btn btn--primary" id="confirm-add-upload-btn">Add to Review Queue</button>
                <button class="btn btn--ghost" id="clear-pending-upload-btn">Clear Selection</button>
              </div>
            </div>
          </div>
        `
            : `
          <div style="margin-top:14px;color:var(--text-muted);font-size:13px;">
            No local file selected yet. You can also explore the 4 prepared aerial frames on the right.
          </div>
        `
        }
      </section>

      <section class="card">
        <div class="card__header">
          <h2 class="card__title">2. Sample Aerial Frames & Uploaded History</h2>
          <span class="badge badge--demo">${frames.length} Active Frames</span>
        </div>

        <div class="frame-strip">
          ${frames
            .map(
              (f) => `
            <button class="frame-thumb ${state.selectedFrameId === f.id ? "is-active" : ""}" data-open-frame="${escapeHtml(f.id)}">
              <img src="${f.imageUrl}" alt="${escapeHtml(f.title)}" />
              <div class="frame-thumb__title">${escapeHtml(f.title)}</div>
              <div class="frame-thumb__meta">
                ${f.isUserUploaded ? "Local Upload (User-Provided)" : "Sample Aerial Frame"} • ${escapeHtml(formatUtcShort(f.timestamp))}
              </div>
            </button>
          `
            )
            .join("")}
        </div>

        ${
          uploadedMediaHistory.length > 0
            ? `
          <div style="margin-top:16px;">
            <h3 style="font-size:13px;margin:0 0 8px;">Uploaded Local Media Log</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${uploadedMediaHistory
                .map(
                  (item) => `
                <div style="background:var(--bg-inset);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:10px;font-size:12px;">
                  <strong>${escapeHtml(item.fileMeta.fileName)}</strong> (${escapeHtml(item.fileMeta.mediaKind)})
                  <div style="color:var(--text-secondary);">Sector: ${escapeHtml(item.sectorName)} • ${escapeHtml(item.fileMeta.gpsLabel)}</div>
                  <div style="color:var(--text-muted);">Sample overlay attached: ${item.demoAttached ? "Yes (simulated placeholders)" : "No"}</div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        `
            : ""
        }
      </section>
    </div>
  `;
}

export function bindUploadEvents(container, actions, localState) {
  const fileInput = container.querySelector("#media-file-input");
  const dropzone = container.querySelector("#upload-dropzone");

  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) actions.handleLocalFileSelect(file);
    });
  }

  if (dropzone) {
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      const file = e.dataTransfer?.files?.[0];
      if (file) actions.handleLocalFileSelect(file);
    });
  }

  const sectorSelect = container.querySelector("#upload-sector-select");
  if (sectorSelect) {
    sectorSelect.addEventListener("change", (e) => {
      localState.selectedSectorId = e.target.value;
    });
  }

  const cb = container.querySelector("#attach-demo-boxes-cb");
  if (cb) {
    cb.addEventListener("change", (e) => {
      localState.attachDemoBoxes = e.target.checked;
    });
  }

  const addBtn = container.querySelector("#confirm-add-upload-btn");
  if (addBtn) {
    addBtn.addEventListener("click", () => actions.commitPendingUpload());
  }

  const clearBtn = container.querySelector("#clear-pending-upload-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => actions.clearPendingUpload());
  }

  container.querySelectorAll("[data-open-frame]").forEach((btn) => {
    btn.addEventListener("click", () => {
      actions.selectFrameAndReview(btn.dataset.openFrame);
    });
  });
}






