/* Grok Casino overhaul (v2.4.26): theme, Casino Floor, fast games, sounds, ticker, daily spin, poker extras. */
try {
(function () {
  "use strict";
  if (window.CasinoPlus) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const xp = (n) => Math.floor(n || 0).toLocaleString("en-US") + " XP";
  const bal = () => Math.max(0, Math.floor(Casino.get() || 0));
  const hash = () => (location.hash || "#lobby").replace(/^#/, "") || "lobby";

  /* ---------------- theme ---------------- */
  const css = `
body{background:#070a12!important;color:#e8eef6!important;font-family:"Inter","Segoe UI",system-ui,-apple-system,sans-serif!important}
#app{background:radial-gradient(1200px 600px at 50% -10%,#12203a 0%,#070a12 60%)!important}
.screen{color:#e8eef6}
header.top,header.casino-bar{background:rgba(8,12,22,.92)!important;border-bottom:1px solid rgba(79,195,247,.35)!important;color:#e8eef6!important;backdrop-filter:blur(6px)}
header.top .word,.word{color:#4FC3F7!important;letter-spacing:.18em}
a.back{color:#b3e5fc!important;border-bottom-color:rgba(79,195,247,.4)!important}
.btn{border-radius:6px!important}
.btn.primary{background:#4FC3F7!important;color:#061018!important;border-color:#4FC3F7!important;font-weight:800}
.card{border-radius:7px!important;box-shadow:0 3px 8px rgba(0,0,0,.45)!important}
.felt,.table{border-color:#d4af37!important}
.felt{background:radial-gradient(ellipse at center,#0f6b4a 0%,#0a4a34 70%,#06301f 100%)!important;box-shadow:inset 0 0 0 6px rgba(212,175,55,.35),0 10px 30px rgba(0,0,0,.5)!important}
.chip{border-radius:50%!important;border:2px dashed rgba(255,255,255,.7)!important;background:#0d1b2e!important;color:#e8eef6!important;box-shadow:0 2px 0 #000,0 0 0 2px #4FC3F7 inset!important}
.chip.on{background:#4FC3F7!important;color:#061018!important}
.panel,.log{border-color:rgba(79,195,247,.3)!important}
.log{background:rgba(8,12,22,.7)!important;color:#c9d6e5!important}
/* floor */
.cf{max-width:1100px;margin:0 auto;padding:18px 18px 40px}
.cf-top{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px}
.cf-title{font-size:30px;font-weight:900;letter-spacing:.2em;color:#4FC3F7;margin:0}
.cf-title small{display:block;font-size:11px;letter-spacing:.3em;color:#d4af37;font-weight:700}
.cf-xp{display:flex;flex-direction:column;align-items:flex-end;padding:8px 16px;border:1.5px solid #4FC3F7;border-radius:10px;background:rgba(10,16,30,.85);box-shadow:0 0 18px rgba(79,195,247,.25)}
.cf-xp span{font-size:11px;letter-spacing:.16em;color:#9fb3c8;font-weight:700}
.cf-xp b{font-size:28px;color:#fff;line-height:1.1}
.cf-tick{overflow:hidden;white-space:nowrap;border:1px solid rgba(212,175,55,.45);border-radius:8px;background:rgba(8,12,22,.8);margin-bottom:16px;height:30px;display:flex;align-items:center}
.cf-tick .in{display:inline-block;padding-left:100%;animation:cfScroll 28s linear infinite;color:#f2d27a;font-weight:700;font-size:13px}
.cf-tick .in span{margin-right:40px}
@keyframes cfScroll{to{transform:translateX(-100%)}}
.cf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.cf-card{position:relative;display:flex;flex-direction:column;gap:6px;min-height:128px;padding:16px;border-radius:12px;text-decoration:none;color:#e8eef6;background:linear-gradient(160deg,#101a2e,#0a1020);border:1px solid rgba(79,195,247,.35);transition:transform .15s,box-shadow .15s,border-color .15s}
.cf-card:hover{transform:translateY(-3px);border-color:#4FC3F7;box-shadow:0 8px 24px rgba(79,195,247,.25)}
.cf-card .ic{font-size:28px;line-height:1}
.cf-card h2{margin:0;font-size:19px;letter-spacing:.04em}
.cf-card p{margin:0;font-size:12.5px;color:#9fb3c8;line-height:1.35}
.cf-card .tag{position:absolute;top:10px;right:10px;font-size:10px;font-weight:800;letter-spacing:.1em;padding:2px 7px;border-radius:999px;background:rgba(79,195,247,.15);color:#4FC3F7;border:1px solid rgba(79,195,247,.5)}
.cf-card .live{color:#6ee7a8;font-weight:800;font-size:12px}
.cf-row{display:grid;grid-template-columns:1.1fr 1fr;gap:14px;margin-top:16px}
@media (max-width:760px){.cf-row{grid-template-columns:1fr}}
.cf-box{border:1px solid rgba(79,195,247,.3);border-radius:12px;background:rgba(10,16,30,.8);padding:14px}
.cf-box h3{margin:0 0 8px;font-size:14px;letter-spacing:.14em;color:#4FC3F7}
.cf-wheel{display:flex;align-items:center;gap:14px}
.cf-wheel canvas{width:120px;height:120px}
.cf-btn{background:#4FC3F7;color:#061018;border:0;border-radius:8px;padding:9px 16px;font-weight:900;cursor:pointer}
.cf-btn[disabled]{opacity:.45;cursor:default}
.cf-btn.alt{background:transparent;color:#4FC3F7;border:1.5px solid #4FC3F7}
.cf-lb{list-style:none;margin:0;padding:0;font-size:13px}
.cf-lb li{display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.cf-lb li b{color:#f2d27a}
.cf-mute{background:transparent;border:1px solid rgba(79,195,247,.6);color:#4FC3F7;border-radius:6px;padding:3px 9px;font-size:12px;font-weight:800;cursor:pointer}
/* fast games */
.fg{max-width:900px;margin:0 auto;padding:14px}
.fg-wrap{display:grid;grid-template-columns:260px 1fr;gap:14px}
@media (max-width:760px){.fg-wrap{grid-template-columns:1fr}}
.fg-side{border:1px solid rgba(79,195,247,.3);border-radius:12px;background:rgba(10,16,30,.85);padding:14px;display:flex;flex-direction:column;gap:10px}
.fg-side label{font-size:11px;letter-spacing:.14em;color:#9fb3c8;font-weight:800}
.fg-side input,.fg-side select{background:#070a12;color:#fff;border:1px solid rgba(79,195,247,.5);border-radius:6px;padding:7px 9px;font-size:16px;width:100%}
.fg-quick{display:flex;flex-wrap:wrap;gap:6px}
.fg-quick button,.qb button{background:#0d1b2e;color:#e8eef6;border:1px solid rgba(79,195,247,.5);border-radius:6px;padding:5px 9px;font-weight:800;font-size:12px;cursor:pointer}
.fg-stage{position:relative;border:1px solid rgba(212,175,55,.4);border-radius:12px;background:radial-gradient(ellipse at center,#0d2a3a,#070f1c);min-height:340px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.fg-stage canvas{display:block;max-width:100%}
.fg-msg{position:absolute;left:50%;top:14px;transform:translateX(-50%);font-weight:900;font-size:18px;color:#fff;text-shadow:0 2px 6px #000;pointer-events:none}
.mn-grid{display:grid;grid-template-columns:repeat(5,64px);gap:8px}
.mn-cell{width:64px;height:64px;border-radius:10px;border:1px solid rgba(79,195,247,.4);background:#0d1b2e;font-size:28px;cursor:pointer;display:flex;align-items:center;justify-content:center}
.mn-cell.gem{background:#0f4a36;border-color:#34d399}
.mn-cell.mine{background:#4a0f1a;border-color:#f87171}
.mn-cell[disabled]{cursor:default}
.qb{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0}
/* poker extras */
.seat.allin{outline:2px solid #d4af37;box-shadow:0 0 12px rgba(212,175,55,.6)}
.pk-pot{font-size:26px!important;padding:2px 14px;border-radius:999px;background:rgba(0,0,0,.35);border:1px solid rgba(212,175,55,.6);display:inline-block}
.card.fresh{animation:cfDeal .28s ease-out}
@keyframes cfDeal{from{transform:translateY(-26px) rotateY(80deg);opacity:0}to{transform:none;opacity:1}}
.pk-tbar{position:relative;height:6px;width:min(320px,70vw);margin:4px auto 0;background:rgba(255,255,255,.12);border-radius:3px;overflow:hidden}
.pk-tbar i{display:block;height:100%;background:#4FC3F7;transition:width .25s linear}
.pk-tbar.low i{background:#f87171}
.pk-hs{ text-align:center;font-weight:800;color:#f2d27a;font-size:13px;letter-spacing:.06em;margin-top:2px}
.pk-topup{margin-left:6px}

/* v2.4.27 contrast and polish */
#xp-spend{display:none!important}
body,.screen{color:#f1f5f9}
header.top,header.casino-bar,header.top .stats,.stats,.stats span,.stats strong,.stats a,header.top a.back{color:#e2e8f0!important}
.stats a{color:#b3e5fc!important}
.log,.result-panel,.panel,.sb-msg,.sb-bets,.sb-card,.modal,.overlay .box{background:#0f172a!important;color:#f1f5f9!important;border:1px solid rgba(79,195,247,.28)!important;border-radius:10px!important}
.log div,.result-title,.result-pot,.result-potline,.result-who,.result-hand,.status,.fine,.lead,.best{color:#e2e8f0!important}
.result-cards .mini-label{color:#94a3b8!important}
.fine.muted,.muted{color:#94a3b8!important}
#rebuy-ov .panel{background:#0f172a!important;color:#f1f5f9!important;border:1px solid rgba(79,195,247,.4)!important}
#rebuy-ov .panel *{color:#f1f5f9}
.btn{background:#111827!important;color:#f1f5f9!important;border:1px solid rgba(79,195,247,.55)!important}
.btn.primary,.cf-btn:not(.alt){background:#4FC3F7!important;color:#06131f!important;border-color:#4FC3F7!important}
.btn.danger{color:#fca5a5!important;border-color:#f87171!important}
.btn:disabled{opacity:.45!important}
.chip{background:#0d1b2e!important;color:#f1f5f9!important}
.chip.on{background:#4FC3F7!important;color:#06131f!important}
input,select,textarea{background:#0b1220!important;color:#f1f5f9!important;border-color:rgba(79,195,247,.5)!important}
.felt,.table{border:1.5px solid rgba(255,213,79,.45)!important;box-shadow:0 0 0 6px rgba(6,10,18,.9),0 0 0 7px rgba(79,195,247,.25),0 12px 34px rgba(0,0,0,.55)!important}
.table-wrap{padding:10px 0}
.btn-row,.dock{gap:10px}
.dock{border-top-color:rgba(79,195,247,.2)!important}
.fg-stage{border-color:rgba(255,213,79,.35)!important}
.room{background:#0f172a!important;color:#f1f5f9!important}
`;
  const st = document.createElement("style"); st.id = "casino-plus-css"; st.textContent = css; document.head.appendChild(st);

  /* ---------------- sound ---------------- */
  let actx = null, muted = false;
  try { muted = localStorage.getItem("gg-casino-mute") === "1"; } catch (e) {}
  function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === "suspended") actx.resume(); return actx; }
  function tone(f, d, type, v, slide) {
    if (muted) return; const a = ac(); if (!a) return;
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(v || .06, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, v) {
    if (muted) return; const a = ac(); if (!a) return;
    const n = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = v || .08; s.connect(g); g.connect(a.destination); s.start();
  }
  const Sfx = {
    flip() { noise(.08, .07); tone(900, .05, "triangle", .03); },
    chip() { tone(1800, .06, "square", .025); setTimeout(() => tone(2400, .05, "square", .02), 40); },
    click() { tone(1200, .03, "square", .025); },
    tick(m) { tone(400 + Math.min(1200, (m || 1) * 120), .04, "sine", .03); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .18, "triangle", .06), i * 80)); },
    bust() { tone(220, .4, "sawtooth", .05, 70); }
  };
  document.addEventListener("pointerdown", () => ac(), { once: true });

  /* ---------------- firebase ---------------- */
  let db = null, uid = null, myName = "Player";
  async function fb() {
    if (db) return db;
    try {
      const GA = window.GrokAuth; if (!GA || !GA.whenReady) return null;
      await GA.whenReady();
      if (!GA.currentUid || !GA.currentUid() || !window.firebase || !firebase.database) return null;
      db = firebase.database(); uid = GA.currentUid(); myName = String((GA.currentUser && GA.currentUser()) || "Player").slice(0, 24);
    } catch (e) {}
    return db;
  }
  const dayNum = () => (window.GrokAuth && GrokAuth.etDay ? GrokAuth.etDay() : Math.floor(Date.now() / 86400000));

  /* ---------------- wins feed (ticker + biggest winners) ---------------- */
  let wins = [], lastWinWrite = 0;
  function watchWins() {
    fb().then((d) => {
      if (!d) return;
      d.ref("casino/wins").limitToLast(30).on("value", (s) => {
        wins = []; s.forEach((c) => { const v = c.val(); if (v && v.w > 0) wins.push(v); });
        paintTicker(); paintWinners();
      });
    });
  }
  function recordWin(game, w) {
    w = Math.floor(w || 0); if (w < 100) return;
    const now = Date.now(); if (now - lastWinWrite < 4000) return; lastWinWrite = now;
    fb().then((d) => { if (d) d.ref("casino/wins").push({ n: myName, g: String(game).slice(0, 16), w: Math.min(w, 1e9), at: firebase.database.ServerValue.TIMESTAMP }).catch(() => {}); });
  }
  window.addEventListener("gg-xp-change", (e) => {
    const d = e.detail && e.detail.delta;
    if (d >= 100 && /^#?(lobby|crash|plinko|mines|blackjack|roulette|slots|holdem|sports)?$/.test(location.hash)) recordWin(hash() === "lobby" ? "casino" : hash(), d);
  });
  function paintTicker() {
    const el = $("#cf-tick .in"); if (!el) return;
    const list = wins.slice().sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 15);
    el.innerHTML = list.length ? list.map((v) => "<span>★ " + esc(v.n) + " won " + xp(v.w) + " on " + esc(v.g) + "</span>").join("") : "<span>Big wins of 100 XP or more show up here.</span>";
  }
  function paintWinners() {
    const el = $("#cf-winners"); if (!el) return;
    const best = {};
    wins.forEach((v) => { if (!best[v.n] || best[v.n].w < v.w) best[v.n] = v; });
    const rows = Object.values(best).sort((a, b) => b.w - a.w).slice(0, 5);
    el.innerHTML = rows.length ? rows.map((v, i) => "<li><span>" + (i + 1) + ". " + esc(v.n) + " · " + esc(v.g) + "</span><b>" + xp(v.w) + "</b></li>").join("") : "<li><span>No big wins yet.</span></li>";
  }

  /* ---------------- poker tables live count ---------------- */
  let tableCount = null;
  function watchTables() {
    fb().then((d) => {
      if (!d) return;
      d.ref("casino/poker").on("value", (s) => {
        let open = 0, players = 0;
        s.forEach((c) => { const v = c.val() || {}; if (v.status === "lobby" || v.status === "playing") { open++; players += Object.keys(v.members || {}).length; } });
        tableCount = { open, players }; paintTables();
      }, () => {});
    });
  }
  function paintTables() {
    const el = $("#cf-tables"); if (!el || !tableCount) return;
    el.textContent = tableCount.open ? tableCount.open + " table" + (tableCount.open === 1 ? "" : "s") + " · " + tableCount.players + " seated" : "No open tables";
  }

  /* ---------------- daily free spin ---------------- */
  const WHEEL = [50, 100, 75, 200, 50, 150, 100, 500, 75, 250, 100, 300];
  const WCOL = ["#0d3a52", "#4FC3F7"];
  function drawWheel(c, rot) {
    const g = c.getContext("2d"), n = WHEEL.length, R = c.width / 2;
    g.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < n; i++) {
      const a0 = rot + (i / n) * Math.PI * 2 - Math.PI / 2, a1 = rot + ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      g.beginPath(); g.moveTo(R, R); g.arc(R, R, R - 4, a0, a1); g.closePath();
      g.fillStyle = WHEEL[i] >= 300 ? "#d4af37" : WCOL[i % 2]; g.fill();
      g.save(); g.translate(R, R); g.rotate((a0 + a1) / 2); g.fillStyle = WHEEL[i] >= 300 || i % 2 ? "#061018" : "#e8eef6"; g.font = "bold 13px Arial"; g.textAlign = "right"; g.fillText(String(WHEEL[i]), R - 12, 4); g.restore();
    }
    g.beginPath(); g.moveTo(R - 8, 0); g.lineTo(R + 8, 0); g.lineTo(R, 14); g.fillStyle = "#fff"; g.fill();
  }
  async function spinState() {
    const d = await fb(); if (!d) return { ok: false };
    const v = (await d.ref("casinoplay/" + uid + "/spin").get()).val();
    return { ok: true, used: v === dayNum() };
  }
  async function dailySpin(btn, canvas, msg) {
    btn.disabled = true;
    const d = await fb();
    if (!d) { msg.textContent = "Sign in on the live site to spin."; return; }
    const today = dayNum();
    let claimed = false;
    try {
      const res = await d.ref("casinoplay/" + uid + "/spin").transaction((v) => (v === today ? undefined : today));
      claimed = !!res.committed;
    } catch (e) { claimed = false; }
    if (!claimed) { msg.textContent = "Already spun today. Come back tomorrow."; return; }
    const idx = Math.floor(Math.random() * WHEEL.length), prize = WHEEL[idx];
    const n = WHEEL.length, target = Math.PI * 4 + (Math.PI * 2 - ((idx + .5) / n) * Math.PI * 2);
    const t0 = performance.now(), dur = 3200;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      drawWheel(canvas, target * e);
      if (Math.floor(p * 30) !== Math.floor(((t - t0 - 16) / dur) * 30)) Sfx.click();
      if (p < 1) requestAnimationFrame(step);
      else {
        Casino.add(prize); Sfx.win();
        msg.textContent = "You won " + xp(prize) + "! Next spin tomorrow.";
      }
    })(t0);
  }

  /* ---------------- Casino Floor ---------------- */
  const GAMES = [
    ["holdem", "♠", "Hold'em Poker", "Texas Hold'em vs CPUs or online multiplayer tables.", ""],
    ["blackjack", "🂡", "Blackjack", "S17, 3:2 blackjack, double, split, insurance.", ""],
    ["roulette", "◎", "Roulette", "European wheel with all standard bets.", ""],
    ["slots", "▤", "Slots", "Five reels, paylines and a spinning reel animation.", ""],
    ["crash", "↗", "Crash", "Multiplier climbs. Cash out before it crashes.", "NEW"],
    ["plinko", "⋮", "Plinko", "Drop a chip down the peg triangle into multiplier buckets.", "NEW"],
    ["mines", "◆", "Mines", "5x5 grid. Find gems, avoid mines, cash out anytime.", "NEW"],
    ["sports", "⚑", "Live Sports Betting", "Bet XP on real live games from ESPN.", "LIVE"]
  ];
  function chrome(title) {
    return '<header class="top casino-bar"><a class="back" href="../../index.html">Back to Grok Games</a>'
      + '<a class="back" href="#lobby" id="to-lobby">Back to Floor</a><div class="word">' + esc(title) + '</div>'
      + '<div class="stats"><span class="you-stack"><span id="bank-label">XP balance</span> <strong id="bank-now">' + xp(bal()) + '</strong></span>'
      + '<button type="button" class="cf-mute" id="cf-mute">' + (muted ? "Unmute" : "Mute") + '</button></div></header>';
  }
  function renderFloor() {
    Casino.room = "lobby"; Casino.leaveCheck = null;
    $("#app").innerHTML = '<div class="cf">'
      + '<div class="cf-top"><div><a class="back" href="../../index.html">← Back to Grok Games</a><h1 class="cf-title">GROK CASINO<small>CASINO FLOOR · XP ONLY</small></h1></div>'
      + '<div style="display:flex;gap:10px;align-items:center"><button type="button" class="cf-mute" id="cf-mute">' + (muted ? "Unmute" : "Mute") + '</button>'
      + '<div class="cf-xp"><span>YOUR XP BALANCE</span><b id="cf-bal">' + xp(bal()) + '</b></div></div></div>'
      + '<div class="cf-tick" id="cf-tick"><div class="in"></div></div>'
      + '<div class="cf-grid">' + GAMES.map((g) => '<a class="cf-card" href="#' + g[0] + '"><span class="ic">' + g[1] + '</span><h2>' + g[2] + '</h2><p>' + g[3] + '</p>'
        + (g[4] ? '<span class="tag">' + g[4] + '</span>' : "") + (g[0] === "holdem" ? '<span class="live" id="cf-tables"></span>' : "") + '</a>').join("")
      + '</div><div class="cf-row">'
      + '<div class="cf-box"><h3>DAILY FREE SPIN</h3><div class="cf-wheel"><canvas id="cf-wheel" width="240" height="240"></canvas><div><button class="cf-btn" id="cf-spin">Spin free</button><p id="cf-spinmsg" style="font-size:13px;color:#c9d6e5">One free spin per day. Win 50 to 500 XP.</p></div></div></div>'
      + '<div class="cf-box"><h3>BIGGEST CASINO WINNERS</h3><ul class="cf-lb" id="cf-winners"></ul><p style="font-size:11px;color:#8b939c;margin:6px 0 0">Biggest recent single wins of 100 XP or more.</p></div>'
      + '</div><p style="text-align:center;font-size:11px;color:#6b7a8c;margin-top:18px">XP only. No real money. Fan-made game.</p></div>';
    paintTicker(); paintWinners(); paintTables();
    const c = $("#cf-wheel"); drawWheel(c, 0);
    const btn = $("#cf-spin"), msg = $("#cf-spinmsg");
    spinState().then((s) => { if (s.ok && s.used) { btn.disabled = true; msg.textContent = "Already spun today. Come back tomorrow."; } });
    btn.onclick = () => dailySpin(btn, c, msg);
  }

  /* ---------------- fast games shared ---------------- */
  let lastBet = 10;
  function betPanel(extra) {
    return '<div class="fg-side"><label>BET (XP)</label><input id="fg-bet" type="number" min="1" step="1" value="' + Math.min(lastBet, Math.max(1, bal())) + '">'
      + '<div class="fg-quick"><button data-q="half">50%</button><button data-q="dbl">2x</button><button data-q="quarter">25%</button><button data-q="all">All-In</button><button data-q="rebet">Rebet</button></div>'
      + (extra || "") + '<div style="font-size:12px;color:#9fb3c8">Balance <b id="fg-bal" style="color:#4FC3F7">' + xp(bal()) + '</b></div><div id="fg-note" style="font-size:13px;color:#f2d27a;min-height:18px"></div></div>';
  }
  function wireBet() {
    const inp = $("#fg-bet");
    document.querySelectorAll(".fg-quick [data-q]").forEach((b) => {
      b.onclick = () => {
        if (inp.disabled) return;
        const v = Math.max(1, Math.floor(+inp.value || 1)), q = b.getAttribute("data-q");
        let n = v;
        if (q === "half") n = Math.floor(v / 2);
        if (q === "dbl") n = v * 2;
        if (q === "quarter") n = Math.floor(bal() / 4);
        if (q === "all") n = bal();
        if (q === "rebet") n = lastBet;
        inp.value = Math.max(1, Math.min(n, Math.max(1, bal())));
        Sfx.chip();
      };
    });
  }
  function readBet() {
    const v = Math.floor(+($("#fg-bet") || {}).value || 0);
    if (v < 1) return 0;
    if (v > bal()) return -1;
    return v;
  }
  function note(t) { const n = $("#fg-note"); if (n) n.textContent = t; }
  function refreshBal() { const b = $("#fg-bal"); if (b) b.textContent = xp(bal()); const c = $("#cf-bal"); if (c) c.textContent = xp(bal()); }
  Casino.on(refreshBal);

  /* ---------------- Crash ---------------- */
  const crash = { run: false, bet: 0, t0: 0, cp: 1, hist: [], raf: 0, cashed: 0 };
  function crashPoint() { const r = Math.random(); return Math.max(1, Math.floor((0.97 / (1 - r)) * 100) / 100); }
  const mult = (t) => Math.floor(Math.pow(Math.E, 0.16 * t) * 100) / 100;
  function renderCrash() {
    Casino.room = "crash";
    $("#app").innerHTML = chrome("CRASH") + '<div class="fg"><div class="fg-wrap">'
      + betPanel('<button class="cf-btn" id="cr-go">Place bet</button><button class="cf-btn alt" id="cr-cash" disabled>Cash out</button><div style="font-size:12px;color:#9fb3c8">History: <span id="cr-hist"></span></div>')
      + '<div class="fg-stage"><canvas id="cr-c" width="600" height="340"></canvas><div class="fg-msg" id="cr-msg"></div></div></div></div>';
    wireBet(); crashDraw(1, false); crashHist();
    $("#cr-go").onclick = crashStart;
    $("#cr-cash").onclick = crashCash;
  }
  function crashHist() { const h = $("#cr-hist"); if (h) h.textContent = crash.hist.map((x) => x.toFixed(2) + "x").join("  ") || "-"; }
  function crashDraw(m, dead) {
    const c = $("#cr-c"); if (!c) return; const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.strokeStyle = "rgba(79,195,247,.12)"; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 56); g.lineTo(600, i * 56); g.stroke(); }
    g.strokeStyle = dead ? "#f87171" : "#4FC3F7"; g.lineWidth = 4; g.beginPath();
    const top = Math.max(2, m);
    for (let i = 0; i <= 60; i++) { const x = (i / 60) * 560 + 20, mm = 1 + (m - 1) * (i / 60), y = 320 - ((mm - 1) / (top - 1)) * 280; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.fillStyle = dead ? "#f87171" : "#fff"; g.font = "900 64px Arial"; g.textAlign = "center"; g.fillText(m.toFixed(2) + "x", 300, 170);
  }
  function crashStart() {
    if (crash.run) return;
    const b = readBet(); if (!b) { note(b < 0 ? "Not enough XP." : "Enter a bet."); return; }
    crash.bet = b; lastBet = b; Casino.add(-b); crash.cp = crashPoint(); crash.t0 = performance.now(); crash.run = true; crash.cashed = 0;
    $("#fg-bet").disabled = true; $("#cr-go").disabled = true; $("#cr-cash").disabled = false; $("#cr-msg").textContent = "";
    Sfx.chip();
    let lastTick = 0;
    const loop = () => {
      if (!crash.run) return;
      const t = (performance.now() - crash.t0) / 1000, m = mult(t);
      if (m >= crash.cp) { crashEnd(false); return; }
      crashDraw(m, false);
      $("#cr-cash").textContent = "Cash out " + xp(crash.bet * m);
      if (t - lastTick > .25) { lastTick = t; Sfx.tick(m); }
      crash.raf = requestAnimationFrame(loop);
    };
    crash.raf = requestAnimationFrame(loop);
  }
  function crashCash() {
    if (!crash.run) return;
    const m = mult((performance.now() - crash.t0) / 1000);
    if (m >= crash.cp) return;
    crash.cashed = m; crashEnd(true);
  }
  function crashEnd(won) {
    crash.run = false; cancelAnimationFrame(crash.raf);
    const m = won ? crash.cashed : crash.cp;
    crashDraw(m, !won);
    if (won) { const pay = Math.floor(crash.bet * crash.cashed); Casino.add(pay); if (pay > crash.bet) { try { if (window.GrokAuth && GrokAuth.reportGame) GrokAuth.reportGame("casino", pay - crash.bet); } catch (e) {} } Sfx.win(); $("#cr-msg").textContent = "Cashed out at " + crash.cashed.toFixed(2) + "x · +" + xp(pay); }
    else { Sfx.bust(); $("#cr-msg").textContent = "Crashed at " + crash.cp.toFixed(2) + "x · -" + xp(crash.bet); }
    crash.hist.unshift(crash.cp); crash.hist = crash.hist.slice(0, 8); crashHist();
    const bet = $("#fg-bet"); if (bet) bet.disabled = false;
    if ($("#cr-go")) $("#cr-go").disabled = false;
    if ($("#cr-cash")) { $("#cr-cash").disabled = true; $("#cr-cash").textContent = "Cash out"; }
  }

  /* ---------------- Plinko ---------------- */
  const PLINKO = {
    low: { 8: [5.6, 2.1, 1.1, .9, .5, .9, 1.1, 2.1, 5.6], 12: [10, 3, 1.6, 1.4, 1.1, 1, .5, 1, 1.1, 1.4, 1.6, 3, 10] },
    med: { 8: [13, 3, 1.3, .7, .4, .7, 1.3, 3, 13], 12: [33, 11, 4, 2, 1.1, .6, .3, .6, 1.1, 2, 4, 11, 33] },
    high: { 8: [29, 4, 1.5, .3, .2, .3, 1.5, 4, 29], 12: [170, 24, 8.1, 2, .7, .2, .2, .2, .7, 2, 8.1, 24, 170] }
  };
  const plinko = { balls: [], rows: 12, risk: "med" };
  function renderPlinko() {
    Casino.room = "plinko";
    $("#app").innerHTML = chrome("PLINKO") + '<div class="fg"><div class="fg-wrap">'
      + betPanel('<label>RISK</label><select id="pl-risk"><option value="low">Low</option><option value="med" selected>Medium</option><option value="high">High</option></select><label>ROWS</label><select id="pl-rows"><option>8</option><option selected>12</option></select><button class="cf-btn" id="pl-go">Drop chip</button>')
      + '<div class="fg-stage"><canvas id="pl-c" width="560" height="440"></canvas><div class="fg-msg" id="pl-msg"></div></div></div></div>';
    wireBet();
    $("#pl-risk").onchange = (e) => { plinko.risk = e.target.value; };
    $("#pl-rows").onchange = (e) => { plinko.rows = +e.target.value; };
    $("#pl-go").onclick = plinkoDrop;
    plinkoLoop();
  }
  function plinkoDrop() {
    const b = readBet(); if (!b) { note(b < 0 ? "Not enough XP." : "Enter a bet."); return; }
    lastBet = b; Casino.add(-b); Sfx.chip();
    const rows = plinko.rows, path = []; let rights = 0;
    for (let i = 0; i < rows; i++) { const r = Math.random() < .5 ? 0 : 1; rights += r; path.push(r); }
    const mults = PLINKO[plinko.risk][rows];
    plinko.balls.push({ bet: b, rows, path, slot: rights, mults, t0: performance.now(), step: 380, done: false });
  }
  function plinkoLoop() {
    const c = $("#pl-c"); if (!c) { return; }
    const g = c.getContext("2d"), rows = plinko.rows, W = c.width, H = c.height, top = 30, gapY = (H - 110) / rows, gapX = Math.min(40, (W - 60) / (rows + 1));
    g.clearRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) for (let i = 0; i <= r; i++) {
      const x = W / 2 + (i - r / 2) * gapX, y = top + r * gapY;
      g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = "#b3e5fc"; g.fill();
    }
    const mults = PLINKO[plinko.risk][rows], bw = gapX - 3, by = top + rows * gapY + 6;
    mults.forEach((m, i) => {
      const x = W / 2 + (i - rows / 2) * gapX;
      g.fillStyle = m >= 10 ? "#d4af37" : m >= 2 ? "#4FC3F7" : "#0d3a52"; g.fillRect(x - bw / 2, by, bw, 24);
      g.fillStyle = m >= 2 ? "#061018" : "#e8eef6"; g.font = "bold 11px Arial"; g.textAlign = "center"; g.fillText(m + "x", x, by + 16);
    });
    const now = performance.now();
    plinko.balls.forEach((b) => {
      const prog = (now - b.t0) / b.step, k = Math.min(b.rows, Math.floor(prog));
      let rights = 0; for (let i = 0; i < k; i++) rights += b.path[i];
      const frac = Math.min(1, prog - k);
      let x = W / 2 + (rights - k / 2) * gapX, y = top + k * gapY - 10;
      if (k < b.rows) { const nr = rights + b.path[k]; x = x + ((W / 2 + (nr - (k + 1) / 2) * gapX) - x) * frac; y = y + gapY * frac; }
      if (k > 0 && k !== b.lastK) { b.lastK = k; Sfx.click(); }
      if (k >= b.rows && !b.done) {
        b.done = true; const m = b.mults[b.slot], pay = Math.floor(b.bet * m);
        if (pay > 0) Casino.add(pay);
          if (pay > b.bet) { try { if (window.GrokAuth && GrokAuth.reportGame) GrokAuth.reportGame("casino", pay - b.bet); } catch (e) {} }
        if (m >= 1) Sfx.win(); else Sfx.bust();
        const msg = $("#pl-msg"); if (msg) msg.textContent = m + "x · " + (pay - b.bet >= 0 ? "+" : "-") + xp(Math.abs(pay - b.bet));
      }
      if (!b.done || now - b.t0 < b.rows * b.step + 600) { g.beginPath(); g.arc(x, Math.min(y, by - 8), 8, 0, 7); g.fillStyle = "#4FC3F7"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke(); }
    });
    plinko.balls = plinko.balls.filter((b) => now - b.t0 < b.rows * b.step + 800);
    if (Casino.room === "plinko") requestAnimationFrame(plinkoLoop);
  }

  /* ---------------- Mines ---------------- */
  const mines = { on: false, bet: 0, mines: 3, bombs: new Set(), open: new Set(), mult: 1 };
  function minesMult(k, m) { let f = 1; for (let i = 0; i < k; i++) f *= (25 - i) / (25 - m - i); return Math.floor(f * 0.97 * 100) / 100; }
  function renderMines() {
    Casino.room = "mines";
    $("#app").innerHTML = chrome("MINES") + '<div class="fg"><div class="fg-wrap">'
      + betPanel('<label>MINES</label><select id="mn-n">' + [1, 3, 5, 10, 15, 24].map((n) => '<option' + (n === mines.mines ? " selected" : "") + '>' + n + '</option>').join("") + '</select><button class="cf-btn" id="mn-go">Place bet</button><button class="cf-btn alt" id="mn-cash" disabled>Cash out</button><div id="mn-info" style="font-size:13px;color:#c9d6e5"></div>')
      + '<div class="fg-stage"><div class="mn-grid" id="mn-grid"></div><div class="fg-msg" id="mn-msg"></div></div></div></div>';
    wireBet(); mines.on = false; minesDraw();
    $("#mn-n").onchange = (e) => { if (!mines.on) mines.mines = +e.target.value; };
    $("#mn-go").onclick = minesStart;
    $("#mn-cash").onclick = minesCash;
  }
  function minesDraw(reveal) {
    const g = $("#mn-grid"); if (!g) return; g.innerHTML = "";
    for (let i = 0; i < 25; i++) {
      const b = document.createElement("button"); b.className = "mn-cell"; b.type = "button";
      if (mines.open.has(i)) { b.classList.add("gem"); b.textContent = "◆"; }
      if (reveal && mines.bombs.has(i)) { b.classList.add("mine"); b.textContent = "✹"; }
      b.disabled = !mines.on || mines.open.has(i);
      b.onclick = () => minesPick(i);
      g.appendChild(b);
    }
    const info = $("#mn-info");
    if (info) info.textContent = mines.on ? "Multiplier " + mines.mult.toFixed(2) + "x · next " + minesMult(mines.open.size + 1, mines.mines).toFixed(2) + "x" : "";
  }
  function minesStart() {
    if (mines.on) return;
    const b = readBet(); if (!b) { note(b < 0 ? "Not enough XP." : "Enter a bet."); return; }
    mines.bet = b; lastBet = b; Casino.add(-b); Sfx.chip();
    mines.bombs = new Set(); while (mines.bombs.size < mines.mines) mines.bombs.add(Math.floor(Math.random() * 25));
    mines.open = new Set(); mines.mult = 1; mines.on = true;
    $("#fg-bet").disabled = true; $("#mn-go").disabled = true; $("#mn-cash").disabled = true; $("#mn-msg").textContent = "";
    minesDraw();
  }
  function minesPick(i) {
    if (!mines.on || mines.open.has(i)) return;
    if (mines.bombs.has(i)) {
      mines.on = false; Sfx.bust(); $("#mn-msg").textContent = "Boom! -" + xp(mines.bet);
      minesDraw(true); minesEndUi(); return;
    }
    mines.open.add(i); mines.mult = minesMult(mines.open.size, mines.mines); Sfx.flip();
    $("#mn-cash").disabled = false; $("#mn-cash").textContent = "Cash out " + xp(mines.bet * mines.mult);
    minesDraw();
    if (mines.open.size === 25 - mines.mines) minesCash();
  }
  function minesCash() {
    if (!mines.on || !mines.open.size) return;
    mines.on = false; const pay = Math.floor(mines.bet * mines.mult); Casino.add(pay); if (pay > mines.bet) { try { if (window.GrokAuth && GrokAuth.reportGame) GrokAuth.reportGame("casino", pay - mines.bet); } catch (e) {} } Sfx.win();
    $("#mn-msg").textContent = "Cashed out " + mines.mult.toFixed(2) + "x · +" + xp(pay);
    minesDraw(true); minesEndUi();
  }
  function minesEndUi() {
    const bet = $("#fg-bet"); if (bet) bet.disabled = false;
    if ($("#mn-go")) $("#mn-go").disabled = false;
    if ($("#mn-cash")) { $("#mn-cash").disabled = true; $("#mn-cash").textContent = "Cash out"; }
  }

  /* ---------------- betting games: quick bet buttons + sounds ---------------- */
  let lastChipBet = 0;
  function quickBar() {
    const room = Casino.room;
    if (!["blackjack", "roulette", "slots"].includes(room)) return;
    const anchor = $(".chip") && $(".chip").parentElement;
    if (!anchor || $("#qb")) return;
    const bar = document.createElement("div"); bar.className = "qb"; bar.id = "qb";
    bar.innerHTML = '<button data-qb="rebet">Rebet</button><button data-qb="dbl">2x</button><button data-qb="quarter">25%</button><button data-qb="half">50%</button><button data-qb="all">All-In</button>';
    anchor.parentElement.insertBefore(bar, anchor.nextSibling);
    bar.querySelectorAll("button").forEach((b) => b.onclick = () => quickBet(b.getAttribute("data-qb")));
  }
  function chipButtons(attr) { return [...document.querySelectorAll(".chip[" + attr + "]")].map((b) => ({ b, v: +b.getAttribute(attr) })).filter((x) => x.v > 0).sort((a, b) => a.v - b.v); }
  function quickBet(q) {
    const room = Casino.room; Sfx.chip();
    const cur = room === "blackjack" ? (chipButtons("data-bet")[0] && +(($(".chip.on[data-bet]") || {}).textContent || "").replace(/[^0-9]/g, "")) || 0 : 0;
    let target = cur || lastChipBet || 10;
    if (q === "dbl") target *= 2;
    if (q === "quarter") target = Math.floor(bal() / 4);
    if (q === "half") target = Math.floor(bal() / 2);
    if (q === "all") target = bal();
    if (q === "rebet") target = lastChipBet || target;
    target = Math.max(1, Math.min(target, bal()));
    if (room === "blackjack") {
      const list = chipButtons("data-bet"); const pick = list.filter((x) => x.v <= target).pop() || list[0];
      if (pick) { pick.b.click(); lastChipBet = pick.v; }
    } else if (room === "slots") {
      const list = chipButtons("data-lb"); const pick = list.filter((x) => x.v * 1 <= target).pop() || list[0];
      if (pick) { pick.b.click(); lastChipBet = pick.v; }
    } else if (room === "roulette") {
      const list = chipButtons("data-chip"); const pick = list.filter((x) => x.v <= target).pop() || list[0];
      if (pick) pick.b.click();
    }
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("button");
    if (!t) return;
    if (t.classList.contains("chip")) Sfx.chip();
    else if (t.id === "deal" || t.id === "hit") Sfx.flip();
    else if (t.id === "spin") { Sfx.chip(); if (Casino.room === "roulette") { let n = 0; const iv = setInterval(() => { Sfx.click(); if (++n > 18) clearInterval(iv); }, 160); } }
  }, true);

  /* ---------------- poker extras ---------------- */
  function handLabel() {
    const H = window.__HOLDEM__;
    return null;
  }
  // minimal 5-7 card evaluator for the live hand-strength label
  function evalHand(cards) {
    if (cards.length < 2) return "";
    const R = "23456789TJQKA";
    const hasStraight = (rs) => {
      const u = [...new Set(rs)]; if (u.includes(12)) u.push(-1);
      u.sort((a, b) => b - a);
      for (let i = 0; i + 4 < u.length; i++) if (u[i] - u[i + 4] === 4) return true;
      return false;
    };
    const bySuit = {};
    cards.forEach((c) => { (bySuit[c.s] = bySuit[c.s] || []).push(R.indexOf(c.r)); });
    const fl = Object.values(bySuit).find((a) => a.length >= 5);
    if (fl && hasStraight(fl)) return "Straight Flush";
    const cnt = {};
    cards.forEach((c) => { const r = R.indexOf(c.r); cnt[r] = (cnt[r] || 0) + 1; });
    const g = Object.values(cnt).sort((a, b) => b - a);
    if (g[0] === 4) return "Four of a Kind";
    if (g[0] === 3 && g[1] >= 2) return "Full House";
    if (fl) return "Flush";
    if (cards.length >= 5 && hasStraight(cards.map((c) => R.indexOf(c.r)))) return "Straight";
    if (g[0] === 3) return "Three of a Kind";
    if (g[0] === 2 && g[1] === 2) return "Two Pair";
    if (g[0] === 2) return "Pair";
    return "High Card";
  }
  function parseCardEl(el) {
    const lab = el.getAttribute("aria-label") || "";
    const m = lab.match(/^(10|[2-9TJQKA])([shdc])$/);
    if (m) return { r: m[1] === "10" ? "T" : m[1], s: m[2] };
    const t = (el.textContent || "").trim();
    const m2 = t.match(/^(10|[2-9TJQKA])\s*([♠♥♦♣])/);
    return m2 ? { r: m2[1] === "10" ? "T" : m2[1], s: m2[2] } : null;

  }
  function pokerExtras() {
    if (Casino.room !== "holdem") return;
    // rename lobby link
    const yc = $(".your-cards");
    if (yc && !$(".pk-hs")) { const d = document.createElement("div"); d.className = "pk-hs"; yc.parentElement.insertBefore(d, yc.nextSibling); }
    const hs = $(".pk-hs");
    if (hs && yc) {
      const hole = [...yc.querySelectorAll(".card")].map(parseCardEl).filter(Boolean);
      const board = [...document.querySelectorAll(".community .card")].map(parseCardEl).filter(Boolean);
      const txt = hole.length === 2 ? evalHand(hole.concat(board)) : "";
      if (hs.textContent !== txt) hs.textContent = txt;
    }
    const timer = $("#pkTimer");
    const dock = $(".dock");
    if (timer && dock && !$(".pk-tbar")) { const b = document.createElement("div"); b.className = "pk-tbar"; b.innerHTML = "<i></i>"; dock.parentElement.insertBefore(b, dock); }
    const bar = $(".pk-tbar");
    if (bar) {
      const left = timer ? parseInt(timer.textContent, 10) || 0 : 0;
      bar.style.display = timer ? "" : "none";
      bar.querySelector("i").style.width = Math.max(0, Math.min(100, (left / 30) * 100)) + "%";
      bar.classList.toggle("low", left <= 5);
    }
    // top-up for online tables
    const leave = $("#pk-leave");
    if (leave && !$("#pk-topup")) {
      const btn = document.createElement("button"); btn.type = "button"; btn.id = "pk-topup"; btn.className = "cf-btn alt pk-topup"; btn.textContent = "Top up";
      btn.title = "Add your available XP to your stack between hands";
      leave.parentElement.appendChild(btn);
      btn.onclick = () => window.dispatchEvent(new CustomEvent("gg-pk-topup"));
    }
  }

  /* ---------------- header tweaks ---------------- */
  function headerTweaks() {
    document.querySelectorAll('a[href="#lobby"]').forEach((a) => { if (/casino lobby/i.test(a.textContent)) a.textContent = "Back to Floor"; });
    const stats = $("header.casino-bar .stats, header.top .stats");
    if (stats && !$("#cf-mute")) {
      const b = document.createElement("button"); b.type = "button"; b.className = "cf-mute"; b.id = "cf-mute"; b.textContent = muted ? "Unmute" : "Mute";
      stats.appendChild(b);
    }
  }
  document.addEventListener("click", (e) => {
    const m = e.target.closest && e.target.closest("#cf-mute"); if (!m) return;
    muted = !muted; try { localStorage.setItem("gg-casino-mute", muted ? "1" : "0"); } catch (x) {}
    document.querySelectorAll("#cf-mute").forEach((x) => { x.textContent = muted ? "Unmute" : "Mute"; });
    if (!muted) Sfx.chip();
  });

  /* ---------------- routing ---------------- */
  const FAST = { crash: renderCrash, plinko: renderPlinko, mines: renderMines };
  function routePlus() {
    const h = hash();
    if (FAST[h]) { FAST[h](); return; }
    if (h === "lobby") renderFloor();
  }
  function leaveFast() {
    if (crash.run) { crash.cashed = mult((performance.now() - crash.t0) / 1000); crashEnd(crash.cashed < crash.cp); }
    if (mines.on && mines.open.size) minesCash();
  }
  window.addEventListener("hashchange", () => { leaveFast(); setTimeout(routePlus, 0); });
  window.addEventListener("pagehide", () => { if (mines.on && mines.open.size) minesCash(); });

  let queued = false;
  new MutationObserver(() => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; headerTweaks(); quickBar(); pokerExtras(); });
  }).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });

  function boot() {
    watchWins(); watchTables();
    routePlus(); headerTweaks();
  }
  window.CasinoPlus = { renderFloor, Sfx, evalHand };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
} finally {
// Always apply shop cosmetics, even if the earlier casino extras fail to initialize.
/* v2.4.29 XP Shop: table felt and card back cosmetics */
(function () {
  var FELT = { "cf-purple": ["#581c87","#3e145f","#230b36"], "cf-ocean": ["#115e59","#0c423e","#072624"], "cf-black": ["#333333","#242424","#141414"], "cf-forest": ["#365314","#263a0e","#162108"],  "cf-navy": ["#142a55", "#0d1d3d", "#071024"], "cf-crimson": ["#6e1424", "#4c0d19", "#2a060d"], "cf-gold": ["#7a5a16", "#57400e", "#2e2106"] };
  var BACK = { "cb-crimson": "repeating-linear-gradient(45deg,#9f1239 0 6px,#4c0519 6px 12px)", "cb-emerald": "repeating-linear-gradient(45deg,#047857 0 6px,#064e3b 6px 12px)", "cb-ice": "repeating-linear-gradient(45deg,#0284c7 0 6px,#0c4a6e 6px 12px)", "cb-sunset": "repeating-linear-gradient(45deg,#c2410c 0 6px,#9d174d 6px 12px)",  "cb-gold": "repeating-linear-gradient(45deg,#c9a13b 0 6px,#8a6a1c 6px 12px)", "cb-synth": "repeating-linear-gradient(45deg,#b026ff 0 6px,#22e6ff 6px 12px)" };
  function apply() {
    var S = window.GrokShop; if (!S) return;
    var f = S.equippedId("felt"), b = S.equippedId("back"), st = document.getElementById("gs-casino-css");
    if (!st) { st = document.createElement("style"); st.id = "gs-casino-css"; document.head.appendChild(st); }
    var css = "";
    if (FELT[f]) css += ".felt,.table{background:radial-gradient(ellipse at center," + FELT[f][0] + " 0%," + FELT[f][1] + " 70%," + FELT[f][2] + " 100%)!important}";
    if (BACK[b]) css += ".card.back{background:" + BACK[b] + "!important}";
    st.textContent = css;
  }
  window.addEventListener("grok-game-shop-change", apply);
  var n = 0, iv = setInterval(function () { if (window.GrokShop) { clearInterval(iv); GrokShop.on(apply); } else if (++n > 40) clearInterval(iv); }, 250);
})();
}
