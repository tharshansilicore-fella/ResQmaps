import { missionStore } from "./services/missionStore.js";
import { inspectMediaFile } from "./utils/exifInspector.js";
import { renderDashboardView, bindDashboardEvents } from "./views/dashboardView.js";
import { renderUploadView, bindUploadEvents } from "./views/uploadView.js";
import { renderReviewView, bindReviewEvents } from "./views/reviewView.js";
import { renderMapView, bindMapEvents } from "./views/mapView.js";
import { renderPriorityView, bindPriorityEvents } from "./views/priorityView.js";
import { renderResponseView, bindResponseEvents } from "./views/responseView.js";
import { renderExportView, bindExportEvents } from "./views/exportView.js";

const WALKTHROUGH_STEPS = [
  {
    view: "dashboard",
    title: "Step 1 — Mission Dashboard (Sample Flood Scenario)",
    body: "Review the prepared practice mission, verification progress, and sector summary. Preloaded incident records are identified as sample data."
  },
  {
    view: "upload",
    title: "Step 2 — Media Intake (Honest Metadata Inspection)",
    body: "Select an image or video from your device. ResQMap checks JPEG headers for GPS EXIF tags and previews the file locally. No detection model is connected, so any attached review boxes are sample records."
  },
  {
    view: "review",
    title: "Step 3 — Detection Review (Human-in-the-Loop Triage)",
    body: "Inspect bounding boxes for people, vehicles, buildings, and possible flood damage across aerial frames. Click Confirm (C) or Needs Review (R) to update downstream priority scores."
  },
  {
    view: "map",
    title: "Step 4 — Geographic Map & Priority Panel",
    body: "Search for a place, load nearby OpenStreetMap roads and service listings, and inspect the geographic context. Sample incident layers are off by default. The map does not show live road closures or facility status."
  },
  {
    view: "response",
    title: "Step 5 — Human-Approved Response Plan & Export",
    body: "Review suggested review-first actions and sample unit assignments—each marked as requiring human approval—then jump to Export Records to download CSV or GeoJSON reflecting your triage decisions."
  }
];

const uiState = {
  currentView: "dashboard",
  walkthroughStep: 0,
  upload: {
    pendingFile: null,
    pendingFileMeta: null,
    pendingPreviewUrl: null,
    selectedSectorId: "sector-a",
    attachDemoBoxes: true
  },
  map: {
    zoom: 1,
    panX: 0,
    panY: 0
  },
  export: {
    previewFormat: "geojson"
  }
};

const mainContent = document.getElementById("main-content");
const sidebar = document.getElementById("sidebar");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const navPendingBadge = document.getElementById("nav-pending-count");
const walkthroughModal = document.getElementById("walkthrough-modal");
const walkthroughBody = document.getElementById("walkthrough-body");
const walkthroughDots = document.getElementById("walkthrough-dots");
const toastRegion = document.getElementById("toast-region");

function showToast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  toastRegion.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

function closeMobileSidebar() {
  sidebar.classList.remove("is-open");
  mobileMenuBtn?.setAttribute("aria-expanded", "false");
}

function clearPendingUploadPreview() {
  if (uiState.upload.pendingPreviewUrl) {
    URL.revokeObjectURL(uiState.upload.pendingPreviewUrl);
  }
  uiState.upload.pendingFile = null;
  uiState.upload.pendingFileMeta = null;
  uiState.upload.pendingPreviewUrl = null;
}

const actions = {
  navigate(viewName) {
    uiState.currentView = viewName;
    closeMobileSidebar();
    render();
    mainContent.focus();
  },
  rerender() {
    render();
  },
  toast: showToast,
  openWalkthrough(stepIndex = 0) {
    uiState.walkthroughStep = stepIndex;
    renderWalkthrough();
    walkthroughModal.hidden = false;
  },
  async handleLocalFileSelect(file) {
    clearPendingUploadPreview();
    const meta = await inspectMediaFile(file);
    uiState.upload.pendingFile = file;
    uiState.upload.pendingFileMeta = meta;
    uiState.upload.pendingPreviewUrl = URL.createObjectURL(file);
    render();
  },
  async commitPendingUpload() {
    if (!uiState.upload.pendingFile || !uiState.upload.pendingFileMeta) return;
    const { pendingFile, pendingFileMeta, selectedSectorId, attachDemoBoxes } = uiState.upload;
    await missionStore.addLocalUpload({
      file: pendingFile,
      fileMeta: pendingFileMeta,
      sectorId: selectedSectorId,
      attachDemoDetections: attachDemoBoxes
    });
    clearPendingUploadPreview();
    showToast("Local media added to review queue. No detection model is connected, so no AI analysis ran.");
    if (pendingFileMeta.mediaKind === "image" && attachDemoBoxes) {
      actions.navigate("review");
    } else {
      render();
    }
  },
  clearPendingUpload() {
    clearPendingUploadPreview();
    render();
  },
  selectFrameAndReview(frameId) {
    missionStore.selectFrame(frameId);
    actions.navigate("review");
  },
  selectFrame(frameId) {
    missionStore.selectFrame(frameId);
  },
  selectDetection(detId) {
    missionStore.selectDetection(detId);
  },
  setDetectionStatus(detId, status) {
    missionStore.setDetectionStatus(detId, status);
    showToast(status === "confirmed" ? "Detection marked Confirmed." : "Detection marked Needs Review.");
  },
  setReviewFilters(filters) {
    missionStore.setReviewFilters(filters);
  },
  toggleMapLayer(layerKey) {
    missionStore.toggleMapLayer(layerKey);
  },
  selectMapItem(item) {
    missionStore.setSelectedMapItem(item);
  },
  jumpToDetection(detId) {
    missionStore.selectDetection(detId);
    actions.navigate("review");
  },
  setResponseApproval(sectorId, approvalState) {
    missionStore.setResponseApproval(sectorId, approvalState);
    showToast(
      approvalState === "approved_draft"
        ? "Plan item marked Operator Approved (Review Draft)."
        : "Plan item held for additional verification."
    );
  }
};

function renderWalkthrough() {
  const step = WALKTHROUGH_STEPS[uiState.walkthroughStep];
  walkthroughBody.innerHTML = `
    <h3>${step.title}</h3>
    <p>${step.body}</p>
    <div style="margin-top:12px;padding:10px 12px;background:var(--bg-inset);border:1px solid var(--border-subtle);border-radius:8px;font-size:12px;">
      <strong>Reminder:</strong> All coordinates without EXIF telemetry are marked <em>Approximate</em> or <em>User-Provided</em>, and all response plans require human approval.
    </div>
  `;

  walkthroughDots.innerHTML = WALKTHROUGH_STEPS.map(
    (_, i) => `<span class="walkthrough-dot ${i === uiState.walkthroughStep ? "is-active" : ""}"></span>`
  ).join("");

  document.getElementById("walkthrough-prev-btn").disabled = uiState.walkthroughStep === 0;
  const nextBtn = document.getElementById("walkthrough-next-btn");
  nextBtn.textContent = uiState.walkthroughStep === WALKTHROUGH_STEPS.length - 1 ? "Done" : "Next";
}

function render() {
  const state = missionStore.getSnapshot();

  // Update sidebar active state & pending counter
  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === uiState.currentView);
  });
  navPendingBadge.textContent = String(state.summary.needsReviewCount);

  if (uiState.currentView === "dashboard") {
    mainContent.innerHTML = renderDashboardView(state, actions);
    bindDashboardEvents(mainContent, actions);
  } else if (uiState.currentView === "upload") {
    mainContent.innerHTML = renderUploadView(state, uiState.upload);
    bindUploadEvents(mainContent, actions, uiState.upload);
  } else if (uiState.currentView === "review") {
    mainContent.innerHTML = renderReviewView(state);
    bindReviewEvents(mainContent, actions);
  } else if (uiState.currentView === "map") {
    mainContent.innerHTML = renderMapView(state, uiState.map);
    bindMapEvents(mainContent, actions, uiState.map);
  } else if (uiState.currentView === "priority") {
    mainContent.innerHTML = renderPriorityView(state);
    bindPriorityEvents(mainContent, actions);
  } else if (uiState.currentView === "response") {
    mainContent.innerHTML = renderResponseView(state);
    bindResponseEvents(mainContent, actions);
  } else if (uiState.currentView === "export") {
    mainContent.innerHTML = renderExportView(state, uiState.export);
    bindExportEvents(mainContent, state, uiState.export, actions);
  }
}

// Navigation events
document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => actions.navigate(btn.dataset.view));
});

mobileMenuBtn?.addEventListener("click", () => {
  const open = sidebar.classList.toggle("is-open");
  mobileMenuBtn.setAttribute("aria-expanded", String(open));
});

document.getElementById("reset-demo-btn")?.addEventListener("click", () => {
  clearPendingUploadPreview();
  missionStore.resetDemo();
  showToast("Practice mission and review decisions reset.");
});

// Walkthrough modal bindings
document.getElementById("walkthrough-open-btn")?.addEventListener("click", () => actions.openWalkthrough(0));
document.getElementById("walkthrough-close-btn")?.addEventListener("click", () => {
  walkthroughModal.hidden = true;
});
document.getElementById("walkthrough-prev-btn")?.addEventListener("click", () => {
  if (uiState.walkthroughStep > 0) {
    uiState.walkthroughStep -= 1;
    renderWalkthrough();
  }
});
document.getElementById("walkthrough-next-btn")?.addEventListener("click", () => {
  if (uiState.walkthroughStep < WALKTHROUGH_STEPS.length - 1) {
    uiState.walkthroughStep += 1;
    renderWalkthrough();
  } else {
    walkthroughModal.hidden = true;
  }
});
document.getElementById("walkthrough-jump-btn")?.addEventListener("click", () => {
  const step = WALKTHROUGH_STEPS[uiState.walkthroughStep];
  walkthroughModal.hidden = true;
  actions.navigate(step.view);
});

// Keyboard shortcuts for Detection Review (C = confirm, R = needs review)
document.addEventListener("keydown", (e) => {
  if (uiState.currentView !== "review") return;
  if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
  const state = missionStore.getSnapshot();
  if (!state.selectedDetectionId) return;

  if (e.key.toLowerCase() === "c") {
    actions.setDetectionStatus(state.selectedDetectionId, "confirmed");
  } else if (e.key.toLowerCase() === "r") {
    actions.setDetectionStatus(state.selectedDetectionId, "needs_review");
  }
});

missionStore.subscribe(() => render());
render();





