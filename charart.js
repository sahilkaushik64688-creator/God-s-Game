import { $, esc, avatarHtml, getLevelInfo, getRankTier } from "./helpers.js";

const PALETTES = [
  ["#f43f5e","#fda4af","#7f1d1d"], // Lv 1
  ["#fb7185","#fdba74","#9a3412"], // Lv 2
  ["#94a3b8","#e2e8f0","#334155"], // Lv 3
  ["#38bdf8","#e0f2fe","#1e3a8a"], // Lv 4
  ["#2dd4bf","#99f6e4","#115e59"], // Lv 5
  ["#f59e0b","#fde047","#78350f"], // Lv 6
  ["#facc15","#7dd3fc","#713f12"], // Lv 7
  ["#eab308","#fef08a","#422006"], // Lv 8
  ["#3b82f6","#bae6fd","#1e3a8a"], // Lv 9
  ["#06b6d4","#a5f3fc","#164e63"], // Lv 10
  ["#0ea5e9","#67e8f9","#0c4a6e"], // Lv 11
  ["#2563eb","#c084fc","#1e1b4b"], // Lv 12
  ["#38bdf8","#f0abfc","#3b0764"], // Lv 13
  ["#a855f7","#67e8f9","#2e1065"], // Lv 14
  ["#c084fc","#fde047","#3b0764"]  // Lv 15+
];

const STAT_COLS = { STR:"#f97316", END:"#22d3ee", CON:"#4ade80", DIS:"#60a5fa", HYD:"#c084fc" };

export function injectHeroCss() {
  if ($("ggHeroV2Css")) return;
  const s = document.createElement("style"); s.id = "ggHeroV2Css";
  s.textContent = `
    .hb-card{background:linear-gradient(135deg,#12151e 0%,#0b0e15 58%,#0d1b24 100%);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:13px 14px 12px;margin-bottom:12px;position:relative;overflow:hidden;box-shadow:0 14px 36px rgba(0,0,0,.55);}
    .hb-top{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;}
    .hb-pills{display:flex;gap:5px;align-items:center;}
    .hb-pill{background:#181c28;border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:3px 7px;font-size:10.5px;font-weight:800;color:#fff;}
    .hb-day{font-size:20px;font-weight:900;letter-spacing:.3px;color:#fff;line-height:1;}.hb-day small{font-size:12px;color:#8a96ad;font-weight:700;}
    .hb-main{display:flex;align-items:flex-end;justify-content:space-between;gap:6px;min-height:152px;}
    .hb-left{flex:1;min-width:0;padding-bottom:6px;z-index:2;}
    .hb-name-row{display:flex;align-items:center;gap:6px;margin-bottom:2px;}
    .hb-name{font-size:18px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    .hb-lv{display:flex;align-items:baseline;gap:5px;margin:2px 0 10px;}
    .hb-lv small{font-size:16px;font-weight:900;color:#9ca3af;}
    .hb-lv b{font-size:56px;font-weight:900;line-height:.88;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.6);letter-spacing:-2px;}
    .hb-ticks{display:flex;gap:2px;height:8px;margin-bottom:4px;}
    .hb-t{flex:1;border-radius:2px;background:rgba(255,255,255,.1);}
    .hb-t.on{background:linear-gradient(180deg,#fde047,#f97316);box-shadow:0 0 6px rgba(249,115,22,.65);}
    .hb-xp{font-size:10.5px;font-weight:700;color:#cbd5e1;}
    .hb-right{position:relative;width:136px;height:156px;flex-shrink:0;margin:-8px -6px -4px 0;cursor:pointer;}
    .hb-flame{animation:hbFl 2.4s ease-in-out infinite;transform-origin:50% 80%;}
    @keyframes hbFl{0%,100%{transform:scaleY(1) scaleX(1);opacity:.92;}50%{transform:scaleY(1.06) scaleX(1.03);opacity:1;}}
    .hb-crest{position:absolute;bottom:4px;left:0;right:6px;text-align:center;pointer-events:none;}
    .hb-crest span{display:inline-block;background:linear-gradient(180deg,#1a1f2e,#090c14);border:1.5px solid var(--rc,#f5b942);color:#fff;font-size:9px;font-weight:900;letter-spacing:.7px;padding:2px 8px;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,.7);}
    .hb-stats{display:flex;gap:6px;margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,.08);}
    .hb-st{flex:1;min-width:0;}.hb-st-top{display:flex;justify-content:space-between;font-size:9.5px;font-weight:800;color:#8a96ad;margin-bottom:3px;}.hb-st-top b{color:#fff;}
    .hb-st-bar{height:5px;border-radius:4px;background:rgba(255,255,255,.09);overflow:hidden;}.hb-st-bar i{display:block;height:100%;border-radius:4px;}
  `;
  document.head.appendChild(s);
}

export function buildCharSvg(lv = 1, seed = 0) {
  const L = Math.max(1, Number(lv) || 1);
  const [c1, c2, c3] = PALETTES[Math.min(PALETTES.length - 1, L - 1)];
  const sc = Math.min(1.18, 0.78 + L * 0.032);
  const sparkN = Math.min(12, 2 + L);
  let sparks = "";
  for (let i = 0; i < sparkN; i++) {
    const x = 18 + ((i * 37 + L * 17 + seed) % 124);
    const y = 18 + ((i * 53 + L * 13) % 120);
    const r = 1.4 + (i % 3) * 0.9;
    sparks += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i%2?c2:c1}" opacity="${0.55+(i%3)*0.15}"/>`;
  }
  const wings = L >= 12 ? `<path d="M56 122 L6 66 L26 130 L52 146 Z M108 122 L154 66 L138 130 L112 146 Z" fill="${c1}" opacity=".5" stroke="${c2}" stroke-width="1.5"/>` : "";
  const halo = L >= 10 ? `<ellipse cx="82" cy="40" rx="34" ry="8" fill="none" stroke="${c2}" stroke-width="3" opacity=".9"/>` : "";
  const crown = L >= 15 ? `<path d="M62 46 L58 24 L74 36 L82 18 L90 36 L106 24 L102 46 Z" fill="${c2}" stroke="#fff" stroke-width="1"/>` : "";
  const headband = L >= 2 && L < 15 ? `<path d="M56 62 Q82 54 108 62" fill="none" stroke="${c1}" stroke-width="4"/>` : "";
  const mask = L <= 2 ? `<path d="M62 84 Q82 96 102 84 L98 106 Q82 114 66 106 Z" fill="#0d111a" stroke="${c1}" stroke-width="1.8"/>` : "";
  const armor = L >= 5 ? `<path d="M26 150 L48 118 L66 128 L52 162 Z M138 150 L116 118 L98 128 L112 162 Z" fill="${c3}" stroke="${c1}" stroke-width="2"/>` : "";
  const core = L >= 7 ? `<polygon points="82,130 92,144 82,158 72,144" fill="${c2}" stroke="${c1}" stroke-width="1.5"/>` : "";
  const bolts = L >= 8 ? `<path d="M22 44 L36 74 L26 78 L42 108 M140 42 L126 72 L136 76 L120 106" fill="none" stroke="${c2}" stroke-width="2" opacity=".8"/>` : "";
  const eyeGlow = L >= 4 ? `fill="${c2}"` : `fill="${c1}"`;
  const eyeTrail = L >= 8 ? `<path d="M63 78 L48 75 M101 78 L116 75" stroke="${c2}" stroke-width="2.2" stroke-linecap="round"/>` : "";
  const uid = `gg_${L}_${seed % 999}`;
  return `<svg viewBox="0 0 164 180" style="width:100%;height:100%;display:block;overflow:visible;">
    <defs><radialGradient id="${uid}_a" cx="50%" cy="62%" r="55%"><stop offset="0%" stop-color="${c2}" stop-opacity=".85"/><stop offset="55%" stop-color="${c1}" stop-opacity=".45"/><stop offset="100%" stop-color="${c3}" stop-opacity="0"/></radialGradient></defs>
    <g class="hb-flame" style="transform:scale(${sc})">
      <path d="M24 148 Q12 100 32 72 Q26 42 52 46 Q46 18 76 26 Q88 6 106 28 Q132 18 124 50 Q148 56 138 92 Q152 122 132 152 Z" fill="url(#${uid}_a)"/>
      <path d="M36 142 Q26 106 42 82 Q44 58 64 56 Q72 28 92 42 Q112 34 114 66 Q132 76 122 108 Q132 132 118 148 Z" fill="${c1}" opacity=".32"/>
    </g>
    ${wings}${bolts}${halo}
    <path d="M26 176 L38 130 Q82 108 126 130 L138 176 Z" fill="#131926" stroke="${c1}" stroke-width="2.4"/>
    <path d="M62 122 L82 146 L102 122" fill="none" stroke="${c2}" stroke-width="2.4"/>
    ${armor}${core}
    <rect x="72" y="102" width="20" height="24" rx="6" fill="#d8a27c"/>
    <path d="M56 76 Q56 46 82 46 Q108 46 108 76 Q108 106 82 112 Q56 106 56 76 Z" fill="#e6b18a"/>
    <path d="M50 74 Q48 40 76 34 Q90 22 106 38 Q120 44 114 76 L106 60 Q94 52 82 58 Q68 50 56 64 Z" fill="#101520" stroke="${c1}" stroke-width="1.4"/>
    <path d="M54 58 L42 50 L56 48 L48 34 L66 42 L74 26 L86 38 L102 28 L104 44 L120 38 L112 56" fill="#101520" stroke="${c1}" stroke-width="1.2"/>
    ${crown}${headband}
    <ellipse cx="72" cy="78" rx="5.5" ry="3" ${eyeGlow}/>
    <ellipse cx="92" cy="78" rx="5.5" ry="3" ${eyeGlow}/>
    ${eyeTrail}${mask}
    ${!mask ? `<path d="M75 95 Q82 99 89 95" fill="none" stroke="#8b5a3c" stroke-width="2" stroke-linecap="round"/>` : ""}
    ${sparks}
  </svg>`;
}

export function buildHeroCardHtml(u, srk, subRank, rs, arcText, showTopBar = true) {
  injectHeroCss();
  const { level, cur, need, pct } = getLevelInfo(u?.xp || 0);
  const tier = getRankTier(level), rc = tier.cls === "tier-god" ? "#c084fc" : tier.cls === "tier-diamond" ? "#38bdf8" : tier.cls === "tier-gold" ? "#f5b942" : tier.cls === "tier-silver" ? "#cbd5e1" : "#cd7f32";
  const filled = Math.round((pct / 100) * 18);
  const ticks = Array.from({ length: 18 }, (_, i) => `<span class="hb-t ${i < filled ? "on" : ""}"></span>`).join("");
  const seed = String(u?.uid || "x").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const [dayPart, maxPart] = String(arcText || "DAY 1 / 90").split("/");
  const statHtml = Object.entries(rs).map(([k, v]) => `<div class="hb-st"><div class="hb-st-top"><span>${k}</span><b>${v}</b></div><div class="hb-st-bar"><i style="width:${Math.min(100, v * 2)}%;background:${STAT_COLS[k]||"#38bdf8"};"></i></div></div>`).join("");
  const top = showTopBar ? `<div class="hb-top"><div class="hb-day">${esc((dayPart||"").trim())}<small>/${esc((maxPart||"90").trim())}</small></div><div class="hb-pills"><span class="hb-pill">🔥 ${srk}d</span><span class="hb-pill">🏆 ${u?.prsHit||0}</span><span class="hb-pill">✦ ${u?.xp||0}</span></div></div>` : "";
  const miniDp = u?.dp ? avatarHtml(u, 22) : "";
  return `${top}<div class="hb-main"><div class="hb-left"><div class="hb-name-row">${miniDp}<div class="hb-name">${esc(u?.name||"Warrior")}</div></div><div class="hb-lv"><small>LV</small><b>${level}</b></div><div class="hb-ticks">${ticks}</div><div class="hb-xp">${need - cur} XP to Lv.${level + 1}</div></div><div class="hb-right" onclick="app.openEvoPreview('${esc(u?.uid||"")}')">${buildCharSvg(level, seed)}<div class="hb-crest" style="--rc:${rc};"><span>${esc(subRank)}</span></div></div></div><div class="hb-stats">${statHtml}</div>`;
}

export function openEvoPreview(st, uid) {
  const u = (st.allUsers || []).find(x => x.uid === uid) || st.myProfile; if (!u) return;
  const lv = getLevelInfo(u.xp || 0).level;
  const seed = String(u.uid || "x").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  let m = $("ggEvoModal");
  if (!m) { m = document.createElement("div"); m.id = "ggEvoModal"; m.className = "modal-bg hidden"; m.onclick = (e) => { if (e.target === m) m.classList.add("hidden"); }; m.innerHTML = `<div class="modal-card" id="ggEvoBody" style="text-align:center;"></div>`; document.body.appendChild(m); }
  const isMe = u.uid === st.currentUser?.uid;
  $("ggEvoBody").innerHTML = `<div class="card-title"><span>⚡ Character Evolution</span><button class="btn btn-ghost btn-sm" onclick="document.getElementById('ggEvoModal').classList.add('hidden')">✕</button></div><div class="muted" style="margin-bottom:10px;">Your warrior upgrades on every single level!</div><div style="display:flex;gap:10px;align-items:center;margin-bottom:12px;"><div class="card" style="flex:1;padding:10px;margin:0;"><div style="font-size:11px;font-weight:800;color:#38bdf8;margin-bottom:4px;">NOW • LV ${lv}</div><div style="height:130px;">${buildCharSvg(lv, seed)}</div></div><div style="font-size:20px;color:#67e8f9;font-weight:900;">▶</div><div class="card" style="flex:1;padding:10px;margin:0;border-color:#facc15;"><div style="font-size:11px;font-weight:800;color:#fde047;margin-bottom:4px;">NEXT • LV ${lv + 1}</div><div style="height:130px;">${buildCharSvg(lv + 1, seed)}</div></div></div>${isMe?`<button class="btn btn-primary" onclick="document.getElementById('ggEvoModal').classList.add('hidden');app.pickDp()">🎨 Change Profile DP / Avatar</button>`:`<button class="btn btn-ghost" onclick="document.getElementById('ggEvoModal').classList.add('hidden')">Close</button>`}`;
  m.classList.remove("hidden");
}
export const CHARART_READY = true;
