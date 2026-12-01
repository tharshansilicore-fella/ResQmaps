import {
  SAMPLE_MISSION,
  SAMPLE_SECTORS,
  SAMPLE_FRAMES,
  SAMPLE_DETECTIONS,
  SAMPLE_FLOOD_ZONES,
  SAMPLE_ROADS,
  SAMPLE_FACILITIES
} from "../data/sampleMission.js";
import { computeSectorPriorities } from "./priorityEngine.js";
import { generateResponsePlan } from "./responsePlanner.js";
import { activeDetectionProvider } from "./detectionService.js";

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function createInitialState() {
  return {
    mission: clone(SAMPLE_MISSION),
    sectors: clone(SAMPLE_SECTORS),
    frames: clone(SAMPLE_FRAMES),
    detections: clone(SAMPLE_DETECTIONS),
    floodZones: clone(SAMPLE_FLOOD_ZONES),
    roads: clone(SAMPLE_ROADS),
    facilities: clone(SAMPLE_FACILITIES),
    selectedFrameId: SAMPLE_FRAMES[0].id,
    selectedDetectionId: SAMPLE_DETECTIONS[0].id,
    reviewFilterClass: "all",
    reviewFilterStatus: "all",
    selectedMapItem: null,
    mapLayers: {
      floodZones: false,
      roads: false,
      facilities: false,
      detections: false,
      uncertaintyRings: false,
      osmFacilities: true,
      osmRoads: true,
      osmBuildings: true
    },
    responseApprovals: {},
    uploadedMediaHistory: []
  };
}

class MissionStore {
  constructor() {
    this.state = createInitialState();
    this.listeners = new Set();
    this.objectUrls = [];
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this.getSnapshot());
    }
  }

  getSnapshot() {
    const priorities = computeSectorPriorities(this.state.sectors, this.state.detections);
    const responsePlan = generateResponsePlan(priorities, this.state.responseApprovals);

    const totalDetections = this.state.detections.length;
    const confirmedCount = this.state.detections.filter((d) => d.reviewStatus === "confirmed").length;
    const needsReviewCount = this.state.detections.filter((d) => d.reviewStatus === "needs_review").length;
    const peopleAtRisk = this.state.detections.reduce((sum, d) => sum + (d.estimatedPeople || 0), 0);
    const confirmedPeopleAtRisk = this.state.detections
      .filter((d) => d.reviewStatus === "confirmed")
      .reduce((sum, d) => sum + (d.estimatedPeople || 0), 0);

    return {
      ...this.state,
      priorities,
      responsePlan,
      summary: {
        totalDetections,
        confirmedCount,
        needsReviewCount,
        peopleAtRisk,
        confirmedPeopleAtRisk,
        framesCount: this.state.frames.length,
        sectorsCount: this.state.sectors.length
      }
    };
  }

  setDetectionStatus(detectionId, reviewStatus) {
    const target = this.state.detections.find((d) => d.id === detectionId);
    if (!target) return;
    target.reviewStatus = reviewStatus;
    this.notify();
  }

  selectFrame(frameId) {
    this.state.selectedFrameId = frameId;
    const firstInFrame = this.state.detections.find((d) => d.frameId === frameId);
    if (firstInFrame) {
      this.state.selectedDetectionId = firstInFrame.id;
    }
    this.notify();
  }

  selectDetection(detectionId) {
    const det = this.state.detections.find((d) => d.id === detectionId);
    if (!det) return;
    this.state.selectedDetectionId = detectionId;
    this.state.selectedFrameId = det.frameId;
    this.notify();
  }

  setReviewFilters({ className, status }) {
    if (className !== undefined) this.state.reviewFilterClass = className;
    if (status !== undefined) this.state.reviewFilterStatus = status;
    this.notify();
  }

  toggleMapLayer(layerKey) {
    if (layerKey in this.state.mapLayers) {
      this.state.mapLayers[layerKey] = !this.state.mapLayers[layerKey];
      this.notify();
    }
  }

  setSelectedMapItem(item) {
    this.state.selectedMapItem = item;
    this.notify();
  }

  setResponseApproval(sectorId, approvalState) {
    this.state.responseApprovals[sectorId] = approvalState;
    this.notify();
  }

  async addLocalUpload({ file, fileMeta, sectorId, attachDemoDetections }) {
    const sector = this.state.sectors.find((s) => s.id === sectorId) || this.state.sectors[0];
    const objectUrl = URL.createObjectURL(file);
    this.objectUrls.push(objectUrl);

    const frameId = `upload-${Date.now()}`;
    const newFrame = {
      id: frameId,
      title: `Local Upload — ${fileMeta.fileName}`,
      sectorId: sector.id,
      platform: fileMeta.mediaKind === "video" ? "User-Selected Local Video" : "User-Selected Local Image",
      timestamp: fileMeta.lastModifiedIso,
      gpsStatus: fileMeta.gpsLabel,
      imageUrl: objectUrl,
      mediaKind: fileMeta.mediaKind,
      isUserUploaded: true
    };

    this.state.uploadedMediaHistory.unshift({
      frameId,
      fileMeta,
      sectorName: sector.name,
      previewUrl: objectUrl,
      demoAttached: attachDemoDetections
    });

    // Only images support bounding-box frame stage directly; video is previewed in Upload view
    if (fileMeta.mediaKind === "image") {
      this.state.frames.unshift(newFrame);
      this.state.selectedFrameId = frameId;
    }

    if (attachDemoDetections) {
      const demoResult = await activeDetectionProvider.previewDemoDetectionsForUpload({
        fileMeta,
        frameId: fileMeta.mediaKind === "image" ? frameId : this.state.selectedFrameId,
        sectorId: sector.id,
        sectorCoords: sector.mapCoords,
        sectorLatLon: sector.approxLatLon
      });
      this.state.detections.unshift(...demoResult.detections);
      this.state.selectedDetectionId = demoResult.detections[0].id;
    }

    this.notify();
    return newFrame;
  }

  resetDemo() {
    for (const url of this.objectUrls) {
      URL.revokeObjectURL(url);
    }
    this.objectUrls = [];
    this.state = createInitialState();
    this.notify();
  }
}

export const missionStore = new MissionStore();


