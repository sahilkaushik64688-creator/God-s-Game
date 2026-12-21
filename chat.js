import { $, esc, db, doc, setDoc, updateDoc, onSnapshot, arrayUnion, avatarHtml, getTodayKey, showToast } from "./helpers.js";
import { getPlayerTitleData } from "./titles.js";

let messages = [], unsub = null, collapsed = false, appSt = null;

function auraOf(u) {
  const td = getPlayerTitleData(u), today = getTodayKey();
  const trained = u?.lastWorkoutDate === today || (u?.workoutDays && u.workoutDays[today] > 0);
  const cold = !trained && (u?.streak || 0) === 0;
  return `${td.auraClass || ""} ${trained ? "aura-blazing" : cold ? "aura-cold" : ""}`.trim();
}

function domOf(td) {
  if (td.rank === "KINGx") return "dom-kingx";
  if (td.rank === "Legendary") return "dom-legendary";
  if (td.rank === "Mythic") return "dom-mythic";
  return "";
}

function ensureChatCard() {
  let card = $("ggChatCard");
  if (card) return card;
  const feedList = $("feedList");
  if (!feedList || !feedList.parentNode) return null;
  card = document.createElement("div");
  card.id = "ggChatCard";
  card.className = "card";
  card.style.padding = "12px";
  card.innerHTML = `
    <div class="card-title" style="margin-bottom:${collapsed ? "0" : "8px"};">
      <span>💬 Squad Live Chat <span class="muted" id="ggChatCount"></span></span>
      <button class="btn btn-ghost btn-sm" id="ggChatToggle" onclick="app.toggleChatBox()">${collapsed ? "Open ▾" : "Hide ▴"}</button>
    </div>
    <div id="ggChatBody">
      <div id="ggChatMsgs" style="max-height:220px;overflow-y:auto;padding-right:2px;margin-bottom:8px;"></div>
      <div class="row" style="gap:6px;">
        <input id="ggChatInput" type="text" placeholder="Message your squad..." maxlength="240" style="margin:0;padding:9px 11px;font-size:13px;" onkeydown="if(event.key==='Enter')app.sendChatMsg()" />
        <button class="btn btn-primary btn-sm" onclick="app.sendChatMsg()">Send</button>
      </div>
    </div>`;
  feedList.parentNode.insertBefore(card, feedList);
  return card;
}

export function renderChat() {
  if (!appSt || !ensureChatCard()) return;
  const box = $("ggChatMsgs"), cnt = $("ggChatCount");
  if (cnt) cnt.textContent = messages.length ? `(${messages.length})` : "";
  if (!box) return;
  if (!messages.length) {
    box.innerHTML = `<div class="muted" style="text-align:center;padding:12px 0;">No messages yet — say hi to the squad! 👋</div>`;
    return;
  }
  const byId = Object.fromEntries((appSt.allUsers || []).map(u => [u.uid, u]));
  const myUid = appSt.currentUser?.uid;
  box.innerHTML = messages.slice(-60).map(m => {
    const u = byId[m.uid] || { name: m.name || "Warrior", xp: 0 };
    const td = getPlayerTitleData(u);
    const badge = td.rank === "KINGx" ? "👑 " : td.rank === "Legendary" ? "⭐ " : "";
    const tStr = m.at ? new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    const del = m.uid === myUid ? `<span style="color:var(--fire);cursor:pointer;margin-left:6px;font-size:11px;" onclick="app.delChatMsg(${m.at})">✕</span>` : "";
    return `<div class="comment-item ${domOf(td)}" style="display:flex;gap:8px;align-items:flex-start;margin-bottom:6px;padding:7px 9px;">
      <div style="cursor:pointer;" onclick="app.openPlayer('${esc(m.uid)}')">${avatarHtml(u, 26)}</div>
      <div style="flex:1;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <b class="clickable ${auraOf(u)}" style="font-size:12px;" onclick="app.openPlayer('${esc(m.uid)}')">${badge}${esc(u.name || m.name)}</b>
          <span class="muted" style="font-size:10px;flex-shrink:0;">${tStr}${del}</span>
        </div>
        <div style="font-size:13px;color:#edf2ff;word-break:break-word;margin-top:2px;">${esc(m.text)}</div>
      </div>
    </div>`;
  }).join("");
  box.scrollTop = box.scrollHeight;
}

export function toggleChatBox() {
  collapsed = !collapsed;
  const body = $("ggChatBody"), btn = $("ggChatToggle");
  if (body) body.classList.toggle("hidden", collapsed);
  if (btn) btn.textContent = collapsed ? "Open ▾" : "Hide ▴";
  if (!collapsed) renderChat();
}

export async function sendChatMsg() {
  if (!appSt?.currentUser || !appSt?.myProfile) return;
  const inp = $("ggChatInput");
  const text = (inp?.value || "").trim();
  if (!text) return;
  inp.value = "";
  const msg = { uid: appSt.currentUser.uid, name: appSt.myProfile.name, text, at: Date.now() };
  const ref = doc(db, "workouts", "squad_chat");
  try {
    if (messages.length === 0) {
      await setDoc(ref, { isChatDoc: true, messages: [msg] }, { merge: true });
    } else if (messages.length >= 80) {
      await setDoc(ref, { isChatDoc: true, messages: [...messages.slice(-79), msg] });
    } else {
      await updateDoc(ref, { messages: arrayUnion(msg) });
    }
  } catch {
    await setDoc(ref, { isChatDoc: true, messages: [...messages.slice(-79), msg] }, { merge: true });
  }
}

export async function delChatMsg(atTs) {
  if (!appSt?.currentUser) return;
  const next = messages.filter(m => !(m.at === atTs && m.uid === appSt.currentUser.uid));
  if (next.length === messages.length) return;
  await setDoc(doc(db, "workouts", "squad_chat"), { isChatDoc: true, messages: next });
  showToast("🗑️ Message deleted");
}

function startChatSub() {
  if (unsub) return;
  ensureChatCard();
  unsub = onSnapshot(doc(db, "workouts", "squad_chat"), (snap) => {
    messages = snap.exists() ? (snap.data().messages || []) : [];
    renderChat();
  }, () => {});
  renderChat();
}

function stopChatSub() {
  if (unsub) { unsub(); unsub = null; }
  messages = [];
}

export function initChat(st) {
  appSt = st;
  const main = $("mainApp");
  const sync = () => {
    if (main && !main.classList.contains("hidden") && st.currentUser) startChatSub();
    else stopChatSub();
  };
  if (main) new MutationObserver(sync).observe(main, { attributes: true, attributeFilter: ["class"] });
  sync();
  setInterval(() => { if (appSt?.currentUser && !$("ggChatCard")) { ensureChatCard(); renderChat(); } }, 1500);
}
export const CHAT_READY = true;
