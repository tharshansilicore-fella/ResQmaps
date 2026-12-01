/**
 * Generates crisp, deterministic SVG aerial flood scenes as data URIs
 * so prototype bounding boxes align accurately with visible objects offline.
 */

function encodeSvg(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_FRAME_SVGS = {
  "frame-01": encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 625">
      <defs>
        <linearGradient id="water1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#173b4f"/>
          <stop offset="55%" stop-color="#1f4e66"/>
          <stop offset="100%" stop-color="#133142"/>
        </linearGradient>
      </defs>
      <rect width="1000" height="625" fill="url(#water1)"/>
      <!-- Muddy river bank & silt -->
      <path d="M0,0 L420,0 C380,180 310,280 260,420 L0,470 Z" fill="#3a4538"/>
      <path d="M400,0 L720,0 C690,150 740,260 660,360 L430,290 Z" fill="#463e32" opacity="0.85"/>
      <!-- Flooded road -->
      <path d="M0,380 Q460,330 1000,410 L1000,485 Q460,410 0,460 Z" fill="#2b3744" opacity="0.72"/>
      <path d="M20,418 L980,445" stroke="#64748b" stroke-width="4" stroke-dasharray="22 18" opacity="0.5"/>
      <!-- Water ripples -->
      <path d="M510,500 Q600,488 700,502 T920,498" fill="none" stroke="#538fa8" stroke-width="2" opacity="0.45"/>
      <path d="M120,545 Q260,530 410,548" fill="none" stroke="#538fa8" stroke-width="2" opacity="0.4"/>
      <!-- Building 1 (Riverside house with stranded person on roof) -->
      <g transform="translate(155,125)">
        <rect x="0" y="0" width="195" height="125" rx="4" fill="#6b4436" stroke="#3b221a" stroke-width="4"/>
        <polygon points="0,0 195,0 165,62 30,62" fill="#825341"/>
        <line x1="30" y1="62" x2="165" y2="62" stroke="#47281e" stroke-width="4"/>
        <!-- Stranded person waving on roof -->
        <circle cx="84" cy="68" r="11" fill="#fb923c" stroke="#fff7ed" stroke-width="2"/>
        <rect x="74" y="80" width="20" height="22" rx="4" fill="#ef4444"/>
      </g>
      <!-- Building 2 / Roof breach & debris surge (44%, 20%, 20%, 18%) -->
      <g transform="translate(450,132)">
        <rect x="0" y="0" width="180" height="100" rx="4" fill="#4b5563" stroke="#1f2937" stroke-width="3"/>
        <polygon points="20,10 110,18 90,82 12,72" fill="#1e293b"/>
        <path d="M32,26 L98,64 M95,24 L42,74" stroke="#94a3b8" stroke-width="4"/>
        <circle cx="145" cy="54" r="16" fill="#574331"/>
        <circle cx="122" cy="76" r="11" fill="#6b523b"/>
      </g>
      <!-- Submerged pickup truck (56%, 52%, 13%, 10%) -->
      <g transform="translate(570,335)">
        <rect x="0" y="0" width="110" height="44" rx="8" fill="#d97706" stroke="#78350f" stroke-width="3"/>
        <rect x="64" y="6" width="28" height="32" rx="3" fill="#bae6fd" opacity="0.85"/>
        <ellipse cx="55" cy="22" rx="68" ry="28" fill="none" stroke="#67e8f9" stroke-width="2" opacity="0.45"/>
      </g>
      <text x="18" y="606" fill="#94a3b8" font-family="monospace" font-size="14">SIMULATED UAV NADIR FRAME • SECTOR A • NO LIVE TELEMETRY</text>
    </svg>
  `),
  "frame-02": encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 625">
      <rect width="1000" height="625" fill="#183f52"/>
      <!-- Paved intersection under muddy floodwater -->
      <rect x="0" y="255" width="1000" height="145" fill="#313e4c" opacity="0.8"/>
      <rect x="370" y="0" width="150" height="625" fill="#2d3947" opacity="0.82"/>
      <!-- Raised dry median island -->
      <rect x="465" y="245" width="110" height="82" rx="12" fill="#5b6254" stroke="#7c8573" stroke-width="3"/>
      <!-- 2 stranded pedestrians on median (48%, 41%, 8%, 11%) -->
      <circle cx="505" cy="276" r="10" fill="#f97316" stroke="#ffffff" stroke-width="2"/>
      <circle cx="534" cy="292" r="10" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
      <!-- Stranded municipal bus (28%, 56%, 19%, 13%) -->
      <g transform="translate(290,360)">
        <rect x="0" y="0" width="172" height="62" rx="10" fill="#eab308" stroke="#713f12" stroke-width="3"/>
        <rect x="14" y="10" width="128" height="42" rx="4" fill="#1e293b" opacity="0.8"/>
        <rect x="148" y="12" width="14" height="38" rx="2" fill="#bae6fd"/>
      </g>
      <!-- Market warehouse (62%, 18%, 24%, 26%) -->
      <g transform="translate(632,120)">
        <rect x="0" y="0" width="218" height="146" rx="4" fill="#475569" stroke="#1e293b" stroke-width="4"/>
        <line x1="0" y1="36" x2="218" y2="36" stroke="#64748b" stroke-width="3"/>
        <line x1="0" y1="73" x2="218" y2="73" stroke="#64748b" stroke-width="3"/>
        <line x1="0" y1="110" x2="218" y2="110" stroke="#64748b" stroke-width="3"/>
      </g>
      <!-- Washed-out culvert (14%, 46%, 14%, 22%) -->
      <g transform="translate(152,296)">
        <ellipse cx="58" cy="60" rx="54" ry="48" fill="#0f232e" stroke="#78350f" stroke-width="6" stroke-dasharray="14 8"/>
        <path d="M24,42 L92,78 M86,32 L30,90" stroke="#92400e" stroke-width="5"/>
      </g>
      <text x="18" y="606" fill="#94a3b8" font-family="monospace" font-size="14">SIMULATED UAV FRAME • SECTOR B • NO GPS EXIF METADATA</text>
    </svg>
  `),
  "frame-03": encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 625">
      <rect width="1000" height="625" fill="#1e3a32"/>
      <!-- Flood channel cutting across approach road -->
      <path d="M350,0 C410,180 510,270 590,625 L770,625 C690,260 580,150 530,0 Z" fill="#16425b"/>
      <!-- Approach Road -->
      <path d="M0,370 L1000,340 L1000,425 L0,455 Z" fill="#334155"/>
      <!-- Scour / bridge washout over road (45%, 42%, 18%, 18%) -->
      <ellipse cx="540" cy="375" rx="82" ry="52" fill="#15374a" stroke="#b45309" stroke-width="5" stroke-dasharray="10 6"/>
      <!-- Clinic Annex Building (18%, 22%, 26%, 26%) -->
      <g transform="translate(192,145)">
        <rect x="0" y="0" width="236" height="145" rx="6" fill="#cbd5e1" stroke="#475569" stroke-width="4"/>
        <rect x="96" y="42" width="44" height="60" fill="#dc2626"/>
        <rect x="88" y="62" width="60" height="20" fill="#dc2626"/>
        <rect x="104" y="48" width="28" height="48" fill="#ffffff"/>
        <rect x="94" y="64" width="48" height="16" fill="#ffffff"/>
      </g>
      <!-- Blocked Ambulance (64%, 58%, 12%, 10%) -->
      <g transform="translate(652,372)">
        <rect x="0" y="0" width="98" height="46" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="3"/>
        <rect x="12" y="16" width="52" height="14" fill="#ef4444"/>
        <circle cx="84" cy="14" r="5" fill="#38bdf8"/>
      </g>
      <text x="18" y="606" fill="#94a3b8" font-family="monospace" font-size="14">SIMULATED SATELLITE CROP • SECTOR C • APPROXIMATE GEOREF</text>
    </svg>
  `),
  "frame-04": encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 625">
      <rect width="1000" height="625" fill="#2e4033"/>
      <!-- Dry courtyard -->
      <rect x="160" y="85" width="660" height="430" rx="14" fill="#4b5563" stroke="#64748b" stroke-width="3"/>
      <!-- Flood edge at bottom left -->
      <path d="M0,450 Q140,480 220,625 L0,625 Z" fill="#184359"/>
      <!-- School Shelter Building (20%, 16%, 30%, 24%) -->
      <g transform="translate(215,108)">
        <rect x="0" y="0" width="275" height="132" rx="5" fill="#64748b" stroke="#1e293b" stroke-width="4"/>
        <rect x="18" y="18" width="239" height="96" fill="#94a3b8" opacity="0.28"/>
      </g>
      <!-- Evacuee group in dry courtyard (36%, 44%, 12%, 13%) -->
      <g transform="translate(375,285)">
        <circle cx="16" cy="20" r="9" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
        <circle cx="42" cy="14" r="9" fill="#facc15" stroke="#fff" stroke-width="2"/>
        <circle cx="68" cy="24" r="9" fill="#34d399" stroke="#fff" stroke-width="2"/>
        <circle cx="32" cy="48" r="9" fill="#fb923c" stroke="#fff" stroke-width="2"/>
        <circle cx="58" cy="52" r="9" fill="#f87171" stroke="#fff" stroke-width="2"/>
      </g>
      <!-- Supply van (66%, 62%, 13%, 11%) -->
      <g transform="translate(672,395)">
        <rect x="0" y="0" width="110" height="50" rx="8" fill="#e2e8f0" stroke="#334155" stroke-width="3"/>
        <rect x="78" y="8" width="22" height="34" rx="3" fill="#38bdf8"/>
      </g>
      <text x="18" y="606" fill="#94a3b8" font-family="monospace" font-size="14">SIMULATED UAV FRAME • SECTOR D • STAGING / SHELTER YARD</text>
    </svg>
  `)
};


