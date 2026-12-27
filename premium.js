/* Grok Games Premium (v2.4.144). Entitlement lives in RTDB premium/<uid> (only James's admin account can write it).
   Exposes window.GrokPremium: ready(), isPremium(), known(), on(cb), pending(), requestBuy(), idToken(),
   askBot(game, prompt, opts), botsOn(), advice(game, summary), chatReply(game, text, ctx). */
(function () {
  if (window.GrokPremium) return;
  var ADMIN_UID = "Mv5DlgpDkKdNcAo2ET19icf67ho1";
  var LIVE_AI_URL = "https://grok-hub-ai.grokgameshub.workers.dev";
  var RELAY_DB = "https://grok-games-hub-default-rtdb.firebaseio.com/grok_relay";
  var PATH = location.pathname;
  var IS_BOSS = /\/boss(\/|$)/.test(PATH);
  var state = { uid: null, premium: false, known: false, pending: false, map: {}, reqs: null, db: null };
  var subs = [];
  var readyP = null;

  function rootPrefix() {
    var ss = document.getElementsByTagName("script");
    for (var i = 0; i < ss.length; i++) { var m = (ss[i].src || "").match(/^(.*\/)premium\.js(\?.*)?$/); if (m) return m[1]; }
    return "/";
  }
  var ROOT = rootPrefix();
  function pageUrl(p) { return ROOT + p; }
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function emit() { subs.forEach(function (f) { try { f(state.premium); } catch (e) {} }); try { window.dispatchEvent(new CustomEvent("grok-premium-change", { detail: { premium: state.premium } })); } catch (e) {} }

  function ready() {
    if (readyP) return readyP;
    readyP = (async function () {
      var GA = window.GrokAuth;
      if (!GA || !GA.whenReady) { state.known = true; return state; }
      await GA.whenReady();
      if (!window.firebase) { state.known = true; return state; }
      if (!firebase.database) await loadScript("https://www.gstatic.com/firebasejs/" + (firebase.SDK_VERSION || "11.6.0") + "/firebase-database-compat.js");
      state.db = firebase.database();
      var auth = firebase.auth();
      await new Promise(function (res) {
        var done = false;
        auth.onAuthStateChanged(function (user) {
          bindUser(user);
          if (!done) { done = true; res(); }
        });
        setTimeout(function () { if (!done) { done = true; res(); } }, 8000);
      });
      return state;
    })().catch(function () { state.known = true; return state; });
    return readyP;
  }
  var boundUid = null, premRef = null, reqRef = null;
  function bindUser(user) {
    var uid = user ? user.uid : null;
    if (uid === boundUid && state.known) return;
    if (premRef) { premRef.off(); premRef = null; }
    if (reqRef) { reqRef.off(); reqRef = null; }
    boundUid = uid;
    state.uid = uid;
    if (!uid) { state.premium = false; state.known = true; state.pending = false; applyAll(); emit(); return; }
    if (uid === ADMIN_UID) { state.premium = true; }
    premRef = state.db.ref("premium/" + uid);
    premRef.on("value", function (s) {
      var v = s.val();
      state.premium = uid === ADMIN_UID || !!(v && v.active === true);
      state.known = true;
      applyAll(); emit();
    }, function () { state.known = true; applyAll(); emit(); });
    reqRef = state.db.ref("premiumReq/" + uid);
    reqRef.on("value", function (s) { var v = s.val(); state.pending = !!(v && v.status === "pending"); applyAll(); }, function () {});
    // Everyone's premium flags, for badges.
    if (!state.mapBound) {
      state.mapBound = true;
      state.db.ref("premium").on("value", function (s) { state.map = s.val() || {}; scheduleDecorate(); }, function () {});
    }
  }
  function isPremiumUid(u) { return !!u && (u === ADMIN_UID || !!(state.map[u] && state.map[u].active === true)); }
  function isPremium() { return !!state.premium; }

  async function idToken() {
    try { var u = firebase.auth().currentUser; return u ? await u.getIdToken() : null; } catch (e) { return null; }
  }
  async function requestBuy() {
    await ready();
    if (!state.uid || !state.db) throw new Error("Sign in on the online site to buy Premium.");
    if (state.premium) return "premium";
    var GA = window.GrokAuth;
    var name = (GA && ((GA.currentUsername && GA.currentUsername()) || (GA.currentUser && GA.currentUser()))) || "Player";
    await state.db.ref("premiumReq/" + state.uid).set({ status: "pending", name: String(name).slice(0, 24), at: firebase.database.ServerValue.TIMESTAMP });
    state.pending = true;
    return "pending";
  }

  // ---------- API calls (premium only; server re-checks) ----------
  function fetchT(url, opts, ms) {
    opts = opts || {};
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    if (ctrl) opts.signal = ctrl.signal;
    var timer = setTimeout(function () { try { if (ctrl) ctrl.abort(); } catch (e) {} }, ms);
    return fetch(url, opts).then(function (r) { clearTimeout(timer); return r; }, function (e) { clearTimeout(timer); throw e; });
  }
  var callTimes = [];
  var directChatTimes = [];
  function budgetOk() {
    var now = Date.now();
    callTimes = callTimes.filter(function (t) { return now - t < 60000; });
    if (callTimes.length >= 14) return false;
    callTimes.push(now);
    return true;
  }
  function relayAsk(body, token, timeoutMs) {
    var reqId = "b_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
    var respUrl = RELAY_DB + "/responses/" + reqId + ".json";
    var deadline = Date.now() + timeoutMs;
    return fetchT(RELAY_DB + "/requests/" + reqId + ".json?auth=" + encodeURIComponent(token), { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, 15000)
      .then(function (r) { if (!r.ok) throw new Error("relay put " + r.status); })
      .then(function () {
        return new Promise(function (resolve, reject) {
          (function poll() {
            if (Date.now() > deadline) { fetch(RELAY_DB + "/requests/" + reqId + ".json", { method: "DELETE" }).catch(function () {}); reject(new Error("relay timeout")); return; }
            fetchT(respUrl, { cache: "no-store" }, 8000).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
              if (j && typeof j === "object") {
                fetch(respUrl, { method: "DELETE" }).catch(function () {});
                if (j.reply && String(j.reply).trim()) resolve(String(j.reply).trim());
                else reject(new Error("relay error"));
                return;
              }
              setTimeout(poll, 450);
            }, function () { setTimeout(poll, 900); });
          })();
        });
      });
  }
  function workerAsk(body, token, timeoutMs) {
    return fetchT(LIVE_AI_URL + "/bot", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token }, body: JSON.stringify(body) }, timeoutMs)
      .then(function (r) { if (!r.ok) throw new Error("bot http " + r.status); return r.json(); })
      .then(function (j) { if (!j || !j.ok || !j.reply) throw new Error("bot empty"); return String(j.reply).trim(); });
  }
  /* Ask the API as a game bot. Resolves to a string, or null when not premium / unavailable (caller keeps regular bot behavior). */
  async function askBot(game, prompt, opts) {
    opts = opts || {};
    await ready();
    if (!state.premium || !state.uid) return null;
    if (opts.directChat && game === "impostor") {
      var ct = Date.now();
      directChatTimes = directChatTimes.filter(function (t) { return ct - t < 60000; });
      if (directChatTimes.length >= 20) return null;
      directChatTimes.push(ct);
    } else if (!budgetOk()) return null;
    var token = await idToken();
    if (!token) return null;
    var body = { kind: "bot", game: String(game || "game").slice(0, 24), uid: state.uid, prompt: String(prompt || "").slice(0, 3000), ts: Date.now(),
      messages: [{ role: "user", content: String(prompt || "").slice(0, 3000) }], clientId: "bot_" + state.uid.slice(0, 20) };
    var t = opts.timeout || 9000;
    try { return await relayAsk(body, token, t); } catch (e) {}
    try { return await workerAsk(body, token, Math.min(t, 12000)); } catch (e) {}
    return null;
  }
  function botsOn() { return !!state.premium; }
  function cleanLine(s, max) {
    s = String(s || "").replace(/^["'\s]+|["'\s]+$/g, "").replace(/\s+/g, " ").trim();
    if (/n[i1]gg|f[a@]gg|retard|tr[a@]nn|ch[i1]nk|k[i1]ke/i.test(s)) return "";
    return s.slice(0, max || 120);
  }
  /* Chat reply from an API bot. Resolves to a short line or null. */
  async function chatReply(game, text, ctx) {
    if (!state.premium) return null;
    var p = "You are a bot opponent named " + ((ctx && ctx.bot) || "Bot") + " in the game " + game + " on Grok Games, chatting with the player" + ((ctx && ctx.me) ? " " + ctx.me : "") + ". " +
      "Reply to the player's message in character: casual, a bit trash-talky, funny, like a teen gamer. One short message, max 18 words, no quotes, no emoji spam. Never use slurs. " +
      ((ctx && ctx.info) ? "Game situation: " + ctx.info + ". " : "") + "Player said: " + String(text || "").slice(0, 300);
    var r = await askBot(game, p, { timeout: 8000 });
    r = cleanLine(r, 140);
    return r || null;
  }
  /* Periodic high-level advice for real-time games. Returns cached advice object or null; refreshes in the background. */
  var adv = {};
  function advice(game, summaryFn, everyMs) {
    if (!state.premium) return null;
    var a = adv[game] || (adv[game] = { val: null, at: 0, busy: false });
    var now = Date.now();
    if (!a.busy && now - a.at > (everyMs || 12000)) {
      a.busy = true; a.at = now;
      var summary = "";
      try { summary = typeof summaryFn === "function" ? summaryFn() : String(summaryFn || ""); } catch (e) {}
      if (!summary) { a.busy = false; return a.val; }
      askBot(game, "You control the bot opponents in " + game + ". Based on this situation, choose the bots' strategy. " + summary +
        " Reply with exactly one word from this list: " + ((a.words) || "attack, farm, hunt, flee, defend") + ".", { timeout: 9000 }).then(function (r) {
        a.busy = false;
        if (r) { var w = String(r).toLowerCase().match(/[a-z]+/); if (w) { a.val = w[0]; a.got = Date.now(); } }
      }, function () { a.busy = false; });
    }
    if (a.val && Date.now() - (a.got || 0) > 45000) return null;
    return a.val;
  }
  function adviceWords(game, words) { var a = adv[game] || (adv[game] = { val: null, at: 0, busy: false }); a.words = words; }

  // ---------- cosmetics ----------
  var COSMETICS = [
    { slot: "frame", id: "pm-frame-royal", name: "Royal Crown Frame", icon: "👑" },
    { slot: "frame", id: "pm-frame-diamond", name: "Diamond Elite Frame", icon: "💎" },
    { slot: "hubbg", id: "pm-bg-galaxy", name: "Premium Galaxy Background", icon: "🌌" },
    { slot: "hubbg", id: "pm-bg-gold", name: "Premium Black Gold Background", icon: "🖤" },
    { slot: "cursor", id: "pm-cur-crown", name: "Golden Crown Cursor", icon: "👑" },
    { slot: "name", id: "pm-name-aurora", name: "Premium Aurora Name", icon: "🌈" },
    { slot: "name", id: "pm-name-royal", name: "Premium Royal Gold Name", icon: "✨" },
    { slot: "banner", id: "pm-ban-sunset", name: "Sunset Royale Banner", icon: "🌇" },
    { slot: "banner", id: "pm-ban-galaxy", name: "Galaxy Banner", icon: "🌌" },
    { slot: "banner", id: "pm-ban-gold", name: "Black Gold Banner", icon: "🏆" },
    { slot: "outline", id: "pm-out-neon", name: "Neon Pulse Outline", icon: "💠" },
    { slot: "outline", id: "pm-out-gold", name: "Golden Flame Outline", icon: "🔥" },
    { slot: "outline", id: "pm-out-prism", name: "Prism Outline", icon: "🔷" },
    { slot: "ptitle", id: "pm-title-legend", name: "Premium Legend", label: "👑 Premium Legend" },
    { slot: "ptitle", id: "pm-title-elite", name: "Elite Supporter", label: "💎 Elite Supporter" },
    { slot: "ptitle", id: "pm-title-royal", name: "Royal", label: "♛ Royal" },
    // Premium season pass track rewards
    { slot: "frame", id: "pm-pass-frame", name: "Pass Royale Frame", icon: "🏵️", pass: 2 },
    { slot: "name", id: "pm-pass-name", name: "Pass Champion Name", icon: "🥇", pass: 5 },
    { slot: "banner", id: "pm-pass-banner", name: "Pass Victory Banner", icon: "🎖️", pass: 8 },
    { slot: "cursor", id: "pm-pass-cursor", name: "Pass Star Cursor", icon: "🌟", pass: 12 },
    { slot: "outline", id: "pm-pass-outline", name: "Pass Halo Outline", icon: "😇", pass: 16 },
    { slot: "hubbg", id: "pm-pass-bg", name: "Pass Nebula Background", icon: "🪐", pass: 20 }
  ];
  var cosById = {}; COSMETICS.forEach(function (c) { cosById[c.id] = c; });

  function shopOf(u) {
    try { if (window.GrokShop && GrokShop.allFor) return GrokShop.allFor(u); } catch (e) {}
    return null;
  }
  var shopAll = null;
  function bindShopAll() {
    if (!state.db || state.shopBound) return;
    state.shopBound = true;
    state.db.ref("shop").on("value", function (s) { shopAll = s.val() || {}; scheduleDecorate(); applyCosmetics(); }, function () {});
  }
  function eqOf(u) { var v = shopAll && shopAll[u]; return (v && v.eq) || {}; }
  function premEq(u, slot) {
    if (!isPremiumUid(u)) return null;
    var id = eqOf(u)[slot];
    var c = id && cosById[id];
    return c && c.slot === slot ? c : null;
  }
  async function equipPrem(slot, id) {
    await ready();
    if (!state.premium) throw new Error("Premium only");
    if (!state.uid) throw new Error("Sign in");
    if (id) await state.db.ref("shop/" + state.uid + "/eq/" + slot).set(id);
    else await state.db.ref("shop/" + state.uid + "/eq/" + slot).remove();
  }
  async function setCustomTitle(text) {
    await ready();
    if (!state.premium || !state.uid) throw new Error("Premium only");
    text = String(text || "").trim().slice(0, 24);
    if (text) await state.db.ref("shop/" + state.uid + "/ctitle").set(text);
    else await state.db.ref("shop/" + state.uid + "/ctitle").remove();
  }

  var CSS = "" +
    ".gp-badge{display:inline-flex;align-items:center;gap:2px;margin-left:5px;padding:0 6px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.04em;line-height:16px;vertical-align:middle;color:#3b2505;background:linear-gradient(135deg,#fff3b0,#f5c542 45%,#d99a12);box-shadow:0 0 6px rgba(245,197,66,.7);white-space:nowrap}" +
    ".gp-badge::before{content:'👑';font-size:10px}" +
    "html[data-gp-frame='pm-frame-royal'] [data-av-uid].gp-fr, [data-av-uid][data-gp-frame='pm-frame-royal']{box-shadow:0 0 0 2px #3b2505,0 0 0 5px #f5c542,0 0 0 7px #fff3b0,0 0 16px 6px rgba(245,197,66,.75)!important}" +
    "[data-av-uid][data-gp-frame='pm-frame-diamond']{box-shadow:0 0 0 2px #083344,0 0 0 5px #67e8f9,0 0 0 7px #e0f2fe,0 0 18px 6px rgba(103,232,249,.8)!important}" +
    "[data-av-uid][data-gp-frame='pm-pass-frame']{box-shadow:0 0 0 2px #4c0519,0 0 0 5px #fb7185,0 0 0 7px #fde68a,0 0 16px 6px rgba(251,113,133,.7)!important}" +
    "[data-av-uid][data-gp-outline='pm-out-neon']{outline:3px solid #22e6ff;outline-offset:3px;animation:gpPulse 1.4s ease-in-out infinite}" +
    "[data-av-uid][data-gp-outline='pm-out-gold']{outline:3px solid #fbbf24;outline-offset:3px;filter:drop-shadow(0 0 6px #f97316)}" +
    "[data-av-uid][data-gp-outline='pm-out-prism']{outline:3px solid #c084fc;outline-offset:3px;animation:gpPrism 3s linear infinite}" +
    "[data-av-uid][data-gp-outline='pm-pass-outline']{outline:3px dashed #fef08a;outline-offset:4px}" +
    "@keyframes gpPulse{50%{outline-color:#f0abfc;outline-offset:5px}}@keyframes gpPrism{50%{outline-color:#34d399}}" +
    ".gp-name-pm-name-aurora{background:linear-gradient(90deg,#22e6ff,#a855f7,#f472b6,#22e6ff);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:gpFlow 4s linear infinite;font-weight:800}" +
    ".gp-name-pm-name-royal{color:#ffd966!important;text-shadow:0 0 6px rgba(245,197,66,.9),0 1px 0 #7a5a16;font-weight:800}" +
    ".gp-name-pm-pass-name{color:#fde68a!important;text-shadow:0 0 8px #f59e0b;font-weight:800}" +
    "@keyframes gpFlow{to{background-position:300% 0}}" +
    ".gp-ctitle{display:inline-block;margin-left:5px;padding:0 6px;border-radius:6px;font-size:10px;font-weight:700;color:#fdf4ff;background:linear-gradient(135deg,#7c3aed,#db2777);vertical-align:middle}" +
    "html[data-gp-bg='pm-bg-galaxy'] body{background:radial-gradient(ellipse at 20% 10%,#3b0764 0%,transparent 55%),radial-gradient(ellipse at 80% 90%,#0c4a6e 0%,transparent 50%),#05030f!important}" +
    "html[data-gp-bg='pm-bg-gold'] body{background:radial-gradient(ellipse at 50% 0%,#3a2a05 0%,transparent 60%),linear-gradient(160deg,#0a0a0a,#1a1406)!important}" +
    "html[data-gp-bg='pm-pass-bg'] body{background:radial-gradient(ellipse at 70% 20%,#4a044e 0%,transparent 55%),radial-gradient(ellipse at 20% 80%,#1e1b4b 0%,transparent 55%),#070414!important}" +
    "html[data-gp-cursor] body,html[data-gp-cursor] body *{cursor:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cpath d='M3 2l3 23 6-7 5 8 4-2-5-8 10-1z' fill='%23f5c542' stroke='%233b2505' stroke-width='2' stroke-linejoin='round'/%3E%3C/svg%3E\") 3 3,auto!important}" +
    ".gp-ad{display:flex;align-items:center;gap:12px;margin:12px auto;padding:10px 14px;max-width:980px;border-radius:14px;border:1px solid rgba(245,197,66,.55);background:linear-gradient(135deg,rgba(59,37,5,.92),rgba(24,16,4,.92));color:#fff7d6;font:14px/1.35 system-ui,Segoe UI,Roboto,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25);position:relative;z-index:5;box-sizing:border-box}" +
    ".gp-ad .gp-ad-ic{font-size:26px;line-height:1}" +
    ".gp-ad .gp-ad-tx{flex:1;min-width:0}.gp-ad .gp-ad-tx b{color:#ffd966}" +
    ".gp-ad .gp-ad-tx small{display:block;opacity:.88;font-size:12px;margin-top:2px}" +
    ".gp-ad .gp-ad-list{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 0;padding:0;list-style:none;font-size:12.5px;line-height:1.35}" +
    ".gp-ad .gp-ad-list li{margin:0}" +
    ".gp-ad .gp-ad-list li::before{content:'✓ ';color:#ffd966;font-weight:800}" +
    ".gp-ad a.gp-ad-btn{flex:none;padding:8px 14px;border-radius:10px;font-weight:800;text-decoration:none;color:#3b2505;background:linear-gradient(135deg,#fff3b0,#f5c542 50%,#d99a12)}" +
    ".gp-ad .gp-ad-x{flex:none;background:none;border:0;color:#fff7d6;opacity:.6;font-size:16px;cursor:pointer}" +
    ".gp-ad.gp-member{border-color:rgba(103,232,249,.5);background:linear-gradient(135deg,rgba(8,51,68,.9),rgba(10,10,30,.9))}" +
    ".gp-banner-strip{height:54px;border-radius:10px;margin:6px 0;background-size:cover}" +
    ".gp-ban-pm-ban-sunset{background:linear-gradient(120deg,#f97316,#db2777,#7c3aed)}" +
    ".gp-ban-pm-ban-galaxy{background:radial-gradient(circle at 30% 40%,#a855f7,transparent 40%),radial-gradient(circle at 70% 60%,#22e6ff,transparent 40%),#05030f}" +
    ".gp-ban-pm-ban-gold{background:linear-gradient(120deg,#0a0a0a,#7a5a16,#f5c542,#0a0a0a)}" +
    ".gp-ban-pm-pass-banner{background:linear-gradient(120deg,#4c0519,#fb7185,#fde68a)}" +
    "#gp-live-ai{position:fixed;left:10px;bottom:10px;z-index:30;pointer-events:none;display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;font:700 11px/1.2 system-ui,Segoe UI,Roboto,sans-serif;letter-spacing:.04em;color:#ecfeff;background:rgba(6,24,32,.78);border:1px solid rgba(103,232,249,.7);box-shadow:0 2px 10px rgba(0,0,0,.35)}" +
    "#gp-live-ai::before{content:'';width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 6px #34d399}";
  function injectCss() {
    if (document.getElementById("gp-css")) return;
    var st = document.createElement("style"); st.id = "gp-css"; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function uidFromHref(h) { var m = /[?&]u=([^&#]+)/.exec(h || ""); return m ? decodeURIComponent(m[1]) : null; }
  function decoSibling(n) {
    if (!n || !n.classList) return false;
    return n.classList.contains("gp-badge") || n.classList.contains("gs-title") || n.classList.contains("gp-ctitle") || n.classList.contains("ptitle");
  }
  function badgesNear(el, u) {
    var found = [];
    var n = el.nextElementSibling;
    while (n && decoSibling(n)) {
      if (n.classList.contains("gp-badge")) {
        var forU = n.getAttribute("data-gp-for");
        if (!forU || forU === u) found.push(n);
      }
      n = n.nextElementSibling;
    }
    // A shop title can be inserted between the name and an earlier badge, or a badge can land inside the name.
    if (el.querySelectorAll) el.querySelectorAll(":scope > .gp-badge").forEach(function (b) {
      var forU = b.getAttribute("data-gp-for");
      if ((!forU || forU === u) && found.indexOf(b) < 0) found.push(b);
    });
    return found;
  }
  function badgeFor(el, u) {
    var badges = badgesNear(el, u);
    if (isPremiumUid(u)) {
      var keep = null;
      for (var i = 0; i < badges.length; i++) {
        if (badges[i].getAttribute("data-gp-for") === u) { keep = badges[i]; break; }
      }
      if (!keep && badges.length) keep = badges[0];
      badges.forEach(function (b) { if (b !== keep) b.remove(); });
      if (!keep) {
        keep = document.createElement("span"); keep.className = "gp-badge"; keep.textContent = "Premium"; keep.title = "Grok Games Premium supporter"; keep.setAttribute("data-gp-for", u);
        el.insertAdjacentElement("afterend", keep);
      } else if (keep.getAttribute("data-gp-for") !== u) keep.setAttribute("data-gp-for", u);
    } else {
      badges.forEach(function (b) { b.remove(); });
    }
    // custom title / premium title
    var t = null;
    if (isPremiumUid(u) && shopAll && shopAll[u]) {
      if (shopAll[u].ctitle) t = String(shopAll[u].ctitle).slice(0, 24);
      else { var pt = premEq(u, "ptitle"); if (pt) t = pt.label; }
    }
    var anchor = el.nextElementSibling && el.nextElementSibling.classList.contains("gp-badge") ? el.nextElementSibling : el;
    var tn = anchor.nextElementSibling;
    if (t) {
      if (!(tn && tn.classList && tn.classList.contains("gp-ctitle"))) { tn = document.createElement("span"); tn.className = "gp-ctitle"; anchor.insertAdjacentElement("afterend", tn); }
      if (tn.textContent !== t) tn.textContent = t;
    } else if (tn && tn.classList && tn.classList.contains("gp-ctitle")) tn.remove();
  }
  function decorate() {
    if (IS_BOSS) return;
    injectCss();
    // avatars: frames + outlines
    document.querySelectorAll("[data-av-uid]").forEach(function (el) {
      var u = el.getAttribute("data-av-uid");
      var fr = premEq(u, "frame"), ol = premEq(u, "outline");
      if (fr) el.setAttribute("data-gp-frame", fr.id); else el.removeAttribute("data-gp-frame");
      if (ol) el.setAttribute("data-gp-outline", ol.id); else el.removeAttribute("data-gp-outline");
    });
    // names in links to profiles (hub online list, leaderboards, friends)
    document.querySelectorAll('a[href*="u="]').forEach(function (a) {
      var u = uidFromHref(a.getAttribute("href")); if (!u) return;
      var nm = a.classList.contains("nm") ? a : a.querySelector(".nm");
      if (!nm) return;
      badgeFor(nm, u);
      var nc = premEq(u, "name");
      ["pm-name-aurora", "pm-name-royal", "pm-pass-name"].forEach(function (id) { nm.classList.toggle("gp-name-" + id, !!nc && nc.id === id); });
    });
    // own name on hub card
    var me = document.querySelector(".mc-name");
    if (me && state.uid) {
      badgeFor(me, state.uid);
      var nc2 = premEq(state.uid, "name");
      ["pm-name-aurora", "pm-name-royal", "pm-pass-name"].forEach(function (id) { me.classList.toggle("gp-name-" + id, !!nc2 && nc2.id === id); });
    }
    // chat messages with author uid
    document.querySelectorAll("[data-uid][data-gp-name], .msg [data-uid], .m-name[data-uid], .chat-name[data-uid]").forEach(function (el) {
      var u = el.getAttribute("data-uid"); if (u) badgeFor(el, u);
    });
    // Keep a single Premium badge per name, even if a title or other chip sits between duplicates.
    var seenBadge = {};
    document.querySelectorAll(".gp-badge").forEach(function (b) {
      var host = b.parentElement;
      if (!host) return;
      var key = (b.getAttribute("data-gp-for") || "") + "@" + (host.getAttribute("data-gp-host") || "");
      if (!host.__gpBadgeSeen) host.__gpBadgeSeen = {};
      var id = b.getAttribute("data-gp-for") || "anon";
      if (host.__gpBadgeSeen[id]) b.remove();
      else host.__gpBadgeSeen[id] = true;
    });
    document.querySelectorAll(".gp-badge").forEach(function (b) {
      if (b.parentElement) b.parentElement.__gpBadgeSeen = null;
    });
    ads();
    profileExtras();
  }
  var dq = false;
  function scheduleDecorate() { if (dq) return; dq = true; setTimeout(function () { dq = false; decorate(); }, 200); }

  function applyCosmetics() {
    if (IS_BOSS) return;
    injectCss();
    var root = document.documentElement;
    var bg = state.uid && premEq(state.uid, "hubbg");
    var onHub = !/\/games\//.test(PATH);
    if (bg && onHub) root.setAttribute("data-gp-bg", bg.id); else root.removeAttribute("data-gp-bg");
    var cu = state.uid && premEq(state.uid, "cursor");
    if (cu) root.setAttribute("data-gp-cursor", cu.id); else root.removeAttribute("data-gp-cursor");
  }
  var API_BOT_GAMES = { impostor:1, chess:1, casino:1, uno:1, "tour-sim":1, "city-sim":1, tankio:1, holeio:1, pong:1, slitherio:1, hillio:1, deeeepio:1, "roast-battles":1, "grok-asylum":1, "mlb-gm":1 };
  function liveAi() {
    var g = (PATH.match(/\/games\/([a-z0-9-]+)/) || [])[1] || "";
    var show = !IS_BOSS && state.known && state.premium && !!API_BOT_GAMES[g];
    var el = document.getElementById("gp-live-ai");
    if (!show) { if (el) el.remove(); return; }
    if (!el) {
      injectCss();
      el = document.createElement("div");
      el.id = "gp-live-ai";
      el.textContent = "Live AI";
      el.setAttribute("aria-label", "Live AI bots are on");
      document.body.appendChild(el);
    }
  }
  function applyAll() { applyCosmetics(); scheduleDecorate(); gateGrokChat(); gateMessages(); liveAi(); }

  // ---------- ads ----------
  var BENEFITS = "Crown supporter badge · Exclusive cosmetics · Premium Season Pass track · Profile extras (custom title, profile banner, avatar outlines) · Grok chat · Messages · API bots in every game · $5 one-time";
  var BENEFIT_ITEMS = [
    "Crown supporter badge",
    "Exclusive cosmetics",
    "Premium Season Pass track",
    "Profile extras (custom title, profile banner, avatar outlines)",
    "Grok chat",
    "Messages",
    "API bots in every game",
    "$5 one-time"
  ];
  function benefitListHtml() {
    return '<ul class="gp-ad-list">' + BENEFIT_ITEMS.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
  }
  function adDismissed() { try { return sessionStorage.getItem("gp_ad_hide") === "1"; } catch (e) { return false; } }
  function makeAd() {
    var d = document.createElement("div");
    d.className = "gp-ad";
    d.id = "gp-ad";
    d.innerHTML = '<span class="gp-ad-ic">👑</span><div class="gp-ad-tx"><b>Grok Games Premium — $5 one-time</b>' + benefitListHtml() + '</div><a class="gp-ad-btn" href="' + pageUrl("games/premium/index.html") + '">See Premium</a><button type="button" class="gp-ad-x" title="Hide for now" aria-label="Hide Premium ad">✕</button>';
    d.querySelector(".gp-ad-x").onclick = function () { try { sessionStorage.setItem("gp_ad_hide", "1"); } catch (e) {} d.remove(); };
    return d;
  }
  function visible(el) { return el && el.offsetParent !== null && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden"; }
  function adSpot() {
    // returns {parent, before} or null. Only menus / lobbies / hub panels, never during gameplay.
    if (IS_BOSS || /\/games\/premium\//.test(PATH)) return null;
    var g = (PATH.match(/\/games\/([a-z0-9-]+)/) || [])[1] || "";
    if (!g) {
      var hub = document.getElementById("hublogo") || document.querySelector("main") || document.querySelector(".games");
      if (hub && visible(hub)) return { parent: hub.parentElement, before: hub };
      var foot = document.getElementById("foot");
      if (foot && visible(foot)) return { parent: foot.parentElement, before: foot };
      return null;
    }
    if (g === "pass" || g === "leaderboard" || g === "friends" || g === "messages") {
      var h = document.querySelector("h1");
      if (h && h.parentElement) return { parent: h.parentElement, before: h.nextSibling };
      return { parent: document.body, before: document.body.firstChild };
    }
    if (g === "fake-grok") return null; // chat page has its own upsell
    // game pages: only if a menu/lobby/overlay is showing
    var cands = document.querySelectorAll('[id*="menu" i],[id*="lobby" i],[id*="overlay" i],[id*="start" i],[class*="menu" i],[class*="lobby" i],[id*="over" i],[id="ov"]');
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (!visible(c)) continue;
      var r = c.getBoundingClientRect();
      if (r.width < 200 || r.height < 120) continue;
      var host = c.querySelector(".menu, .card, .panel, .box") || c;
      return { parent: host, before: null, append: true };
    }
    return null;
  }
  function ads() {
    if (!state.known || IS_BOSS) return;
    var existing = document.getElementById("gp-ad");
    // Premium members already have it, so they should not see the Premium ads.
    if (state.premium || adDismissed()) { if (existing) existing.remove(); return; }
    var spot = adSpot();
    if (!spot) { if (existing) existing.remove(); return; }
    if (existing && existing.className.indexOf("gp-member") >= 0) { existing.remove(); existing = null; }
    if (!existing) existing = makeAd();
    if (spot.append) { if (existing.parentElement !== spot.parent) spot.parent.appendChild(existing); }
    else if (existing.parentElement !== spot.parent || existing.nextSibling !== spot.before) spot.parent.insertBefore(existing, spot.before);
  }

  // ---------- profile extras (friends profile page) ----------
  function profileExtras() {
    if (!/\/games\/friends\//.test(PATH) || !state.uid) return;
    var u = uidFromHref(location.search) || state.uid;
    var host = document.querySelector("main") || document.body;
    var box = document.getElementById("gp-prof");
    var ban = premEq(u, "banner");
    if (!ban && u !== state.uid) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement("div"); box.id = "gp-prof"; var h = host.querySelector("h1"); if (h) h.insertAdjacentElement("afterend", box); else host.insertBefore(box, host.firstChild); }
    var html = ban ? '<div class="gp-banner-strip gp-ban-' + ban.id + '" title="' + ban.name + '"></div>' : "";
    if (box.getAttribute("data-h") !== html) { box.innerHTML = html; box.setAttribute("data-h", html); }
  }

  // ---------- Grok chat gate ----------
  function gateGrokChat() {
    if (!/\/games\/fake-grok\//.test(PATH)) return;
    var gate = document.getElementById("gp-chat-gate");
    if (state.known && !state.premium) {
      if (!gate) {
        injectCss();
        gate = document.createElement("div");
        gate.id = "gp-chat-gate";
        gate.style.cssText = "position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(5,3,15,.86);backdrop-filter:blur(4px);padding:20px";
        document.body.appendChild(gate);
      }
      var pend = state.pending;
      gate.innerHTML = '<div style="max-width:520px;background:#120c1f;border:1px solid #f5c542;border-radius:18px;padding:26px;color:#fff7d6;font:15px/1.5 system-ui,sans-serif;text-align:center">' +
        '<div style="font-size:44px">👑</div><h2 style="margin:6px 0 8px;color:#ffd966">Grok chat is a Premium feature</h2>' +
        '<p style="margin:0 0 10px">Get <b>Grok Games Premium</b> ($5 one-time) to chat with Grok, plus:</p>' +
        '<p style="margin:0 0 14px;font-size:13px;opacity:.9">' + BENEFITS + '</p>' +
        (pend ? '<p style="color:#fde68a"><b>Your Premium purchase is pending.</b> Pay James to get Premium — he approves it in Boss mode.</p>' : '') +
        '<a href="' + pageUrl("games/premium/index.html") + '" style="display:inline-block;padding:10px 18px;border-radius:10px;font-weight:800;text-decoration:none;color:#3b2505;background:linear-gradient(135deg,#fff3b0,#f5c542 50%,#d99a12)">' + (pend ? "View pending purchase" : "Get Premium — $5") + '</a> ' +
        '<a href="' + pageUrl("") + '" style="display:inline-block;margin-left:8px;padding:10px 18px;border-radius:10px;text-decoration:none;color:#fff7d6;border:1px solid #f5c542">Back to Hub</a></div>';
      gate.style.display = "flex";
    } else if (gate) gate.style.display = "none";
  }


  // ---------- Messages gate (premium only) ----------
  function gateMessages() {
    if (!/\/games\/messages\//.test(PATH)) return;
    var gate = document.getElementById("gp-msg-gate");
    if (state.known && !state.premium) {
      if (!gate) {
        injectCss();
        gate = document.createElement("div");
        gate.id = "gp-msg-gate";
        gate.style.cssText = "position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(5,3,15,.88);backdrop-filter:blur(4px);padding:20px";
        document.body.appendChild(gate);
      }
      var pend = state.pending;
      gate.innerHTML = '<div style="max-width:520px;background:#120c1f;border:1px solid #f5c542;border-radius:18px;padding:26px;color:#fff7d6;font:15px/1.5 system-ui,sans-serif;text-align:center">' +
        '<div style="font-size:44px">👑</div><h2 style="margin:6px 0 8px;color:#ffd966">Messages is a Premium feature</h2>' +
        '<p style="margin:0 0 10px">Get <b>Grok Games Premium</b> ($5 one-time) to send and read messages, plus:</p>' +
        '<p style="margin:0 0 14px;font-size:13px;opacity:.9">' + BENEFITS + '</p>' +
        (pend ? '<p style="color:#fde68a"><b>Your Premium purchase is pending.</b> Pay James to get Premium — he approves it in Boss mode.</p>' : '') +
        '<a href="' + pageUrl("games/premium/index.html") + '" style="display:inline-block;padding:10px 18px;border-radius:10px;font-weight:800;text-decoration:none;color:#3b2505;background:linear-gradient(135deg,#fff3b0,#f5c542 50%,#d99a12)">' + (pend ? "View pending purchase" : "Get Premium — $5") + '</a> ' +
        '<a href="' + pageUrl("") + '" style="display:inline-block;margin-left:8px;padding:10px 18px;border-radius:10px;text-decoration:none;color:#fff7d6;border:1px solid #f5c542">Back to Hub</a></div>';
      gate.style.display = "flex";
    } else if (gate) gate.style.display = "none";
  }

  window.GrokPremium = {
    ready: ready, isPremium: isPremium, isPremiumUid: isPremiumUid, known: function () { return state.known; },
    pending: function () { return state.pending; }, uid: function () { return state.uid; },
    on: function (f) { subs.push(f); if (state.known) try { f(state.premium); } catch (e) {} },
    requestBuy: requestBuy, idToken: idToken, askBot: askBot, botsOn: botsOn, chatReply: chatReply, advice: advice, adviceWords: adviceWords,
    cleanLine: cleanLine, COSMETICS: COSMETICS, equipPrem: equipPrem, setCustomTitle: setCustomTitle, premEq: premEq,
    customTitle: function () { return shopAll && state.uid && shopAll[state.uid] ? shopAll[state.uid].ctitle || "" : ""; },
    db: function () { return state.db; }, refresh: function () { applyAll(); }
  };

  function boot() {
    injectCss();
    ready().then(function () { bindShopAll(); applyAll(); });
    new MutationObserver(scheduleDecorate).observe(document.documentElement, { childList: true, subtree: true });
    setInterval(function () { if (document.visibilityState !== "hidden") { ads(); } }, 2500);
  }
  if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);
})();

/* ---- v2.4.144: API bot decision helpers (premium only). Each falls back to the game's regular bot on any failure. ---- */
(function () {
  var GP = window.GrokPremium;
  function parseJson(s) {
    if (!s) return null;
    var m = String(s).match(/\{[\s\S]*\}/);
    if (!m) return null;
    try { return JSON.parse(m[0]); } catch (e) { return null; }
  }
  // UNO
  window.gpUnoDecide = async function (g, pi, base) {
    try {
      var p = g.players[pi];
      var list = playableList(g, pi);
      var hand = p.hand.map(function (c) { return c.c + c.v + "#" + c.id; }).join(" ");
      var play = list.map(function (c) { return c.c + c.v + "#" + c.id; }).join(" ");
      var others = g.players.map(function (q, i) { return i === pi ? null : q.name + ":" + q.hand.length; }).filter(Boolean).join(", ");
      var prompt = "You are an expert UNO bot. Your hand: " + hand + ". Playable now: " + (play || "none") + ". Top color: " + g.color + ". Direction: " + (g.dir || 1) + ". Pending draw: " + (g.pending || 0) + ". Already drew this turn: " + !!g.drawn + ". Other players' card counts: " + others + ". " +
        "Choose the best move. Reply only JSON: {\"play\":\"<card id number>\"} or {\"draw\":true} or {\"pass\":true}. If the card is wild add \"color\" as R, Y, G or B.";
      var j = parseJson(await GP.askBot("uno", prompt, { timeout: 7000 }));
      if (!j) return null;
      if (j.draw && (!list.length || g.pending > 0)) return { t: "draw", uno: false };
      if (j.pass && g.drawn) return { t: "pass" };
      if (j.play != null) {
        var id = +j.play;
        var c = list.filter(function (x) { return x.id === id; })[0];
        if (!c) return null;
        var col = isWild(c) ? ("RYGB".indexOf(j.color) >= 0 && j.color ? j.color : (base && base.color) || bestColor(p, c.id)) : undefined;
        return { t: "play", id: c.id, color: col, uno: p.hand.length === 2 };
      }
    } catch (e) {}
    return null;
  };
  // Poker
  window.gpPokerDecide = async function (p, base) {
    try {
      var l = legalFor(p);
      var names = players.map(function (q) { return q.name + (q.folded ? "(folded)" : "") + " stack " + q.stack + (q.bet ? " bet " + q.bet : ""); }).join("; ");
      var prompt = "You are an expert Texas Hold'em bot. Your hole cards: " + p.hole.map(function (c) { return typeof c === "string" ? c : (c.r || c.rank || "") + (c.s || c.suit || ""); }).join(" ") + ". Board: " + (board.map(function (c) { return typeof c === "string" ? c : (c.r || c.rank || "") + (c.s || c.suit || ""); }).join(" ") || "none") + ". Street: " + street + ". Pot: " + potSize() + ". To call: " + l.callAmt + ". Your stack: " + p.stack + ". Players: " + names + ". Legal: " +
        [l.fold && "fold", l.check && "check", l.call && "call", l.bet && "bet", l.raise && "raise", l.allin && "allin"].filter(Boolean).join(", ") + ". Raise/bet to between " + l.minTo + " and " + l.maxTo + ". Reply only JSON: {\"action\":\"fold|check|call|bet|raise|allin\",\"to\":number}.";
      var j = parseJson(await GP.askBot("poker", prompt, { timeout: 8000 }));
      if (!j || !j.action) return null;
      var a = String(j.action).toLowerCase();
      if (a === "fold" && l.fold) return { type: "fold" };
      if (a === "check" && l.check) return { type: "check" };
      if (a === "call" && l.call) return { type: "call" };
      if ((a === "bet" && l.bet) || (a === "raise" && l.raise)) return { type: a, target: Math.max(l.minTo, Math.min(l.maxTo, Math.round(+j.to) || l.minTo)) };
      if ((a === "bet" || a === "raise") && (l.bet || l.raise)) return { type: l.bet ? "bet" : "raise", target: Math.max(l.minTo, Math.min(l.maxTo, Math.round(+j.to) || l.minTo)) };
      if (a === "allin" && l.allin) return { type: "allin" };
    } catch (e) {}
    return null;
  };
  // Chess
  function alg(i) { return "abcdefgh"[i & 7] + (8 - (i >> 4)); }
  window.gpChessMove = async function (G, E) {
    try {
      var legal = E.legal(G.st);
      if (!legal.length) return null;
      var list = legal.map(function (m) { return alg(m.from) + alg(m.to) + (m.promo ? String(m.promo).toLowerCase() : ""); });
      var hist = (G.moves || []).slice(-20).map(function (m) { return typeof m === "string" ? m : (m.san || ""); }).join(" ");
      var prompt = "You are a strong chess engine playing " + (G.botColor === "w" ? "White" : "Black") + ". Recent moves: " + (hist || "none") + ". Board (FEN-like rows from rank 8): " + boardText(G.st) + ". Legal moves: " + list.join(" ") + ". Pick the best move. Reply with only that move in coordinate form, e.g. e2e4.";
      var r = await GP.askBot("chess", prompt, { timeout: 9000 });
      var m = r && String(r).toLowerCase().match(/[a-h][1-8][a-h][1-8][qrbn]?/);
      if (!m) return null;
      var idx = list.indexOf(m[0]);
      if (idx < 0) idx = list.indexOf(m[0].slice(0, 4));
      return idx >= 0 ? legal[idx] : null;
    } catch (e) { return null; }
  };
  function boardText(st) {
    try {
      var b = st.b || st.board; if (!b) return "";
      var out = [];
      for (var r = 7; r >= 0; r--) { var row = ""; for (var f = 0; f < 8; f++) { var pc = b[r * 16 + f]; row += pc ? (typeof pc === "string" ? pc : (pc.type || "?")) : "."; } out.push(row); }
      return out.join("/");
    } catch (e) { return ""; }
  }
  // Impostor
  function impContext(id) {
    var names = plist().map(function (p) { return p.name + (alive().includes(p.id) ? "" : " (out)"); }).join(", ");
    var clues = (S.clues || []).map(function (c) { return (P(c.by) ? P(c.by).name : "?") + ": " + (c.skip ? "(skip)" : c.text); }).join("; ");
    var chat = (S.chat || []).slice(-12).map(function (m) { return (m.name || "") + ": " + (m.text || ""); }).join(" | ");
    var role = isImp(id) ? "You are the Impostor and do NOT know the secret word. Blend in." : "You are Crew. The secret word is '" + S.word + "'.";
    return "Players: " + names + ". " + role + " Clues so far: " + (clues || "none") + ". Recent chat: " + (chat || "none") + ".";
  }
  window.gpImpClue = async function (id, fallback) {
    try {
      if (S.phase !== "clue" || currentTurnId() !== id) return;
      var r = await GP.askBot("impostor", "You are " + P(id).name + " playing Impostor (word deduction). " + impContext(id) + " Give your one-word or short clue (max 3 words, never say the secret word, don't repeat a clue). Reply with only the clue.", { timeout: 8000 });
      if (S.phase !== "clue" || currentTurnId() !== id) return;
      var clue = GP.cleanLine(r, 30).replace(/[.!]+$/, "");
      if (clue && !submitClue(id, clue)) return;
    } catch (e) {}
    fallback();
  };
  window.gpImpVote = async function (id, fallback) {
    try {
      if (S.phase !== "vote" || (S.votes && S.votes[id]) || !alive().includes(id)) return;
      var opts = alive().filter(function (x) { return x !== id; });
      var r = await GP.askBot("impostor", "You are " + P(id).name + " playing Impostor. " + impContext(id) + " Vote for who you think is the Impostor. Options: " + opts.map(function (x) { return P(x).name; }).join(", ") + ", or skip. Reply with only the name.", { timeout: 9000 });
      if (S.phase !== "vote" || (S.votes && S.votes[id])) return;
      if (r) {
        var low = String(r).toLowerCase();
        var hit = opts.filter(function (x) { return P(x).name && low.indexOf(String(P(x).name).toLowerCase()) >= 0; })[0];
        if (hit || /skip/.test(low)) { S.votes = S.votes || {}; S.votes[id] = hit || "skip"; publish(); return; }
      }
    } catch (e) {}
    fallback();
  };
})();

/* ---- v2.4.144: real-time games. Premium bots ask the API for a strategy every ~12s and steer by it between updates. ---- */
(function () {
  var GP = window.GrokPremium;
  function ang(dx, dy) { return Math.atan2(dy, dx); }
  function turnToward(cur, want, k) { var d = want - cur; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return cur + d * k; }
  function nearest(list, b, pred) { var best = null, bd = 1e9; for (var i = 0; i < list.length; i++) { var o = list[i]; if (o === b || o.dead || o.gone) continue; if (pred && !pred(o)) continue; var d = Math.hypot(o.x - b.x, o.y - b.y); if (d < bd) { bd = d; best = o; } } return best; }
  // Slither.io
  // Slither keeps its state inside a closure, so the game passes it in.
  window.gpSlither = function (b, snakes, foods, me) {
    if (!GP.botsOn() || !b || b.dead || !snakes) return;
    GP.adviceWords("slither", "hunt, farm, flee");
    var a = GP.advice("slither", function () {
      if (typeof me === "undefined" || !me) return "";
      var near = snakes.filter(function (s) { return s !== b && !s.dead; }).length;
      return "Bot length " + Math.round(b.len || b.length || 0) + ", player length " + Math.round(me.len || me.length || 0) + ", nearby snakes " + near + ". hunt = chase smaller snakes, farm = eat food, flee = avoid bigger snakes.";
    }, 12000);
    if (!a) return;
    var t = null;
    if (a === "hunt") t = nearest(snakes, b, function (o) { return (o.len || o.length || 0) < (b.len || b.length || 0) * 0.9; });
    else if (a === "flee") { var big = nearest(snakes, b, function (o) { return (o.len || o.length || 0) > (b.len || b.length || 0) * 1.1; }); if (big && Math.hypot(big.x - b.x, big.y - b.y) < 400) { b.ta = ang(big.x - b.x, big.y - b.y) + Math.PI; return; } }
    else if (a === "farm" && typeof foods !== "undefined") t = nearest(foods, b);
    if (t && typeof b.ta === "number") b.ta = turnToward(b.ta, ang(t.x - b.x, t.y - b.y), 0.35);
  };
  // Hole.io
  window.gpHole = function (h) {
    if (!GP.botsOn() || !h || !h.ai) return;
    GP.adviceWords("holeio", "hunt, farm, flee");
    var a = GP.advice("holeio", function () {
      var hs = (typeof holes !== "undefined") ? holes : [];
      return "Bot hole radius " + Math.round(h.r) + ". Other holes: " + hs.filter(function (o) { return o !== h && !o.dead; }).map(function (o) { return Math.round(o.r); }).slice(0, 8).join(", ") + ". hunt = chase smaller holes, farm = eat objects, flee = avoid bigger holes.";
    }, 12000);
    if (!a || typeof holes === "undefined") return;
    if (a === "hunt") { var s = nearest(holes, h, function (o) { return o.r < h.r * 0.9; }); if (s) { h.ai.tx = s.x; h.ai.ty = s.y; } }
    else if (a === "flee") { var big = nearest(holes, h, function (o) { return o.r > h.r * 1.15; }); if (big && Math.hypot(big.x - h.x, big.y - h.y) < 500) { h.ai.tx = h.x - (big.x - h.x); h.ai.ty = h.y - (big.y - h.y); } }
  };
  // Deeeep.io
  window.gpDeep = function (b) {
    if (!GP.botsOn() || !b || b.dead) return;
    GP.adviceWords("deeeep", "hunt, farm, flee");
    var a = GP.advice("deeeep", function () {
      var an = (typeof animals !== "undefined") ? animals : [];
      return "Bot tier " + (b.tier || 1) + ". Nearby animals: " + an.filter(function (o) { return o !== b && !o.dead; }).length + ". hunt = chase weaker animals, farm = eat food, flee = avoid stronger animals.";
    }, 12000);
    if (!a || typeof animals === "undefined" || typeof b.ta !== "number") return;
    var size = function (o) { return o.tier || o.size || o.r || 1; };
    if (a === "hunt") { var p = nearest(animals, b, function (o) { return size(o) <= size(b); }); if (p) b.ta = turnToward(b.ta, ang(p.x - b.x, p.y - b.y), 0.35); }
    else if (a === "flee") { var big = nearest(animals, b, function (o) { return size(o) > size(b); }); if (big && Math.hypot(big.x - b.x, big.y - b.y) < 500) b.ta = ang(b.x - big.x, b.y - big.y); }
  };
  // Tank.io
  window.gpTank = function (t, input) {
    if (!GP.botsOn() || !t || !input || t.dead) return input;
    GP.adviceWords("tankio", "attack, farm, defend");
    var a = GP.advice("tankio", function () {
      return "Tank bot score " + Math.round(t.score || 0) + ", health " + Math.round(t.hp || 0) + ". attack = push toward the nearest enemy, farm = collect shapes, defend = keep distance and dodge.";
    }, 12000);
    if (!a) return input;
    var list = [];
    try { if (typeof bots !== "undefined") list = Object.values(bots); if (typeof my !== "undefined" && my) list.push(my); } catch (e) {}
    if (a === "attack" && list.length) {
      var e = nearest(list, t);
      if (e) { var dx = e.x - t.x, dy = e.y - t.y, d = Math.hypot(dx, dy) || 1; if (d > 150) { input.mx = input.mx * 0.4 + dx / d * 0.6; input.my = input.my * 0.4 + dy / d * 0.6; } }
    } else if (a === "defend" && list.length) {
      var e2 = nearest(list, t);
      if (e2 && Math.hypot(e2.x - t.x, e2.y - t.y) < 260) { var dx2 = t.x - e2.x, dy2 = t.y - e2.y, d2 = Math.hypot(dx2, dy2) || 1; input.mx = dx2 / d2; input.my = dy2 / d2; }
    }
    return input;
  };
  // Hill.io
  window.gpHill = function (f) {
    if (!GP.botsOn() || !f || f.dead || !f.ai) return;
    GP.adviceWords("hillio", "attack, defend, flee");
    var a = GP.advice("hillio", function () { return "Hill fighter bot. attack = go after the nearest fighter, defend = hold the hill, flee = retreat when hurt."; }, 12000);
    if (a) f.ai.gpMode = a;
  };
  // Pong
  window.gpPong = function (G) {
    if (!GP.botsOn() || !G) return 1;
    GP.adviceWords("pong", "attack, defend");
    var a = GP.advice("pong", function () { return "Pong CPU. Score CPU " + G.s2 + " vs player " + G.s1 + ". attack = aim returns to beat the player, defend = play safe and steady."; }, 12000);
    G.gpAim = a;
    return a === "attack" ? 0.55 : 1;
  };
  // City Sim duel
  window.gpDuel = function () {
    if (!GP.botsOn()) return null;
    GP.adviceWords("duel", "attack, defend, flee");
    return GP.advice("duel", function () { return "City Sim duel CPU fighting the player. attack = close in and strike, defend = keep distance and block, flee = back off to heal."; }, 12000);
  };
  // Tour Sim CPU golfers
  // Grok Asylum hunters
  window.gpAsylum = function () {
    if (!GP.botsOn()) return 1;
    GP.adviceWords("asylum", "attack, hunt, defend");
    var a = GP.advice("asylum", function () { return "Asylum hunters stalking the player. attack = press the chase, hunt = search carefully, defend = hang back on patrol."; }, 14000);
    if (a === "attack") return 1.08;
    if (a === "defend") return 0.94;
    return 1;
  };
  // MLB GM opposing clubs
  window.gpMlb = function () {
    if (!GP.botsOn()) return 0;
    GP.adviceWords("mlb", "attack, defend, rebuild");
    var a = GP.advice("mlb", function () { return "MLB GM rival clubs deciding trades. attack = demand more value, defend = be flexible, rebuild = favor younger players."; }, 20000);
    if (a === "attack") return 0.04;
    if (a === "defend") return -0.03;
    return 0;
  };
  window.gpTour = function () {
    if (!GP.botsOn()) return null;
    GP.adviceWords("tour", "attack, defend");
    return GP.advice("tour", function () { return "Tour Sim CPU golfers. attack = play aggressively for birdies, defend = play safe for par."; }, 15000);
  };
})();
