/* Grok Games XP Shop (v2.4.29). Catalog, ownership in RTDB shop/<uid>, spending from Season XP pass/<uid>.xp.
   Exposes window.GrokShop: ready(), get() -> {owned, eq}, equip(slot,id), buy(id), on(cb), ITEMS, styleFor(uid). */
(function () {
  if (window.GrokShop) return;
  var ITEMS = [
    // Account: name colors
    { id: "nc-gold", cat: "account", slot: "name", name: "Gold Name", price: 500, c: "#f5c542" },
    { id: "nc-cyan", cat: "account", slot: "name", name: "Neon Cyan Name", price: 500, c: "#22e6ff" },
    { id: "nc-crimson", cat: "account", slot: "name", name: "Crimson Name", price: 750, c: "#ef3b4c" },
    { id: "nc-emerald", cat: "account", slot: "name", name: "Emerald Name", price: 750, c: "#2fd67b" },
    { id: "nc-purple", cat: "account", slot: "name", name: "Royal Purple Name", price: 1000, c: "#a855f7" },
    { id: "nc-rainbow", cat: "account", slot: "name", name: "Rainbow Name", price: 2500, c: "rainbow" },
    // Account: titles
    { id: "tt-pro", cat: "account", slot: "title", name: "Pro", price: 500, label: "Pro" },
    { id: "tt-highroller", cat: "account", slot: "title", name: "High Roller", price: 1000, label: "High Roller" },
    { id: "tt-koth", cat: "account", slot: "title", name: "King of the Hill", price: 1000, label: "King of the Hill" },
    { id: "tt-citylegend", cat: "account", slot: "title", name: "City Legend", price: 1500, label: "City Legend" },
    { id: "tt-vip", cat: "account", slot: "title", name: "VIP", price: 2000, label: "VIP" },
    { id: "tt-og", cat: "account", slot: "title", name: "OG", price: 3000, label: "OG" },
    // Account: hub accents
    { id: "ac-default", cat: "account", slot: "accent", name: "Default Light Blue", price: 0, c: "#4FC3F7", free: true },
    { id: "ac-cyan", cat: "account", slot: "accent", name: "Cyber Cyan", price: 800, c: "#00E5FF" },
    { id: "ac-crimson", cat: "account", slot: "accent", name: "Crimson Stealth", price: 800, c: "#FF3B5C" },
    { id: "ac-emerald", cat: "account", slot: "accent", name: "Emerald Arcade", price: 800, c: "#2FE08A" },
    { id: "ac-gold", cat: "account", slot: "accent", name: "Royal Gold", price: 1200, c: "#F5C542" },
    { id: "ac-violet", cat: "account", slot: "accent", name: "Synthwave Violet", price: 1200, c: "#B26BFF" },
    // Casino
    { id: "cf-emerald", cat: "casino", slot: "felt", name: "Classic Emerald Felt", price: 0, c: "#0f6b4a", free: true },
    { id: "cf-navy", cat: "casino", slot: "felt", name: "Midnight Navy Felt", price: 600, c: "#142a55" },
    { id: "cf-crimson", cat: "casino", slot: "felt", name: "Royal Crimson Felt", price: 900, c: "#6e1424" },
    { id: "cf-gold", cat: "casino", slot: "felt", name: "VIP Gold Felt", price: 1500, c: "#7a5a16" },
    { id: "cb-carbon", cat: "casino", slot: "back", name: "Carbon Blue Card Back", price: 0, c: "#123a5c", free: true },
    { id: "cb-gold", cat: "casino", slot: "back", name: "Gold Foil Card Back", price: 800, c: "#c9a13b" },
    { id: "cb-synth", cat: "casino", slot: "back", name: "Neon Synth Card Back", price: 1000, c: "#b026ff" },
    // Tank.io
    { id: "ts-cyan", cat: "tankio", slot: "tankskin", name: "Neon Cyan Tank", price: 600, c: "#22e6ff" },
    { id: "ts-red", cat: "tankio", slot: "tankskin", name: "Obsidian Red Tank", price: 1000, c: "#8b1020" },
    { id: "ts-gold", cat: "tankio", slot: "tankskin", name: "Gold Chrome Tank", price: 1200, c: "#e8c04a" },
    { id: "tb-plasma", cat: "tankio", slot: "tanktrail", name: "Plasma Blue Bullets", price: 800, c: "#3aa0ff" },
    { id: "tb-gold", cat: "tankio", slot: "tanktrail", name: "Gold Spark Bullets", price: 1200, c: "#ffd24a" },
    // Hill.io
    { id: "ha-gold", cat: "hillio", slot: "hillaura", name: "Gold Aura Ring", price: 800, c: "#f5c542" },
    { id: "ha-crimson", cat: "hillio", slot: "hillaura", name: "Crimson Aura Ring", price: 800, c: "#ef3b4c" },
    { id: "ha-purple", cat: "hillio", slot: "hillaura", name: "Neon Purple Aura Ring", price: 1000, c: "#b026ff" },
    { id: "hk-gold", cat: "hillio", slot: "hillko", name: "Gold Confetti KO Burst", price: 1000, c: "#f5c542" },
    { id: "hk-plasma", cat: "hillio", slot: "hillko", name: "Neon Plasma KO Burst", price: 1200, c: "#22e6ff" },
    // City Sim
    // Hill.io fighters (v2.4.30)
    { id: "hf-neko", cat: "hillio", slot: "hillfighter", name: "Neko Fighter", price: 400, c: "#2b2b33", unlock: true },
    { id: "hf-scrap", cat: "hillio", slot: "hillfighter", name: "Scrapper Fighter", price: 600, c: "#7a7f87", unlock: true },
    { id: "hf-pirate", cat: "hillio", slot: "hillfighter", name: "Redbeard Fighter", price: 800, c: "#8e0b0b", unlock: true },
    { id: "hf-cave", cat: "hillio", slot: "hillfighter", name: "Grug Fighter", price: 1000, c: "#8a5a2b", unlock: true },
    { id: "hf-knight", cat: "hillio", slot: "hillfighter", name: "Sir Clank Fighter", price: 1500, c: "#9aa3ac", unlock: true },
    { id: "hf-viking", cat: "hillio", slot: "hillfighter", name: "Bjorn Fighter", price: 1200, c: "#8d949e", unlock: true },
    { id: "hf-blight", cat: "hillio", slot: "hillfighter", name: "Dr. Blight Fighter", price: 1600, c: "#2d3a2a", unlock: true },
    { id: "hf-butcher", cat: "hillio", slot: "hillfighter", name: "Cleaver Fighter", price: 2000, c: "#d9c9b0", unlock: true },
    // City Sim weapons (v2.4.30)
    { id: "cw-dock45", cat: "citysim", slot: "cityweapon", name: "Heavy Pistol", price: 300, c: "#334155", unlock: true },
    { id: "cw-quaywheel", cat: "citysim", slot: "cityweapon", name: "Revolver", price: 400, c: "#475569", unlock: true },
    { id: "cw-cinder", cat: "citysim", slot: "cityweapon", name: "Machine Pistol", price: 500, c: "#3f4a5a", unlock: true },
    { id: "cw-pier", cat: "citysim", slot: "cityweapon", name: "Machine Gun", price: 600, c: "#374151", unlock: true },
    { id: "cw-jetty", cat: "citysim", slot: "cityweapon", name: "SMG", price: 700, c: "#1f2937", unlock: true },
    { id: "cw-hatch", cat: "citysim", slot: "cityweapon", name: "Sawed-Off Shotgun", price: 700, c: "#5b3a29", unlock: true },
    { id: "cw-slipway", cat: "citysim", slot: "cityweapon", name: "Shotgun", price: 800, c: "#4b3621", unlock: true },
    { id: "cw-channel", cat: "citysim", slot: "cityweapon", name: "Auto Shotgun", price: 1000, c: "#3b2f2f", unlock: true },
    { id: "cw-ridge", cat: "citysim", slot: "cityweapon", name: "Carbine", price: 1100, c: "#2d3b2d", unlock: true },
    { id: "cw-beacon", cat: "citysim", slot: "cityweapon", name: "Assault Rifle", price: 1200, c: "#26332a", unlock: true },
    { id: "cw-dune", cat: "citysim", slot: "cityweapon", name: "Marksman Rifle", price: 1300, c: "#3a3a2a", unlock: true },
    { id: "cw-kiln", cat: "citysim", slot: "cityweapon", name: "Flamethrower", price: 1400, c: "#7c2d12", unlock: true },
    { id: "cw-glass", cat: "citysim", slot: "cityweapon", name: "Sniper Rifle", price: 1500, c: "#1e293b", unlock: true },
    { id: "cw-mill", cat: "citysim", slot: "cityweapon", name: "Heavy Machine Gun", price: 1700, c: "#292524", unlock: true },
    { id: "cw-loft", cat: "citysim", slot: "cityweapon", name: "Grenade Launcher", price: 1800, c: "#365314", unlock: true },
    { id: "cw-lance", cat: "citysim", slot: "cityweapon", name: "Laser Rifle", price: 2000, c: "#0e7490", unlock: true },
    { id: "cw-tommy", cat: "citysim", slot: "cityweapon", name: "Tommy Gun", price: 900, c: "#3b2f2f", unlock: true },
    { id: "cw-sledge", cat: "citysim", slot: "cityweapon", name: "Sledgehammer", price: 1000, c: "#57534e", unlock: true },
    { id: "cw-akimbo", cat: "citysim", slot: "cityweapon", name: "Akimbo Pistols", price: 1100, c: "#1f2937", unlock: true },
    { id: "cw-burstrifle", cat: "citysim", slot: "cityweapon", name: "Burst Rifle", price: 1600, c: "#2d3b2d", unlock: true },
    { id: "cw-chainsaw", cat: "citysim", slot: "cityweapon", name: "Chainsaw", price: 2200, c: "#7c2d12", unlock: true },
    { id: "cw-plasma", cat: "citysim", slot: "cityweapon", name: "Plasma Blaster", price: 2600, c: "#6d28d9", unlock: true },
    { id: "cw-lever", cat: "citysim", slot: "cityweapon", name: "Lever-Action Rifle", price: 1250, c: "#6b4423", unlock: true },
    { id: "cw-axe", cat: "citysim", slot: "cityweapon", name: "Fire Axe", price: 850, c: "#b91c1c", unlock: true },
    { id: "cw-flare", cat: "citysim", slot: "cityweapon", name: "Flare Gun", price: 950, c: "#ea580c", unlock: true },
    { id: "cw-cryo", cat: "citysim", slot: "cityweapon", name: "Cryo Blaster", price: 2400, c: "#38bdf8", unlock: true },
    { id: "cw-rocket", cat: "citysim", slot: "cityweapon", name: "Rocket Launcher", price: 2800, c: "#b45309", unlock: true },
    { id: "cp-neon", cat: "citysim", slot: "carpaint", name: "Midnight Neon Paint", price: 1000, c: "#1a2cff" },
    { id: "cp-crimson", cat: "citysim", slot: "carpaint", name: "Matte Crimson Paint", price: 1000, c: "#8e1220" },
    { id: "cp-gold", cat: "citysim", slot: "carpaint", name: "Chrome Gold Paint", price: 1500, c: "#d9a521" },
    // Tour Sim
    { id: "tr-cyan", cat: "toursim", slot: "tourtrail", name: "Electric Cyan Trail", price: 600, c: "#22e6ff" },
    { id: "tr-green", cat: "toursim", slot: "tourtrail", name: "Neon Green Trail", price: 800, c: "#39ff14" },
    { id: "tr-magenta", cat: "toursim", slot: "tourtrail", name: "Magenta Trail", price: 800, c: "#ff2bd6" },
    { id: "tr-gold", cat: "toursim", slot: "tourtrail", name: "Royal Gold Trail", price: 1000, c: "#f5c542" }
  ];
  var byId = {}; ITEMS.forEach(function (i) { byId[i.id] = i; });
  var state = { owned: {}, eq: {} }, subs = [], db = null, uid = null, readyP = null, all = null, allSubs = [];

  function load(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function emit() { subs.forEach(function (f) { try { f(state); } catch (e) {} }); applyLocal(); }
  function ready() {
    if (readyP) return readyP;
    readyP = (async function () {
      var GA = window.GrokAuth; if (!GA || !GA.whenReady) return null;
      await GA.whenReady();
      if (!GA.usesOnlineAccounts || !GA.usesOnlineAccounts() || !window.firebase) return null;
      if (!firebase.database) await load("https://www.gstatic.com/firebasejs/" + (firebase.SDK_VERSION || "11.6.0") + "/firebase-database-compat.js");
      db = firebase.database();
      uid = GA.currentUid && GA.currentUid();
      db.ref("shop").on("value", function (s) { all = s.val() || {}; allSubs.forEach(function (f) { try { f(all); } catch (e) {} }); decorate(); }, function () {});
      if (uid) db.ref("shop/" + uid).on("value", function (s) { var v = s.val() || {}; state = { owned: v.owned || {}, eq: v.eq || {} }; emit(); });
      return { db: db, uid: uid };
    })().catch(function () { return null; });
    return readyP;
  }
  function owns(id) { var it = byId[id]; return !!it && (it.free || !!state.owned[id]); }
  function equipped(slot) { var id = state.eq[slot]; return id && owns(id) ? byId[id] : null; }

  async function buy(id) {
    var it = byId[id]; if (!it) throw new Error("Unknown item");
    var r = await ready(); if (!r || !uid) throw new Error("Sign in on the online site to use the shop");
    if (owns(id)) return true;
    var GA = window.GrokAuth, fdb = GA.firestore && GA.firestore(); if (!fdb) throw new Error("Shop unavailable");
    var ref = fdb.collection("pass").doc(uid);
    await fdb.runTransaction(async function (tx) {
      var snap = await tx.get(ref);
      if (!snap.exists) throw new Error("Play once to start your Season XP");
      var o = snap.data(), cur = Math.floor(Number(o.xp) || 0);
      if (o.season !== GA.etSeason()) throw new Error("Season is rolling over, try again soon");
      if (cur < it.price) throw new Error("Not enough XP");
      var n = Object.assign({}, o, { xp: Math.max(0, cur - it.price), updatedAt: Date.now() });
      tx.set(ref, n);
    });
    await db.ref("shop/" + uid + "/owned/" + id).set(true);
    if (!it.unlock) await db.ref("shop/" + uid + "/eq/" + it.slot).set(id);
    return true;
  }
  async function equip(slot, id) {
    var r = await ready(); if (!r || !uid) return false;
    if (id && !owns(id)) return false;
    if (id) await db.ref("shop/" + uid + "/eq/" + slot).set(id);
    else await db.ref("shop/" + uid + "/eq/" + slot).remove();
    return true;
  }

  /* ---------- cosmetics applied on this page ---------- */
  function nameCss(it) {
    if (!it) return "";
    if (it.c === "rainbow") return "background:linear-gradient(90deg,#ff4d4d,#ffd24a,#3ddc84,#4fc3f7,#b26bff);-webkit-background-clip:text;background-clip:text;color:transparent!important;font-weight:900";
    return "color:" + it.c + "!important;text-shadow:0 0 8px " + it.c + "66";
  }
  function titleHtml(it) { return it ? '<span class="gs-title">' + it.label + "</span>" : ""; }
  function injectCss() {
    if (document.getElementById("gs-css")) return;
    var s = document.createElement("style"); s.id = "gs-css";
    s.textContent = ".gs-title{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#06131f;background:linear-gradient(90deg,#f5c542,#ffe9a3);vertical-align:middle;white-space:nowrap}";
    document.head.appendChild(s);
  }
  function applyLocal() {
    injectCss();
    var acc = equipped("accent"), root = document.documentElement;
    var col = acc ? acc.c : null;
    ["--pink", "--pink2", "--cyan", "--cyan2", "--accent"].forEach(function (v) { if (col) root.style.setProperty(v, col); else root.style.removeProperty(v); });
    decorate();
  }
  function styleOf(u) {
    var v = all && all[u]; if (!v) return null;
    var eq = v.eq || {}, owned = v.owned || {};
    var nm = byId[eq.name], tt = byId[eq.title];
    return { name: nm && (nm.free || owned[nm.id]) ? nm : null, title: tt && (tt.free || owned[tt.id]) ? tt : null };
  }
  function paint(el, st, key) {
    if (!el) return;
    var sig = st ? ((st.name && st.name.id) || "") + "|" + ((st.title && st.title.id) || "") : "";
    if (el.getAttribute("data-gs") === sig) return;
    el.setAttribute("data-gs", sig);
    el.style.cssText = el.style.cssText.replace(/\/\*gs\*\/[\s\S]*$/, "");
    if (st && st.name) el.setAttribute("style", (el.getAttribute("style") || "") + ";/*gs*/" + nameCss(st.name));
    var old = el.parentElement && el.parentElement.querySelector(':scope > .gs-title[data-for="' + key + '"]');
    if (old) old.remove();
    if (st && st.title) { var sp = document.createElement("span"); sp.innerHTML = titleHtml(st.title); sp = sp.firstChild; sp.setAttribute("data-for", key); el.insertAdjacentElement("afterend", sp); }
  }
  function decorate() {
    if (!all) return;
    injectCss();
    var me = document.querySelector(".mc-name");
    if (me && uid) paint(me, styleOf(uid), "me");
    document.querySelectorAll('a.row[href*="u="]').forEach(function (a) {
      var m = /[?&]u=([^&]+)/.exec(a.getAttribute("href") || ""); if (!m) return;
      var u = decodeURIComponent(m[1]); paint(a.querySelector(".nm"), styleOf(u), u);
    });
  }
  var dq = false;
  new MutationObserver(function () { if (dq) return; dq = true; setTimeout(function () { dq = false; decorate(); }, 150); }).observe(document.documentElement, { childList: true, subtree: true });

  window.GrokShop = {
    ITEMS: ITEMS, item: function (id) { return byId[id] || null; },
    ready: ready, get: function () { return state; }, owns: owns, buy: buy, equip: equip,
    equipped: equipped,
    equippedId: function (slot) { var it = equipped(slot); return it ? it.id : null; },
    on: function (cb) { subs.push(cb); try { cb(state); } catch (e) {} ready(); },
    styleOf: styleOf
  };
  if (window.GrokAuth && !GrokAuth.getShop) GrokAuth.getShop = function () { return state; };
  ready();
})();
