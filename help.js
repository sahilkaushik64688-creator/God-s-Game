const TOUR_KEY = "gg_tour_seen_v1";

const SLIDES = [
  {
    ico: "⚔️", title: "Welcome to God's Game! (1/4)",
    body: `<p style="color:#dbe2f0;font-size:14px;line-height:1.5;">This is our private squad fitness game. Every workout gives you <b>XP</b>, builds your <b>Streak 🔥</b>, and levels you up!</p>
      <div class="card" style="background:#192136;padding:10px;text-align:left;font-size:13px;">
        <b>Start in 3 Easy Taps:</b><br>
        1. Open <b>📋 Plans</b> → pick a workout<br>
        2. Tap <b>⚡ Start</b> → enter your reps & kg<br>
        3. Tap <b>Complete & Claim XP ⚡</b>!
      </div>`
  },
  {
    ico: "📱", title: "What Each Tab Does (2/4)",
    body: `<div style="text-align:left;font-size:13px;line-height:1.7;">
      <b>🔥 Feed:</b> See friends' workouts & 24h Stories<br>
      <b>💪 Train:</b> Log Gym, Home, or Cardio workouts<br>
      <b>💧 Fuel:</b> Track Water (+25 XP) & Calories<br>
      <b>🏆 Ranks:</b> Leaderboard + who trained today<br>
      <b>📋 Plans:</b> Workout plans, Quiz & 800+ Guides<br>
      <b>👤 Me:</b> Your calendar, graphs, PRs & <b>⚙️ Settings</b>
    </div>`
  },
  {
    ico: "📅", title: "Calendar Colors (3/4)",
    body: `<div style="text-align:left;font-size:13px;line-height:1.8;">
      <b>🟢 Green:</b> You worked out that day!<br>
      <b>🟡 Yellow:</b> Rest Day — tap <b>Today</b> on your <b>Me</b> calendar before 12:00 AM night!<br>
      <b>🔴 Red:</b> Missed Day — <b>locked after 12:00 AM</b> (cannot change later!).<br>
      <div class="muted" style="margin-top:6px;">On <b>🏆 Ranks</b>: 🟢 Trained today • 🟡 Rest • ⏳ Not yet</div>
    </div>`
  },
  {
    ico: "🔑", title: "Button Guide (4/4)",
    body: `<div style="text-align:left;font-size:13px;line-height:1.75;">
      <b>⚡ Start:</b> Opens that plan inside Train<br>
      <b>📥 Copy:</b> Saves a friend's plan to your Personal Plans<br>
      <b>🌍 Global:</b> Shares your Personal Plan with everyone<br>
      <b>✏️ / 🗑️:</b> Edit or Delete your own plan / workout<br>
      <b>🧠 Quiz / 🏆 Top Plans:</b> Builds a full week chart<br>
      <b>📚 Guides / ▶:</b> Photo demo + YouTube video<br>
      <b>🏆 PR:</b> Beat your best weight for +35 Bonus XP!
    </div>`
  }
];

function ensureModal() {
  let m = document.getElementById("ggHelpModal");
  if (!m) {
    m = document.createElement("div");
    m.id = "ggHelpModal";
    m.className = "modal-bg hidden";
    m.onclick = (e) => { if (e.target === m) closeHelp(); };
    m.innerHTML = `<div class="modal-card" id="ggHelpBody"></div>`;
    document.body.appendChild(m);
  }
  return m;
}

export function closeHelp() {
  document.getElementById("ggHelpModal")?.classList.add("hidden");
}

export function startTour(step = 0) {
  const m = ensureModal(), s = SLIDES[step] || SLIDES[0];
  const isLast = step >= SLIDES.length - 1;
  document.getElementById("ggHelpBody").innerHTML = `
    <div style="text-align:center;">
      <div style="font-size:44px;margin-bottom:4px;">${s.ico}</div>
      <h3 style="margin:4px 0 10px;color:#38bdf8;">${s.title}</h3>
      ${s.body}
      <div class="row" style="margin-top:14px;">
        ${step > 0 ? `<button class="btn btn-ghost btn-sm" onclick="app.tourStep(${step - 1})">◀ Back</button>` : `<button class="btn btn-ghost btn-sm" onclick="app.finishTour()">Skip</button>`}
        <button class="btn btn-primary" onclick="${isLast ? "app.finishTour()" : `app.tourStep(${step + 1})`}">${isLast ? "Got It! Let's Go! 💪" : "Next ▶"}</button>
      </div>
    </div>`;
  m.classList.remove("hidden");
}

export function finishTour() {
  try { localStorage.setItem(TOUR_KEY, "1"); } catch {}
  closeHelp();
}

export function openHelp() {
  const m = ensureModal();
  document.getElementById("ggHelpBody").innerHTML = `
    <div class="card-title"><span>❓ How to Use God's Game</span><button class="btn btn-ghost btn-sm" onclick="app.closeHelp()">✕</button></div>
    <div class="card" style="background:#192136;padding:10px;font-size:12px;line-height:1.6;">
      <b>📱 Bottom Tabs</b><br>
      🔥 <b>Feed</b> — Squad workouts & 24h Stories<br>
      💪 <b>Train</b> — Log Gym, Home, or Cardio<br>
      💧 <b>Fuel</b> — Water (+25 XP) & Calories<br>
      🏆 <b>Ranks</b> — Weekly rankings (tap name to view friend!)<br>
      📋 <b>Plans</b> — Global/Personal plans, Quiz & Top Plans<br>
      👤 <b>Me</b> — Calendar, graphs, PRs & <b>⚙️ Settings</b>
    </div>
    <div class="card" style="background:#192136;padding:10px;font-size:12px;line-height:1.6;">
      <b>📅 Calendar & Symbols</b><br>
      🟢 Workout Done • 🟡 Rest Day • 🔴 Missed (locked 12 AM)<br>
      ⚡ <b>Start</b> plan • 📥 <b>Copy</b> to Personal • 🌍 Share <b>Global</b><br>
      ▶ <b>Video & form guide</b> • 🏆 <b>PR</b> = New max weight (+35 XP)
    </div>
    <div class="card" style="background:#192136;padding:10px;font-size:12px;line-height:1.6;">
      <b>🛠️ Quick Fixes</b><br>
      • <b>Wrong weight?</b> Tap <b>🗑️</b> on your post in Feed or Me.<br>
      • <b>Change name / DP / Logout?</b> Tap <b>👤 Me → ⚙️</b>.<br>
      • <b>Edit a friend's plan?</b> Tap <b>📥 Copy</b> first, then edit your copy!<br>
      • <b>Past Rest Day?</b> Cannot change after 12:00 AM midnight.
    </div>
    <button class="btn btn-primary" onclick="app.startTour()">▶ Replay Welcome Tour</button>`;
  m.classList.remove("hidden");
}

export function initHelp() {
  if (!document.getElementById("ggHelpFab")) {
    const fab = document.createElement("button");
    fab.id = "ggHelpFab";
    fab.textContent = "?";
    fab.title = "How to use app";
    fab.style.cssText = "position:fixed;right:12px;bottom:76px;z-index:25;width:36px;height:36px;border-radius:50%;border:1px solid #38bdf8;background:rgba(18,23,38,0.92);color:#38bdf8;font-weight:900;font-size:17px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.5);display:none;";
    fab.onclick = () => openHelp();
    document.body.appendChild(fab);
  }
  const setCard = document.querySelector("#settingsModal .modal-card");
  if (setCard && !document.getElementById("ggHelpSetBtn")) {
    const b = document.createElement("button");
    b.id = "ggHelpSetBtn";
    b.className = "btn btn-ghost";
    b.style.marginBottom = "8px";
    b.textContent = "❓ How to Use App (Help)";
    b.onclick = () => { window.app?.closeSettings?.(); openHelp(); };
    const logoutBtn = setCard.querySelector(".btn-danger");
    if (logoutBtn) setCard.insertBefore(b, logoutBtn); else setCard.appendChild(b);
  }
  const main = document.getElementById("mainApp");
  const fab = document.getElementById("ggHelpFab");
  const sync = () => {
    const visible = main && !main.classList.contains("hidden");
    if (fab) fab.style.display = visible ? "block" : "none";
    if (visible) {
      let seen = false;
      try { seen = !!localStorage.getItem(TOUR_KEY); } catch {}
      if (!seen) startTour(0);
    }
  };
  if (main) {
    new MutationObserver(sync).observe(main, { attributes: true, attributeFilter: ["class"] });
    sync();
  }
}
export const HELP_READY = true;
