import { $, esc, showToast, formatTime } from "./helpers.js";

const SEEN_KEY = "gg_notif_seen_v1";
let appSt = null, lastSig = "", items = [], seen = new Set(), seeded = false;

function loadSeen() {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    if (raw) { seen = new Set(JSON.parse(raw)); seeded = true; }
  } catch {}
}
function saveSeen() {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-200))); } catch {}
}

function buildItems() {
  if (!appSt?.currentUser) return [];
  const myUid = appSt.currentUser.uid;
  const byId = Object.fromEntries((appSt.allUsers || []).map(u => [u.uid, u]));
  const list = [];
  (appSt.feedPosts || []).filter(p => p.type !== "story" && p.type !== "photo").forEach(p => {
    const ts = p.createdAt?.seconds ? p.createdAt.seconds * 1000 : Date.now();
    const nm = byId[p.uid]?.name || p.userName || "Friend";
    const wLbl = p.planName || (p.type === "cardio" ? (p.activity || "Cardio") : `${(p.type || "gym").toUpperCase()} workout`);
    if (p.uid !== myUid) {
      list.push({ id: `w_${p.id}`, postId: p.id, ico: "💪", text: `${nm} finished ${wLbl} (+${p.xpEarned || 0} XP)`, ts, openCmt: false });
    } else {
      (p.cheers || []).forEach(cid => {
        if (cid === myUid) return;
        const cn = byId[cid]?.name || "A friend";
        list.push({ id: `c_${p.id}_${cid}`, postId: p.id, ico: "🔥", text: `${cn} cheered your ${wLbl}!`, ts, openCmt: false });
      });
    }
    const iCommented = (p.comments || []).some(cm => cm.uid === myUid);
    if (p.uid === myUid || iCommented) {
      (p.comments || []).forEach(cm => {
        if (cm.uid === myUid) return;
        const cn = byId[cm.uid]?.name || cm.name || "A friend";
        list.push({ id: `m_${p.id}_${cm.at}`, postId: p.id, ico: "💬", text: `${cn} commented: "${cm.text}"`, ts: cm.at || ts, openCmt: true });
      });
    }
  });
  return list.sort((a, b) => b.ts - a.ts).slice(0, 30);
}

function sendPhoneNotif(item) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    new Notification("God's Game", { body: `${item.ico} ${item.text}`, icon: "icon-192%20(1).png" });
  } catch {}
}

function ensureBell() {
  const host = document.querySelector(".hud-stats");
  if (!host || $("ggNotifBtn")) return;
  const btn = document.createElement("button");
  btn.id = "ggNotifBtn"; btn.className = "notif-btn"; btn.title = "Notifications";
  btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg><span id="ggNotifCnt" class="notif-badge hidden">0</span>`;
  btn.onclick = () => openNotifs();
  host.appendChild(btn);
}

function syncNotifs() {
  if (!appSt?.currentUser) return;
  ensureBell();
  const next = buildItems();
  const sig = next.map(x => x.id).join("|");
  if (!seeded && next.length) {
    next.forEach(x => seen.add(x.id));
    seeded = true; saveSeen();
  } else if (seeded && sig !== lastSig) {
    const fresh = next.filter(x => !seen.has(x.id));
    if (lastSig && fresh.length) {
      showToast(`${fresh[0].ico} ${fresh[0].text}`);
      if (fresh.length === 1) sendPhoneNotif(fresh[0]);
      else sendPhoneNotif({ ico: "🔔", text: `${fresh.length} new squad activities!` });
    }
  }
  lastSig = sig; items = next;
  const unread = items.filter(x => !seen.has(x.id)).length;
  const b = $("ggNotifCnt");
  if (b) { b.textContent = unread > 9 ? "9+" : String(unread); b.classList.toggle("hidden", unread === 0); }
}

export function openNotifs() {
  let m = $("ggNotifModal");
  if (!m) {
    m = document.createElement("div"); m.id = "ggNotifModal"; m.className = "modal-bg hidden";
    m.onclick = (e) => { if (e.target === m) m.classList.add("hidden"); };
    m.innerHTML = `<div class="modal-card" id="ggNotifBody"></div>`;
    document.body.appendChild(m);
  }
  syncNotifs();
  const perm = "Notification" in window ? Notification.permission : "unsupported";
  const permBtn = perm === "default"
    ? `<button class="btn btn-cyan btn-sm" style="width:100%;margin-bottom:10px;" onclick="app.askNotifPerm()">🔔 Turn On Phone Notification Popups</button>`
    : perm === "granted"
    ? `<div class="muted" style="text-align:center;color:#4ade80;margin-bottom:8px;">✅ Phone alerts enabled while app is open</div>`
    : "";
  const rows = items.length ? items.map(it => {
    const un = !seen.has(it.id);
    const ts = new Date(it.ts).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    return `<div class="pr-chip" style="gap:9px;align-items:flex-start;cursor:pointer;${un?"border-color:#38bdf8;background:rgba(56,189,248,0.12);":""}" onclick="app.openNotifPost('${esc(it.id)}','${esc(it.postId)}',${it.openCmt})">
      <span style="font-size:16px;">${it.ico}</span>
      <div style="flex:1;min-width:0;text-align:left;"><div style="font-size:12.5px;font-weight:${un?800:600};color:#f5f7fb;">${esc(it.text)}</div><div class="muted" style="font-size:10px;">${ts}</div></div>
      ${un?`<span style="width:8px;height:8px;border-radius:50%;background:#38bdf8;margin-top:5px;flex-shrink:0;"></span>`:""}
    </div>`;
  }).join("") : `<div class="muted" style="text-align:center;padding:16px 0;">No notifications yet!</div>`;

  $("ggNotifBody").innerHTML = `<div class="card-title"><span>🔔 Activity Alerts</span><div style="display:flex;gap:6px;"><button class="btn btn-ghost btn-sm" onclick="app.markAllNotifsRead()">Read all</button><button class="btn btn-ghost btn-sm" onclick="app.closeNotifs()">✕</button></div></div>${permBtn}${rows}`;
  m.classList.remove("hidden");
}

export function closeNotifs() { $("ggNotifModal")?.classList.add("hidden"); }
export function markAllNotifsRead() { items.forEach(x => seen.add(x.id)); saveSeen(); syncNotifs(); closeNotifs(); showToast("✅ All alerts marked read"); }
export function openNotifPost(nid, pid, openCmt) {
  seen.add(nid); saveSeen(); syncNotifs(); closeNotifs();
  window.app?.switchTab?.("Feed");
  if (openCmt && appSt?.openComments && !appSt.openComments.has(pid)) window.app?.toggleComments?.(pid);
}
export async function askNotifPerm() {
  if (!("Notification" in window)) return showToast("Alerts not supported on this browser");
  const r = await Notification.requestPermission();
  showToast(r === "granted" ? "🔔 Phone alerts ON!" : "Alerts blocked in browser settings");
  openNotifs();
}

export function initNotifs(st) {
  appSt = st; loadSeen();
  setInterval(syncNotifs, 2000);
  setTimeout(syncNotifs, 800);
}
export const NOTIFS_READY = true;
