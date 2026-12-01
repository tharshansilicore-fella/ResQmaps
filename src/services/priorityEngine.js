/**
 * Transparent Priority Scoring Engine
 * -----------------------------------
 * Ranks sectors using three interpretable factors:
 *   1. People at risk (45% weight)
 *   2. Visible damage severity (35% weight)
 *   3. Access difficulty (20% weight)
 * Every score includes an explicit list of reasons.
 */

export const PRIORITY_WEIGHTS = {
  peopleAtRisk: 0.45,
  visibleDamage: 0.35,
  accessDifficulty: 0.2
};

export function computeSectorPriorities(sectors, detections) {
  const results = sectors.map((sector) => {
    const sectorDets = detections.filter((d) => d.sectorId === sector.id);
    const confirmedDets = sectorDets.filter((d) => d.reviewStatus === "confirmed");
    const pendingDets = sectorDets.filter((d) => d.reviewStatus === "needs_review");

    // Estimated people at risk: confirmed count 100%, unreviewed count 65% (pending verification)
    const confirmedPeople = confirmedDets.reduce((sum, d) => sum + (d.estimatedPeople || 0), 0);
    const pendingPeople = pendingDets.reduce((sum, d) => sum + (d.estimatedPeople || 0), 0);
    const rawPeopleTotal = confirmedPeople + pendingPeople;

    // Normalize people risk score (0-100); 8+ weighted people reaches 100
    const weightedPeople = confirmedPeople + pendingPeople * 0.65;
    const peopleRiskScore = Math.min(100, Math.round((weightedPeople / 7.5) * 100));

    // Visible damage score (0-100) from damageSeverity (0-5)
    const maxSeverity = sectorDets.reduce((max, d) => Math.max(max, d.damageSeverity || 0), 0);
    const avgSeverity =
      sectorDets.length > 0
        ? sectorDets.reduce((s, d) => s + (d.damageSeverity || 0), 0) / sectorDets.length
        : 0;
    const confirmedDamageCount = confirmedDets.filter((d) => (d.damageSeverity || 0) >= 3).length;
    const visibleDamageScore = Math.min(
      100,
      Math.round(maxSeverity * 12 + avgSeverity * 8 + confirmedDamageCount * 6)
    );

    // Access difficulty score (0-100) from sector base difficulty + road/culvert damage detections
    const infraDamageBoost = sectorDets.filter((d) => d.className === "flood_damage").length * 5;
    const accessDifficultyScore = Math.min(100, Math.round(sector.baseAccessDifficulty + infraDamageBoost));

    const totalScore = Math.round(
      peopleRiskScore * PRIORITY_WEIGHTS.peopleAtRisk +
        visibleDamageScore * PRIORITY_WEIGHTS.visibleDamage +
        accessDifficultyScore * PRIORITY_WEIGHTS.accessDifficulty
    );

    const priorityTier = totalScore >= 72 ? "High" : totalScore >= 45 ? "Medium" : "Low";

    const reasons = [
      `People at risk (${peopleRiskScore}/100, weight 45%): ${confirmedPeople} confirmed + ${pendingPeople} awaiting human review across ${sectorDets.length} sample detections.`,
      `Visible damage (${visibleDamageScore}/100, weight 35%): Peak severity ${maxSeverity}/5 (${confirmedDamageCount} confirmed moderate-to-severe damage records).`,
      `Access difficulty (${accessDifficultyScore}/100, weight 20%): ${sector.roadStatus} — ${sector.accessSummary}`,
      pendingDets.length > 0
        ? `Verification gap: ${pendingDets.length} detection(s) still marked "Needs Review" — confirm or clear in Detection Review to refine score.`
        : "All detections in this sector have been reviewed by an operator."
    ];

    return {
      sectorId: sector.id,
      sectorName: sector.name,
      roadStatus: sector.roadStatus,
      floodDepthEstimate: sector.floodDepthEstimate,
      locationPrecision: sector.locationPrecision,
      precisionReason: sector.precisionReason,
      totalScore,
      priorityTier,
      factors: {
        peopleRiskScore,
        visibleDamageScore,
        accessDifficultyScore
      },
      counts: {
        totalDetections: sectorDets.length,
        confirmedDetections: confirmedDets.length,
        pendingDetections: pendingDets.length,
        confirmedPeople,
        pendingPeople,
        rawPeopleTotal
      },
      reasons
    };
  });

  return results.sort((a, b) => b.totalScore - a.totalScore);
}


