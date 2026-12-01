import { escapeHtml } from "../utils/html.js";

export function renderPriorityView(state) {
  const { priorities } = state;

  return `
    <div class="view-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="badge badge--demo">TRANSPARENT SCORING MODEL</span>
          <span class="badge badge--neutral">Weights: 45% People • 35% Damage • 20% Access</span>
        </div>
        <h1>Priority Panel (Explainable Sector Ranking)</h1>
        <p>Locations are ranked using visible flood damage, estimated people at risk, and access difficulty. Every score updates dynamically as detections are confirmed in Detection Review.</p>
      </div>
      <div class="view-header__actions">
        <button class="btn btn--secondary" data-nav="review">Edit Detections in Review</button>
        <button class="btn btn--primary" data-nav="response">View Draft Response Plan →</button>
      </div>
    </div>

    ${priorities
      .map((item, index) => {
        const pillClass =
          item.priorityTier === "High"
            ? "score-pill--high"
            : item.priorityTier === "Medium"
              ? "score-pill--med"
              : "score-pill--low";

        return `
          <article class="priority-card">
            <div class="priority-card__header">
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                  <span class="badge badge--neutral">Rank #${index + 1}</span>
                  <span class="badge ${item.locationPrecision === "user_provided" ? "badge--review" : "badge--neutral"}">
                    ${item.locationPrecision === "user_provided" ? "User-Provided Location" : "Approximate Location"}
                  </span>
                  <span class="badge ${item.counts.pendingDetections > 0 ? "badge--review" : "badge--confirmed"}">
                    ${item.counts.confirmedDetections}/${item.counts.totalDetections} detections confirmed
                  </span>
                </div>
                <h2 style="margin:0;font-size:17px;">${escapeHtml(item.sectorName)}</h2>
                <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">
                  ${escapeHtml(item.precisionReason)} • Est. flood depth: ${escapeHtml(item.floodDepthEstimate)}
                </div>
              </div>
              <div class="score-pill ${pillClass} tabular">
                ${item.totalScore} / 100 (${escapeHtml(item.priorityTier)})
              </div>
            </div>

            <div class="factor-grid">
              <div class="factor-box">
                <div class="factor-box__top">
                  <span>People at Risk (45%)</span>
                  <strong class="tabular">${item.factors.peopleRiskScore}/100</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${item.factors.peopleRiskScore}%;background:var(--accent-red);"></div>
                </div>
              </div>

              <div class="factor-box">
                <div class="factor-box__top">
                  <span>Visible Damage (35%)</span>
                  <strong class="tabular">${item.factors.visibleDamageScore}/100</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${item.factors.visibleDamageScore}%;background:var(--accent-purple);"></div>
                </div>
              </div>

              <div class="factor-box">
                <div class="factor-box__top">
                  <span>Access Difficulty (20%)</span>
                  <strong class="tabular">${item.factors.accessDifficultyScore}/100</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${item.factors.accessDifficultyScore}%;background:var(--accent-amber);"></div>
                </div>
              </div>
            </div>

            <div>
              <div style="font-size:12px;font-weight:700;color:var(--text-primary);margin-bottom:6px;">
                Reasons for Priority Score:
              </div>
              <ul class="reason-list">
                ${item.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
              </ul>
            </div>
          </article>
        `;
      })
      .join("")}
  `;
}

export function bindPriorityEvents(container, actions) {
  container.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => actions.navigate(btn.dataset.nav));
  });
}



