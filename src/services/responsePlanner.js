/**
 * Decision-Support Response Planner (Draft Suggestions Only)
 * ----------------------------------------------------------
 * Produces review-first ordering and sample resource assignments.
 * Every recommendation is explicitly flagged as requiring human approval.
 */

const RESOURCE_CATALOG = {
  "sector-a": {
    recommendedReviewAction: "Verify rooftop person & submerged vehicle occupancy via zoom/additional drone pass",
    suggestedUnit: "Swift-Water Rescue Boat Team (Sample Unit B-2)",
    stagingFacility: "Ridge Fire & Boat Staging Post (Sample)",
    accessNote: "North Bridge submerged; approach by shallow-draft boat from east channel."
  },
  "sector-b": {
    recommendedReviewAction: "Confirm municipal bus passenger status & culvert collapse boundary",
    suggestedUnit: "High-Clearance 4x4 Rescue Crew + Drone Recon (Sample Unit R-1)",
    stagingFacility: "East School Emergency Shelter (Sample)",
    accessNote: "Enter from East Ridge Highway; avoid west culvert sinkhole."
  },
  "sector-c": {
    recommendedReviewAction: "Assess clinic perimeter water depth & alternate route for halted ambulance",
    suggestedUnit: "Medical Triage Transfer & Road Engineering Check (Sample Unit M-4)",
    stagingFacility: "South-East Bypass / Ridge Staging (Sample)",
    accessNote: "Reroute medical transport via South-East Bypass; do not cross scoured embankment."
  },
  "sector-d": {
    recommendedReviewAction: "Maintain shelter readiness & verify dry staging corridor",
    suggestedUnit: "Shelter Logistics & Relief Supply Van (Sample Unit L-1)",
    stagingFacility: "East School Emergency Shelter (Sample)",
    accessNote: "Dry ridge corridor passable; suitable for receiving evacuees."
  }
};

export function generateResponsePlan(rankedPriorities, approvalMap) {
  return rankedPriorities.map((item, idx) => {
    const template = RESOURCE_CATALOG[item.sectorId] || {
      recommendedReviewAction: "Operator review of uploaded media and approximate sector coordinates",
      suggestedUnit: "Reconnaissance Assessment Team (Sample)",
      stagingFacility: "Nearest Passable Staging Post (Sample)",
      accessNote: item.roadStatus
    };

    const approvalState = approvalMap[item.sectorId] || "pending_human_approval";

    return {
      rank: idx + 1,
      sectorId: item.sectorId,
      sectorName: item.sectorName,
      priorityScore: item.totalScore,
      priorityTier: item.priorityTier,
      pendingDetections: item.counts.pendingDetections,
      estimatedPeopleAtRisk: item.counts.rawPeopleTotal,
      recommendedReviewAction: template.recommendedReviewAction,
      suggestedUnit: template.suggestedUnit,
      stagingFacility: template.stagingFacility,
      accessNote: template.accessNote,
      locationPrecision: item.locationPrecision,
      requiresHumanApproval: true,
      approvalState // "pending_human_approval" | "approved_draft" | "held_for_verification"
    };
  });
}


