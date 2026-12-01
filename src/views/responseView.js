import { escapeHtml } from "../utils/html.js";

export function renderResponseView(state) {
  const { responsePlan } = state;

  const approvedCount = responsePlan.filter((r) => r.approvalState === "approved_draft").length;

  return `
    <div class="view-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="badge badge--review">REQUIRES HUMAN APPROVAL</span>
          <span class="badge badge--demo">SAMPLE RESOURCE ASSIGNMENTS</span>
        </div>
        <h1>Response Plan (Human-Reviewed Draft)</h1>
        <p>Recommended review order and sample unit assignments derived from current priority scores. No dispatch command is sent automatically.</p>
      </div>
      <div class="view-header__actions">
        <span class="badge ${approvedCount > 0 ? "badge--confirmed" : "badge--review"}">
          ${approvedCount} / ${responsePlan.length} drafts operator-approved
        </span>
      </div>
    </div>

    <div class="feature-banner-inline">
      <img src="./assets/feature-map-response.svg" alt="Flood response priority and route planning illustration" />
      <div style="font-size:13px;color:var(--text-secondary);">
        <strong style="color:var(--text-primary);display:block;margin-bottom:2px;">Human Approval Gate Active</strong>
        All responder priorities and sample resource assignments below are <strong>decision-support suggestions requiring explicit human approval</strong>. This prototype does not contact real emergency services or verify live unit availability.
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:14px;">
      ${responsePlan
        .map((plan) => {
          const isApproved = plan.approvalState === "approved_draft";
          const isHeld = plan.approvalState === "held_for_verification";
          const statusBadge = isApproved
            ? `<span class="badge badge--confirmed">Operator Approved (Review Draft)</span>`
            : isHeld
              ? `<span class="badge badge--critical">Held for Verification</span>`
              : `<span class="badge badge--review">Requires Human Approval</span>`;

          return `
            <article class="card">
              <div class="card__header">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                    <span class="badge badge--neutral">Review Order #${plan.rank}</span>
                    <span class="badge ${plan.priorityTier === "High" ? "badge--critical" : plan.priorityTier === "Medium" ? "badge--review" : "badge--confirmed"}">
                      Priority ${plan.priorityScore}/100 (${escapeHtml(plan.priorityTier)})
                    </span>
                    ${statusBadge}
                  </div>
                  <h2 class="card__title" style="font-size:16px;">${escapeHtml(plan.sectorName)}</h2>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button
                    class="btn btn--sm btn--confirm ${isApproved ? "is-selected" : ""}"
                    data-plan-approval="approved_draft"
                    data-sector-id="${escapeHtml(plan.sectorId)}"
                  >
                    Approve Draft
                  </button>
                  <button
                    class="btn btn--sm btn--review ${isHeld ? "is-selected" : ""}"
                    data-plan-approval="held_for_verification"
                    data-sector-id="${escapeHtml(plan.sectorId)}"
                  >
                    Hold for Verification
                  </button>
                </div>
              </div>

              <div class="grid-2" style="gap:12px;">
                <div style="background:var(--bg-inset);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:12px;">
                  <div style="font-size:11px;text-transform:uppercase;color:var(--text-muted);font-weight:700;margin-bottom:4px;">
                    1. Review First Action (Requires Human Approval)
                  </div>
                  <div style="font-size:13px;">${escapeHtml(plan.recommendedReviewAction)}</div>
                  <div style="font-size:12px;color:var(--text-secondary);margin-top:6px;">
                    Pending detections: <strong>${plan.pendingDetections}</strong> • Est. people in imagery: <strong>${plan.estimatedPeopleAtRisk}</strong>
                  </div>
                </div>

                <div style="background:var(--bg-inset);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:12px;">
                  <div style="font-size:11px;text-transform:uppercase;color:var(--text-muted);font-weight:700;margin-bottom:4px;">
                    2. Sample Resource Assignment (Requires Human Approval)
                  </div>
                  <div style="font-size:13px;"><strong>${escapeHtml(plan.suggestedUnit)}</strong></div>
                  <div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">
                    Staging: ${escapeHtml(plan.stagingFacility)}
                  </div>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">
                    Access note: ${escapeHtml(plan.accessNote)} (${plan.locationPrecision === "user_provided" ? "User-Provided location" : "Approximate location"})
                  </div>
                </div>
              </div>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

export function bindResponseEvents(container, actions) {
  container.querySelectorAll("[data-plan-approval]").forEach((btn) => {
    btn.addEventListener("click", () => {
      actions.setResponseApproval(btn.dataset.sectorId, btn.dataset.planApproval);
    });
  });
}



