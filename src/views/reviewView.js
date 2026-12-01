import { escapeHtml, formatUtcShort, formatClassLabel } from "../utils/html.js";

export function renderReviewView(state) {
  const {
    frames,
    detections,
    sectors,
    selectedFrameId,
    selectedDetectionId,
    reviewFilterClass,
    reviewFilterStatus
  } = state;

  const activeFrame = frames.find((f) => f.id === selectedFrameId) || frames[0];
  const sectorMap = new Map(sectors.map((s) => [s.id, s]));

  const filteredDetections = detections.filter((d) => {
    const classOk = reviewFilterClass === "all" || d.className === reviewFilterClass;
    const statusOk = reviewFilterStatus === "all" || d.reviewStatus === reviewFilterStatus;
    return classOk && statusOk;
  });

  const frameDetections = filteredDetections.filter((d) => d.frameId === activeFrame.id);
  const selectedDet =
    detections.find((d) => d.id === selectedDetectionId) || frameDetections[0] || filteredDetections[0];

  return `
    <div class="view-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="badge badge--demo">SAMPLE DETECTIONS • HUMAN TRIAGE</span>
          <span class="badge badge--neutral">Shortcuts: C = Confirm, R = Needs Review</span>
        </div>
        <h1>Detection Review & Bounding-Box Verification</h1>
        <p>Inspect sample detections of people, vehicles, buildings, and flood damage. Mark each item as <strong>Confirmed</strong> or <strong>Needs Review</strong> to update priorities and exports.</p>
      </div>
    </div>

    <div class="feature-banner-inline">
      <img src="./assets/feature-human-review.svg" alt="Human-in-the-loop bounding box verification illustration" />
      <div style="font-size:13px;color:var(--text-secondary);">
        <strong style="color:var(--text-primary);display:block;margin-bottom:2px;">Human Verification Step</strong>
        Click any bounding box on the frame or select an item from the queue to inspect its class, confidence, timestamp, and location basis, then mark it <strong>Confirmed</strong> or <strong>Needs Review</strong>.
      </div>
    </div>

    <div class="card" style="margin-bottom:16px;">
      <div class="card__header">
        <h2 class="card__title">Select Frame</h2>
        <span style="font-size:12px;color:var(--text-secondary);">
          ${escapeHtml(activeFrame.platform)} • ${escapeHtml(activeFrame.gpsStatus)}
        </span>
      </div>
      <div class="frame-strip">
        ${frames
          .map((f) => {
            const count = detections.filter((d) => d.frameId === f.id).length;
            const pending = detections.filter(
              (d) => d.frameId === f.id && d.reviewStatus === "needs_review"
            ).length;
            return `
              <button class="frame-thumb ${f.id === activeFrame.id ? "is-active" : ""}" data-select-frame="${escapeHtml(f.id)}">
                <img src="${f.imageUrl}" alt="${escapeHtml(f.title)}" />
                <div class="frame-thumb__title">${escapeHtml(f.title)}</div>
                <div class="frame-thumb__meta">${count} detections • ${pending} needs review</div>
              </button>
            `;
          })
          .join("")}
      </div>
    </div>

    <div class="grid-asymmetric">
      <!-- Left: Bounding-Box Preview -->
      <section class="card">
        <div class="card__header">
          <div>
            <h2 class="card__title">${escapeHtml(activeFrame.title)}</h2>
            <div style="font-size:12px;color:var(--text-secondary);">
              Timestamp: <span class="mono">${escapeHtml(formatUtcShort(activeFrame.timestamp))}</span> •
              ${escapeHtml(activeFrame.gpsStatus)}
            </div>
          </div>
          <span class="badge badge--demo">${frameDetections.length} visible box(es)</span>
        </div>

        <div class="bbox-stage">
          <img class="bbox-stage__img" src="${activeFrame.imageUrl}" alt="${escapeHtml(activeFrame.title)}" />
          <div class="bbox-overlay">
            ${frameDetections
              .map((det) => {
                const isSelected = selectedDet && selectedDet.id === det.id;
                const statusBadge = det.reviewStatus === "confirmed" ? "✓" : "?";
                return `
                  <button
                    type="button"
                    class="bbox-box bbox-box--${escapeHtml(det.className)} is-${escapeHtml(det.reviewStatus)} ${isSelected ? "is-selected" : ""}"
                    style="left:${det.bbox.x}%;top:${det.bbox.y}%;width:${det.bbox.w}%;height:${det.bbox.h}%;"
                    data-select-det="${escapeHtml(det.id)}"
                    title="${escapeHtml(det.label)} (${Math.round(det.confidence * 100)}%)"
                  >
                    <span class="bbox-tag">${statusBadge} ${escapeHtml(formatClassLabel(det.className))} ${Math.round(det.confidence * 100)}%</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>

        ${
          selectedDet
            ? `
          <div style="margin-top:14px;background:var(--bg-inset);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:14px;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                  <span class="badge badge--neutral">${escapeHtml(formatClassLabel(selectedDet.className))}</span>
                  <span class="badge ${selectedDet.reviewStatus === "confirmed" ? "badge--confirmed" : "badge--review"}">
                    ${selectedDet.reviewStatus === "confirmed" ? "Confirmed" : "Needs Review"}
                  </span>
                  <span class="badge badge--demo">${selectedDet.isSimulated ? "Sample Detection" : "Sample Placeholder"}</span>
                </div>
                <h3 style="margin:0 0 4px;font-size:15px;">${escapeHtml(selectedDet.label)}</h3>
                <div style="font-size:12px;color:var(--text-secondary);">
                  Confidence: <strong class="tabular">${Math.round(selectedDet.confidence * 100)}%</strong> •
                  Timestamp: <span class="mono">${escapeHtml(formatUtcShort(selectedDet.timestamp))}</span> •
                  Sector: ${escapeHtml(sectorMap.get(selectedDet.sectorId)?.name || selectedDet.sectorId)}
                </div>
                <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">
                  Location status: <strong>${selectedDet.locationPrecision === "user_provided" ? "User-Provided (No GPS EXIF)" : "Approximate"}</strong> — ${escapeHtml(selectedDet.notes)}
                </div>
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button
                  class="btn btn--confirm ${selectedDet.reviewStatus === "confirmed" ? "is-selected" : ""}"
                  data-set-status="confirmed"
                  data-det-id="${escapeHtml(selectedDet.id)}"
                >
                  ✓ Confirm
                </button>
                <button
                  class="btn btn--review ${selectedDet.reviewStatus === "needs_review" ? "is-selected" : ""}"
                  data-set-status="needs_review"
                  data-det-id="${escapeHtml(selectedDet.id)}"
                >
                  ? Needs Review
                </button>
              </div>
            </div>
          </div>
        `
            : `<p style="color:var(--text-muted);margin-top:12px;">No detection matches the current filter.</p>`
        }
      </section>

      <!-- Right: Filterable Queue -->
      <section class="card">
        <div class="card__header">
          <h2 class="card__title">Detection Queue (${filteredDetections.length})</h2>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
          <select id="filter-class-select" class="select" aria-label="Filter by class">
            <option value="all" ${reviewFilterClass === "all" ? "selected" : ""}>All Classes</option>
            <option value="person" ${reviewFilterClass === "person" ? "selected" : ""}>Person</option>
            <option value="vehicle" ${reviewFilterClass === "vehicle" ? "selected" : ""}>Vehicle</option>
            <option value="building" ${reviewFilterClass === "building" ? "selected" : ""}>Building</option>
            <option value="flood_damage" ${reviewFilterClass === "flood_damage" ? "selected" : ""}>Possible Damage</option>
          </select>

          <select id="filter-status-select" class="select" aria-label="Filter by review status">
            <option value="all" ${reviewFilterStatus === "all" ? "selected" : ""}>All Statuses</option>
            <option value="needs_review" ${reviewFilterStatus === "needs_review" ? "selected" : ""}>Needs Review</option>
            <option value="confirmed" ${reviewFilterStatus === "confirmed" ? "selected" : ""}>Confirmed</option>
          </select>
        </div>

        <div class="detection-list">
          ${
            filteredDetections.length === 0
              ? `<div style="padding:18px;text-align:center;color:var(--text-muted);">No detections match current filters.</div>`
              : filteredDetections
                  .map((det) => {
                    const isSelected = selectedDet && selectedDet.id === det.id;
                    return `
                      <div class="detection-item ${isSelected ? "is-selected" : ""}" data-select-det="${escapeHtml(det.id)}">
                        <div class="detection-item__top">
                          <strong style="font-size:13px;">${escapeHtml(det.label)}</strong>
                          <span class="badge ${det.reviewStatus === "confirmed" ? "badge--confirmed" : "badge--review"}">
                            ${det.reviewStatus === "confirmed" ? "Confirmed" : "Needs Review"}
                          </span>
                        </div>
                        <div class="detection-item__meta tabular">
                          <span>Class: <strong>${escapeHtml(formatClassLabel(det.className))}</strong></span>
                          <span>Conf: <strong>${Math.round(det.confidence * 100)}%</strong></span>
                          <span class="mono">${escapeHtml(det.timestamp.slice(11, 19))}Z</span>
                        </div>
                        <div class="detection-item__actions">
                          <button
                            class="btn btn--sm btn--confirm ${det.reviewStatus === "confirmed" ? "is-selected" : ""}"
                            data-set-status="confirmed"
                            data-det-id="${escapeHtml(det.id)}"
                          >
                            Confirm
                          </button>
                          <button
                            class="btn btn--sm btn--review ${det.reviewStatus === "needs_review" ? "is-selected" : ""}"
                            data-set-status="needs_review"
                            data-det-id="${escapeHtml(det.id)}"
                          >
                            Needs Review
                          </button>
                        </div>
                      </div>
                    `;
                  })
                  .join("")
          }
        </div>
      </section>
    </div>
  `;
}

export function bindReviewEvents(container, actions) {
  container.querySelectorAll("[data-select-frame]").forEach((btn) => {
    btn.addEventListener("click", () => actions.selectFrame(btn.dataset.selectFrame));
  });

  container.querySelectorAll("[data-select-det]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-set-status]")) return;
      actions.selectDetection(el.dataset.selectDet);
    });
  });

  container.querySelectorAll("[data-set-status]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      actions.setDetectionStatus(btn.dataset.detId, btn.dataset.setStatus);
    });
  });

  const classSel = container.querySelector("#filter-class-select");
  if (classSel) {
    classSel.addEventListener("change", (e) => actions.setReviewFilters({ className: e.target.value }));
  }

  const statusSel = container.querySelector("#filter-status-select");
  if (statusSel) {
    statusSel.addEventListener("change", (e) => actions.setReviewFilters({ status: e.target.value }));
  }
}



