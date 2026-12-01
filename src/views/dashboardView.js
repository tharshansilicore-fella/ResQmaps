import { escapeHtml, formatUtcShort } from "../utils/html.js";

export function renderDashboardView(state) {
  const { mission, summary, priorities, detections, sectors } = state;
  const reviewPct =
    summary.totalDetections > 0
      ? Math.round((summary.confirmedCount / summary.totalDetections) * 100)
      : 0;

  const classCounts = {
    person: detections.filter((d) => d.className === "person").length,
    vehicle: detections.filter((d) => d.className === "vehicle").length,
    building: detections.filter((d) => d.className === "building").length,
    flood_damage: detections.filter((d) => d.className === "flood_damage").length
  };

  return `
    <section class="hero-banner">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <span class="badge badge--demo">SAMPLE MISSION • SIMULATED DATA</span>
          <span class="badge badge--neutral">${escapeHtml(mission.id)}</span>
        </div>
        <h1 style="margin:0 0 8px;font-size:28px;font-weight:800;line-height:1.18;">${escapeHtml(mission.title)}</h1>
        <p style="margin:0 0 16px;color:var(--text-secondary);font-size:14.5px;">${escapeHtml(mission.operatorNote)}</p>
        <div class="view-header__actions">
          <button class="btn btn--primary" data-nav="review">Review Detections (${summary.needsReviewCount})</button>
          <button class="btn btn--secondary" data-nav="upload">Media Intake</button>
          <button class="btn btn--ghost" id="dash-walkthrough-btn">5-Step Walkthrough</button>
        </div>
      </div>

      <div class="hero-banner__media">
        <img src="./assets/feature-drone-survey.svg" alt="Illustration of a survey drone scanning a flooded riverside neighborhood" />
      </div>
    </section>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-card__label">
          <span>Mission Status</span>
            <span class="badge badge--demo">Practice</span>
        </div>
        <div class="kpi-card__value" style="font-size:19px;">${escapeHtml(mission.status)}</div>
        <div class="kpi-card__meta">Started ${escapeHtml(formatUtcShort(mission.startedAt))}</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-card__label">
          <span>Sample Detections</span>
          <span class="badge badge--neutral">${summary.framesCount} frames</span>
        </div>
        <div class="kpi-card__value tabular">${summary.totalDetections}</div>
        <div class="kpi-card__meta">${classCounts.person} person • ${classCounts.vehicle} vehicle • ${classCounts.building} building • ${classCounts.flood_damage} damage</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-card__label">
          <span>Human Verification</span>
          <span class="badge ${summary.needsReviewCount === 0 ? "badge--confirmed" : "badge--review"}">${reviewPct}% confirmed</span>
        </div>
        <div class="kpi-card__value tabular">${summary.confirmedCount} / ${summary.totalDetections}</div>
        <div class="progress-track" style="margin-top:8px;">
          <div class="progress-fill" style="width:${reviewPct}%;background:var(--accent-emerald);"></div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-card__label">
          <span>Est. People in Imagery</span>
          <span class="badge badge--critical">Sample Count</span>
        </div>
        <div class="kpi-card__value tabular">${summary.peopleAtRisk}</div>
        <div class="kpi-card__meta">${summary.confirmedPeopleAtRisk} confirmed • ${summary.peopleAtRisk - summary.confirmedPeopleAtRisk} pending review</div>
      </div>
    </div>

    <!-- Visual Feature Guide -->
    <div style="margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
      <h2 style="margin:0;font-size:19px;font-weight:800;">How ResQMap Works</h2>
      <span style="font-size:12.5px;color:var(--text-secondary);">Simple 3-stage human-reviewed flood assessment workflow</span>
    </div>

    <section class="feature-strip">
      <article class="feature-card">
        <img class="feature-card__img" src="./assets/feature-drone-survey.svg" alt="Aerial drone imagery upload and metadata check" />
        <div class="feature-card__body">
          <h3 class="feature-card__title">1. Upload Aerial Imagery</h3>
          <p class="feature-card__desc">Select local drone images or videos. ResQMap checks for GPS EXIF tags and flags missing telemetry as Approximate or User-Provided.</p>
          <div>
            <button class="btn btn--secondary btn--sm" data-nav="upload">Open Media Intake →</button>
          </div>
        </div>
      </article>

      <article class="feature-card">
        <img class="feature-card__img" src="./assets/feature-human-review.svg" alt="Operator verifying bounding-box detections" />
        <div class="feature-card__body">
          <h3 class="feature-card__title">2. Verify Detections</h3>
          <p class="feature-card__desc">Inspect bounding boxes for people, vehicles, buildings, and flood damage. Confirm or flag each detection before it affects priorities.</p>
          <div>
            <button class="btn btn--secondary btn--sm" data-nav="review">Open Detection Review →</button>
          </div>
        </div>
      </article>

      <article class="feature-card">
        <img class="feature-card__img" src="./assets/feature-map-response.svg" alt="Flood priority map and human-approved response plan" />
        <div class="feature-card__body">
          <h3 class="feature-card__title">3. Map, Prioritize & Approve</h3>
          <p class="feature-card__desc">View the simulated flood map, inspect transparent priority score reasons, approve draft response plans, and export CSV or GeoJSON.</p>
          <div>
            <button class="btn btn--secondary btn--sm" data-nav="map">Open Geographic Map →</button>
          </div>
        </div>
      </article>
    </section>

    <div class="grid-asymmetric">
      <section class="card">
        <div class="card__header">
          <h2 class="card__title">Sector Triage Summary (Ranked by Priority Engine)</h2>
          <button class="btn btn--ghost btn--sm" data-nav="priority">Inspect Priority Reasons →</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sector</th>
                <th>Priority</th>
                <th>People (Est.)</th>
                <th>Road Access</th>
                <th>Location Basis</th>
              </tr>
            </thead>
            <tbody>
              ${priorities
                .map((p) => {
                  const tierClass =
                    p.priorityTier === "High"
                      ? "badge--critical"
                      : p.priorityTier === "Medium"
                        ? "badge--review"
                        : "badge--confirmed";
                  return `
                    <tr>
                      <td>
                        <strong>${escapeHtml(p.sectorName)}</strong>
                        <div style="font-size:11px;color:var(--text-muted);">
                          ${p.counts.confirmedDetections} confirmed • ${p.counts.pendingDetections} needs review
                        </div>
                      </td>
                      <td class="tabular">
                        <span class="badge ${tierClass}">${p.totalScore}/100 (${p.priorityTier})</span>
                      </td>
                      <td class="tabular">${p.counts.rawPeopleTotal}</td>
                      <td>${escapeHtml(p.roadStatus)}</td>
                      <td>
                        <span class="badge badge--neutral">${
                          p.locationPrecision === "user_provided" ? "User-Provided" : "Approximate"
                        }</span>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <div class="card__header">
          <h2 class="card__title">Mission Metadata & Quick Actions</h2>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:13px;color:var(--text-secondary);">
          <div>
            <strong style="color:var(--text-primary);">Imagery Source:</strong>
            <div>${escapeHtml(mission.imagerySource)}</div>
          </div>
          <div>
            <strong style="color:var(--text-primary);">Sectors Monitored:</strong>
            <div>${sectors.length} sample flood assessment sectors</div>
          </div>
          <div>
            <strong style="color:var(--text-primary);">Human-in-the-Loop Rule:</strong>
            <div>All priority scores and response assignments remain draft recommendations until reviewed and approved by an operator.</div>
          </div>
          <hr style="border:0;border-top:1px solid var(--border-subtle);width:100%;" />
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn btn--secondary" data-nav="priority">Priority Panel</button>
            <button class="btn btn--secondary" data-nav="response">Response Plan</button>
            <button class="btn btn--secondary" data-nav="upload">Test Local Upload</button>
            <button class="btn btn--secondary" data-nav="export">Export CSV / GeoJSON</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function bindDashboardEvents(container, actions) {
  container.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => actions.navigate(btn.dataset.nav));
  });
  const wtBtn = container.querySelector("#dash-walkthrough-btn");
  if (wtBtn) {
    wtBtn.addEventListener("click", () => actions.openWalkthrough());
  }
}



