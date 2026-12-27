/* Per-game XP cosmetics on game loading and start screens. Uses the hub shop's catalog and account data. */
(function () {
  "use strict";
  if (window.__ggGameShop) return;
  window.__ggGameShop = true;
  var match = location.pathname.match(/\/games\/([a-z0-9-]+)(?:\/|$)/);
  if (!match) return;
  var game = match[1];
  if (["hub", "friends", "messages", "feed", "leaderboard", "pass", "spectate", "blackjack", "holdem"].indexOf(game) >= 0) return;

  var aliases = { citysim: "city-sim", toursim: "tour-sim", groksnake: "grok-snake", puzzles: "2048", blast: "grok-blast" };
  var names = {
    tankio: "Tank.io", slitherio: "Slither.io", deeeepio: "Deeeep.io", holeio: "Hole.io", hillio: "Hill.io",
    pong: "Pong", "grok-snake": "Grok Snake", chess: "Chess", uno: "UNO", "2048": "2048",
    "grok-blast": "Grok Blast", contexto: "Contexto", casino: "Casino", "city-sim": "City Sim", "tour-sim": "Tour Sim"
  };
  var slotNames = {
    felt: "Table felt", back: "Card backs", tankskin: "Tank skins", tanktrail: "Bullet colors",
    hillaura: "Auras", hillko: "KO bursts", hillfighter: "Fighters", cityweapon: "Weapons", carpaint: "Car paints",
    tourtrail: "Trails", slitherskin: "Snake skins", slitherhat: "Snake hats", deepskin: "Animal skins",
    deephat: "Animal hats", holeskin: "Hole skins", pongball: "Balls", pongcourt: "Courts",
    snakeskin: "Snake skins", snakefood: "Food", snakeboard: "Boards", chesspieces: "Chess pieces",
    chessboard: "Chessboards", unoback: "Card backs", unoface: "Card faces", unotable: "Tables",
    tilepuzzle: "Tiles", boardpuzzle: "Boards", blastgems: "Blocks", blastboard: "Boards", contextotheme: "Themes"
  };
  var accountSlots = ["name", "title", "accent", "frame", "avatar", "avcolor", "hubbg", "hubcards", "cursor", "chatbubble"];
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function belongs(it) {
    if (!it || it.cat === "account" || it.cat === "hub" || accountSlots.indexOf(it.slot) >= 0) return false;
    if (it.page === "hub" || it.page === "messages") return false;
    return it.page === game || it.game === game || norm(aliases[it.cat] || it.cat) === norm(game);
  }
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function visible(e) {
    if (!e || !e.isConnected) return false;
    if (e.checkVisibility) {
      if (!e.checkVisibility({ visibilityProperty: true })) return false;
    } else if (!e.getClientRects().length) return false;
    var s = getComputedStyle(e);
    return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0.05;
  }

  var S = null, host = null, root = null, active = "", busy = false, message = "", messageError = false;
  var status = "loading", balance = null, lastHtml = "", queued = false, mode = "";
  var local = { owned: {}, eq: {} };

  function items() { return S && S.ITEMS ? S.ITEMS.filter(belongs) : []; }
  function slots() {
    var out = [];
    items().forEach(function (it) { if (out.indexOf(it.slot) < 0) out.push(it.slot); });
    // Show cosmetic categories before unlock-only weapons and fighters.
    return out;
  }
  function owns(it) { return !!(it.free || local.owned[it.id] || (S && S.owns(it.id))); }
  function equippedId(slot) {
    var st = S.get(), id = Object.prototype.hasOwnProperty.call(local.eq, slot) ? local.eq[slot] : (st.eq || {})[slot];
    if (id) {
      var it = S.item(id);
      if (it && owns(it)) return id;
    }
    var free = items().filter(function (it) { return it.slot === slot && it.free; })[0];
    return free ? free.id : null;
  }

  var css = document.createElement("style");
  css.id = "gg-game-shop-layout";
  css.textContent =
    "#gg-game-shop{display:block;position:relative;box-sizing:border-box;width:100%;max-width:100%;min-width:0;margin:12px 0;padding:0;grid-column:1/-1;flex:none;text-align:left;letter-spacing:normal;text-transform:none;pointer-events:auto;z-index:3;align-self:center;justify-self:stretch}" +
    "#gg-game-shop[hidden]{display:none!important}" +
    "@media(min-width:1000px){" +
      "#startOv.ggsp-side,#duelMenu.ggsp-side,#app.ggsp-side{gap:20px;padding-left:20px;padding-right:20px;box-sizing:border-box}" +
      "#startOv.ggsp-side> #gg-game-shop,#duelMenu.ggsp-side> #gg-game-shop,#app.ggsp-side> #gg-game-shop{width:min(580px,calc(100vw - 600px));margin:0}" +
      "#gg-game-shop.ggsp-float{position:fixed;top:90px;right:max(16px,calc((100vw - 760px)/2 - 440px));width:min(420px,calc((100vw - 760px)/2 + 320px));margin:0;z-index:20}" +
      "#gg-game-shop.ggsp-float2048{right:max(16px,calc((100vw - 560px)/2 - 450px));width:min(430px,calc((100vw - 560px)/2 + 320px))}" +
    "}" +
    "@media(min-width:1000px) and (max-width:1199px){" +
      "#gg-game-shop.ggsp-float{right:12px;width:300px}" +
    "}" +
    "#menu> #gg-game-shop{width:min(1000px,calc(100% - 32px));margin:10px auto;z-index:4}" +
    "#csLoad #gg-game-shop,#ldr #gg-game-shop{width:min(900px,90vw);margin:20px auto 0;font-size:14px;line-height:1.3}" +
    "#loading> #gg-game-shop{position:absolute;left:50%;top:60%;transform:translateX(-50%);width:min(900px,90vw)}" +
    "#scMenu #gg-game-shop{width:100%;margin:18px 0 8px}" +
    '@media(min-width:1200px){' +
      '#scMenu:has(> #gg-game-shop:not([hidden])) .wrap{max-width:760px;margin-left:max(20px,calc((100vw - 1180px)/2));margin-right:auto}' +
      '#scMenu>#gg-game-shop.ggsp-tour{position:absolute;right:max(20px,calc((100vw - 1180px)/2));top:50%;transform:translateY(-50%);width:380px;margin:0}' +
      '#menu>#gg-game-shop.ggsp-hill{position:absolute;right:18px;top:190px;width:360px;margin:0}' +
    '}' +
    ".casino-floor-lobby> #gg-game-shop,.cf> #gg-game-shop{width:calc(100% - 32px);max-width:1180px;margin:16px auto;position:relative;z-index:5}" +
    "#lobby> #gg-game-shop{width:100%;max-width:1100px;margin-left:auto;margin-right:auto}" +
    "#lobby.lobby> #gg-game-shop{margin:0 0 12px}";

  function place(parent, before, m, cls) {
    return parent ? { parent: parent, before: before || null, mode: m || "panel", cls: cls || "" } : null;
  }
  function loading(sel) {
    var e = $(sel);
    if (!visible(e)) return null;
    if (e.classList.contains("out") || e.style.opacity === "0" || e._d) return null;
    return e;
  }
  function target() {
    var e, l;
    switch (game) {
      case "tankio":
        e = $("#start .lob");
        return place(e, $("#start .lgrid"), "wide");
      case "slitherio":
      case "deeeepio":
      case "holeio":
        e = $("#startOv");
        if (e) e.classList.add("ggsp-side");
        return place(e, null, innerWidth >= 1000 ? "panel" : "panel");
      case "city-sim":
        l = loading("#csLoad");
        if (l) return place(l.querySelector(".cl-in") || l, null, "wide");
        e = $("#duelMenu");
        if (visible(e)) {
          var home = $("#duelHome");
          if (home && !visible(home)) { e.classList.remove("ggsp-side"); return null; }
          e.classList.add("ggsp-side");
          return place(e, null, "panel");
        }
        if (e) e.classList.remove("ggsp-side");
        e = $("#menuHome");
        if (visible(e)) {
          var app = $("#app");
          app.classList.add("ggsp-side");
          return place(app, null, "panel");
        }
        if ($("#app")) $("#app").classList.remove("ggsp-side");
        return null;
      case "hillio":
        l = loading("#loading");
        if (l) return place(l, null, "wide");
        e = $("#menu");
        return visible(e) ? place(e, $("#cards"), innerWidth >= 1200 ? "panel" : "wide", innerWidth >= 1200 ? "ggsp-hill" : "") : null;
      case "tour-sim":
        l = loading("#ldr");
        if (l) return place(l, null, "wide");
        e = $("#scMenu");
        if (!visible(e) || !e.querySelector(".wrap")) return null;
        if (innerWidth >= 1200) return place(e, null, "panel", "ggsp-tour");
        return place(e.querySelector(".wrap"), null, "wide");
      case "casino":
        e = $(".casino-floor-lobby");
        if (e) return place(e, e.querySelector(".floor-rooms"), "wide");
        e = $("#app .cf");
        return e ? place(e, e.querySelector(".cf-grid"), "wide") : null;
      case "chess":
        e = $("#lobby");
        return visible(e) ? place(e, null, "wide") : null;
      case "uno":
        e = $("#lobby");
        return visible(e) ? place(e, $("#lobbyRoom") && !visible($("#lobbyRoom")) ? $("#lobbyRoom") : $("#lobbyMsg"), "wide") : null;
      case "pong":
        e = $("#lobby");
        return visible(e) ? place(e, $("#lobby > .msg"), "wide") : null;
      case "grok-blast":
        e = $(".title-wrap");
        return visible(e) ? place(e, null, "panel") : null;
      case "grok-snake":
        e = $("#overlay");
        if (!e || !e.children.length || !visible(e)) return null;
        return innerWidth >= 1200 ? place(document.body, null, "panel", "ggsp-float") : place($(".wrap"), null, "wide");
      case "2048":
        return innerWidth >= 1100 ? place(document.body, null, "panel", "ggsp-float ggsp-float2048") : place($(".wrap"), null, "wide");
      case "contexto":
        e = $(".layout .left");
        return e ? place(e, e.firstElementChild === host ? host.nextElementSibling : e.firstElementChild, "narrow") : null;
      default:
        return place(document.body, null, "panel", "ggsp-float");
    }
  }

  function preview(it) {
    if (it.elite && S && S.elite) {
      return '<span class="preview elite-pv" style="background:linear-gradient(135deg,#120d22,#080612);border-color:' + esc(it.eliteColor || "#facc15") + '"><canvas data-elite-preview="' + esc(it.id) + '" width="220" height="120" aria-hidden="true"></canvas></span>';
    }
    var c = it.c || "";
    var bg = c === "rainbow" ? "linear-gradient(135deg,#ff4d4d,#ffd24a,#3ddc84,#4fc3f7,#b26bff)" : (c || "linear-gradient(135deg,#3f3f46,#18181b)");
    var inner = "";
    if (it.icon) inner = '<span class="icon">' + esc(it.icon) + "</span>";
    else if (it.slot === "tankskin") inner = '<svg viewBox="0 0 80 64" aria-hidden="true"><rect x="38" y="25" width="36" height="14" rx="3" fill="' + esc(c) + '" stroke="#111" stroke-width="3"/><circle cx="34" cy="32" r="23" fill="' + esc(c) + '" stroke="#111" stroke-width="4"/><circle cx="34" cy="32" r="10" fill="rgba(255,255,255,.25)"/></svg>';
    else if (it.slot === "tanktrail") inner = '<svg viewBox="0 0 80 64" aria-hidden="true"><circle cx="18" cy="32" r="5" fill="' + esc(c) + '" opacity=".45"/><circle cx="35" cy="32" r="8" fill="' + esc(c) + '" opacity=".7"/><circle cx="57" cy="32" r="13" fill="' + esc(c) + '" stroke="#fff" stroke-width="2"/></svg>';
    else if (it.slot === "hillaura") inner = '<svg viewBox="0 0 80 64" aria-hidden="true"><circle cx="40" cy="32" r="23" fill="none" stroke="' + esc(c) + '" stroke-width="6"/><circle cx="40" cy="32" r="10" fill="#eee"/></svg>';
    else if (it.slot === "tourtrail") inner = '<svg viewBox="0 0 80 64" aria-hidden="true"><path d="M10 50 Q30 48 58 18" fill="none" stroke="' + esc(c) + '" stroke-width="9" stroke-linecap="round"/><circle cx="61" cy="16" r="9" fill="#fff"/></svg>';
    else if (it.slot === "carpaint") inner = '<span class="icon">🚗</span>';
    else if (it.slot === "cityweapon") inner = '<span class="icon">🔫</span>';
    else if (it.slot === "hillfighter") inner = '<span class="icon">🥊</span>';
    else if (it.slot === "back") inner = '<span class="playing-card"></span>';
    else if (it.slot === "hillko") inner = '<span class="icon">💥</span>';
    var illustrated = !it.icon && ["tankskin", "tanktrail", "hillaura", "tourtrail"].indexOf(it.slot) >= 0;
    return '<span class="preview" style="background:' + esc(illustrated ? "linear-gradient(135deg,#263244,#111827)" : bg) + '">' + inner + "</span>";
  }

  function create() {
    host = document.createElement("div");
    host.id = "gg-game-shop";
    host.setAttribute("data-game", game);
    host.setAttribute("data-ggt-preserve", "");
    root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<style>' +
      ':host{all:initial;display:block}' +
      '*{box-sizing:border-box}section{background:rgba(var(--ggt-panel-solid-rgb,30,12,16),.96);color:var(--ggt-ink,#fff5f6);border:1px solid rgba(var(--ggt-accent-rgb,220,38,70),.55);border-radius:14px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,.35);font:14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;letter-spacing:normal;text-transform:none}' +
      'header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px}h2{font:800 17px/1.2 system-ui,-apple-system,sans-serif;margin:0;color:#fff}.balance{font-size:12px;font-weight:700;color:#fde68a;white-space:nowrap}' +
      'button{font-family:inherit;cursor:pointer;color:inherit;margin:0}button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
      '.tabs{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px}.tab,.reset{border:1px solid rgba(var(--ggt-accent-rgb,220,38,70),.45);background:var(--ggt-panel-a,#2e0f16);border-radius:999px;padding:5px 11px;font-size:12px;font-weight:700;line-height:1.2}.tab.on{color:var(--ggt-on-accent,#fff);background:var(--ggt-accent,#dc2646);border-color:var(--ggt-accent-soft,#ff6b81);color:#fff}.reset{margin-left:auto;background:transparent;color:#e5cbd2}' +
      '.items{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;max-height:min(440px,52vh);overflow:auto;padding:2px;scrollbar-width:thin}' +
      '.item{display:flex;flex-direction:column;align-items:stretch;gap:5px;min-width:0;padding:6px;border:2px solid rgba(var(--ggt-accent-rgb,220,38,70),.35);border-radius:10px;background:var(--ggt-sub,#261015);text-align:center;transition:border-color .12s,transform .12s}.item:hover{border-color:var(--ggt-accent-soft,#ff6b81);transform:translateY(-1px)}.item.eq{border-color:#4ade80;background:#173027}.item.poor{opacity:.72}' +
      '.preview{height:54px;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid rgba(255,255,255,.12)}.preview svg{width:80px;height:54px}.preview.elite-pv canvas{width:100%;height:100%;display:block;object-fit:cover}.icon{font-size:30px;line-height:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}.playing-card{width:28px;height:40px;border:2px solid rgba(255,255,255,.8);border-radius:4px;background:repeating-linear-gradient(45deg,rgba(255,255,255,.22) 0 3px,transparent 3px 7px)}' +
      '.name{font-size:12px;font-weight:700;line-height:1.2;min-height:29px;display:flex;align-items:center;justify-content:center;overflow-wrap:anywhere}.action{font-size:11px;font-weight:800;color:#fde68a;line-height:1.2}.owned .action{color:#e5e7eb}.eq .action{color:#86efac}.poor .action{color:var(--ggt-muted,#d9c5c9)}' +
      '.msg{font-size:12px;color:var(--ggt-muted,#d9c5c9);margin:8px 0 0;min-height:16px}.msg.err{color:#fda4af;font-weight:700}.msg.ok{color:#86efac}' +
      '.wide .items{display:flex;overflow-x:auto;overflow-y:hidden;padding-bottom:6px}.wide .item{flex:0 0 190px;display:grid;grid-template-columns:46px minmax(0,1fr);grid-template-rows:auto auto;align-items:center;column-gap:8px;row-gap:3px;text-align:left}.wide .preview{grid-row:1/3;width:46px;height:46px}.wide .preview svg{width:46px;height:42px}.wide .icon{font-size:25px}.wide .name{min-height:0;justify-content:flex-start;align-self:end}.wide .action{align-self:start}' +
      '.narrow{padding:10px}.narrow .items{grid-template-columns:repeat(2,minmax(0,1fr));max-height:300px}.narrow .preview{height:40px}.narrow .name{min-height:0}.narrow header{flex-wrap:wrap;gap:3px}.narrow h2{font-size:15px}' +
      '@media(max-width:700px){.items{grid-template-columns:repeat(auto-fill,minmax(95px,1fr));max-height:280px}}' +
      '</style><section aria-label="Game skins and cosmetics"></section>';

    ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "dblclick", "contextmenu", "wheel"].forEach(function (type) {
      host.addEventListener(type, function (e) { e.stopPropagation(); }, { passive: true });
    });
    // Keep game shortcuts (such as Enter to play) from firing while using the picker.
    ["keydown", "keyup", "keypress"].forEach(function (type) {
      window.addEventListener(type, function (e) {
        if (!host || e.composedPath().indexOf(host) < 0) return;
        if (e.key === "." || e.key === "Escape" || type === "keyup") return;
        e.stopImmediatePropagation();
      }, true);
    });
    host.addEventListener("click", function (e) {
      e.stopPropagation();
      var path = e.composedPath(), b = null;
      for (var i = 0; i < path.length; i++) {
        if (path[i] === host) break;
        if (path[i].tagName === "BUTTON") { b = path[i]; break; }
      }
      if (!b) return;
      if (b.hasAttribute("data-tab")) {
        active = b.getAttribute("data-tab"); message = ""; render();
        var list = root.querySelector(".items"); if (list) { list.scrollTop = 0; list.scrollLeft = 0; }
      } else if (b.hasAttribute("data-reset")) {
        reset();
      } else if (b.hasAttribute("data-item")) {
        if (e.detail > 1) return;
        choose(b.getAttribute("data-item"));
      }
    });
    document.head.appendChild(css);
  }

  function render() {
    if (!host || !S) return;
    var all = items(), ss = slots();
    if (ss.indexOf(active) < 0) active = ss[0] || "";
    var list = all.filter(function (it) { return it.slot === active; });
    list = list.filter(function (it) { return it.latest; }).concat(list.filter(function (it) { return !it.latest; }));
    var eq = equippedId(active);
    var current = eq && S.item(eq);
    var canReset = current && !current.free && !current.unlock;
    var html = '<header><h2>' + esc((names[game] || "Game") + " skins & cosmetics") + '</h2><span class="balance">' +
      (status === "ready" && balance !== null ? balance.toLocaleString() + " XP" : "") + '</span></header><div class="tabs">' +
      ss.map(function (s) { return '<button type="button" class="tab' + (s === active ? " on" : "") + '" data-tab="' + esc(s) + '" aria-pressed="' + (s === active) + '">' + esc(slotNames[s] || s) + "</button>"; }).join("") +
      (canReset ? '<button type="button" class="reset" data-reset>Use default</button>' : "") +
      '</div><div class="items">' + list.map(function (it) {
        var owned = owns(it), selected = !it.unlock && eq === it.id;
        var poor = !owned && status === "ready" && balance !== null && balance < it.price;
        var action = it.unlock && owned ? "Unlocked" : selected ? "✓ Equipped" : owned ? "Equip" : (it.price ? Number(it.price).toLocaleString() + " XP · Buy" : "Free");
        if (poor) action = Number(it.price).toLocaleString() + " XP · Need more";
        return '<button type="button" class="item' + (owned ? " owned" : "") + (selected ? " eq" : "") + (poor ? " poor" : "") + '" data-item="' + esc(it.id) + '" aria-pressed="' + selected + '" title="' + esc(it.name + (it.desc ? " — " + it.desc : "")) + '">' +
          preview(it) + '<span class="name">' + esc(it.name) + '</span><span class="action">' + esc(action) + "</span></button>";
      }).join("") + "</div>";
    var text = message || (status === "loading" ? "Loading your items…" : status === "offline" ? "Sign in on the online site to buy and equip items. You can still play." : "Click an owned item to equip it, or buy a new one with XP.");
    html += '<p class="msg' + (message ? (messageError ? " err" : " ok") : "") + '" role="status">' + esc(text) + "</p>";
    html = '<div class="' + mode + '">' + html + "</div>";
    if (html === lastHtml) return;
    lastHtml = html;
    var section = root.querySelector("section"), old = root.querySelector(".items");
    var top = old ? old.scrollTop : 0, left = old ? old.scrollLeft : 0;
    var focused = root.activeElement, focusKey = null;
    if (focused) focusKey = focused.hasAttribute("data-item") ? ["data-item", focused.getAttribute("data-item")] : focused.hasAttribute("data-tab") ? ["data-tab", focused.getAttribute("data-tab")] : null;
    section.className = "";
    // Apply layout class to the section itself.
    section.innerHTML = html;
    var wrapper = section.firstElementChild;
    section.className = mode;
    while (wrapper.firstChild) section.appendChild(wrapper.firstChild);
    wrapper.remove();
    var now = root.querySelector(".items"); if (now) { now.scrollTop = top; now.scrollLeft = left; }
    if (S && S.elite && S.elite.mount) { try { S.elite.mount(root); } catch (e) {} }
    if (focusKey) {
      Array.prototype.forEach.call(root.querySelectorAll("button"), function (b) {
        if (b.getAttribute(focusKey[0]) === focusKey[1]) b.focus({ preventScroll: true });
      });
    }
  }

  function say(text, error) { message = text; messageError = !!error; }
  var casinoAdj = 0;
  function setBalance(p) {
    if (p && typeof p === "object") balance = Math.max(0, Math.floor((Number(p.xp) || 0) + casinoAdj));
    else balance = null;
  }
  async function readBalance() {
    var GA = window.GrokAuth, uid = GA && GA.currentUid && GA.currentUid();
    var f = GA && GA.firestore && GA.firestore();
    if (!uid || !f) return null;
    try {
      if (window.firebase && firebase.database && firebase.apps.length) {
        casinoAdj = Math.floor(Number((await firebase.database().ref("casinoplay/" + uid + "/adj").get()).val()) || 0);
      }
    } catch (e) {}
    var snap = await f.collection("pass").doc(uid).get();
    var p = snap.exists ? snap.data() : null;
    setBalance(p);
    return p;
  }
  function changed() {
    try { window.dispatchEvent(new CustomEvent("grok-game-shop-change")); } catch (e) {}
  }
  async function choose(id) {
    if (busy) return;
    var it = S.item(id);
    if (!belongs(it)) return;
    if (status !== "ready") { say(status === "loading" ? "Your shop is still loading. Try again in a moment." : "Sign in on the online site to buy and equip items.", true); render(); return; }
    busy = true;
    try {
      if (owns(it)) {
        if (it.unlock) { say(it.name + " is unlocked.", false); return; }
        if (equippedId(it.slot) === it.id) { if (!message) say(it.name + " is already equipped.", false); return; }
        var ok = await S.equip(it.slot, it.id);
        if (!ok) throw new Error("Could not equip this item.");
        local.eq[it.slot] = it.id;
        say(it.name + " equipped.", false);
      } else {
        say("Buying " + it.name + "…", false); render();
        var p = await readBalance();
        if (!p) throw new Error("Play once to start your Season XP");
        if (balance < it.price) throw new Error("Not enough XP. You need " + (it.price - balance).toLocaleString() + " more XP for " + it.name + ".");
        await S.buy(it.id);
        local.owned[it.id] = true;
        if (!it.unlock) local.eq[it.slot] = it.id;
        try { await readBalance(); } catch (e) {}
        say(it.name + (it.unlock ? " unlocked." : " purchased and equipped."), false);
      }
      changed();
    } catch (err) {
      say((err && err.message) || "Could not complete that.", true);
    } finally {
      busy = false;
      render();
    }
  }
  async function reset() {
    if (busy || status !== "ready") return;
    busy = true;
    var slot = active;
    try {
      var ok = await S.equip(slot, null);
      if (!ok) throw new Error("Could not change this item.");
      local.eq[slot] = null;
      say("Default restored.", false);
      changed();
    } catch (err) { say((err && err.message) || "Could not complete that.", true); }
    finally { busy = false; render(); }
  }

  function sync() {
    queued = false;
    if (!document.body) return;
    if (!S) {
      S = window.GrokShop || null;
      if (!S) return;
      if (!items().length) return;
      initShop();
    }
    if (!items().length) return;
    if (!host) create();
    var t = target();
    if (!t) { if (!host.hidden) host.hidden = true; return; }
    if (host.parentNode !== t.parent) {
      if (t.before && t.before.parentNode === t.parent && t.before !== host) t.parent.insertBefore(host, t.before);
      else t.parent.appendChild(host);
    }
    if (host.hidden) host.hidden = false;
    if (host.className !== t.cls) host.className = t.cls;
    if (mode !== t.mode) { mode = t.mode; render(); }
    else if (!lastHtml) render();
  }
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(sync, 80);
  }

  function initShop() {
    // Prefer a cosmetic slot over unlock-only items for the first view.
    var first = items().filter(function (it) { return !it.unlock; })[0];
    if (first) active = first.slot;
    S.on(function (st) {
      // Once the shared store reports a change, it is authoritative.
      if (!busy) { local.owned = {}; local.eq = {}; }
      else {
        Object.keys(local.owned).forEach(function (id) { if (S.owns(id)) delete local.owned[id]; });
      }
      render();
    });
    S.ready().then(async function (r) {
      if (!r || !r.uid) { status = "offline"; render(); return; }
      try { await r.db.ref("shop/" + r.uid).once("value"); } catch (e) {}
      var GA = window.GrokAuth;
      try {
        var f = GA.firestore && GA.firestore();
        if (f) {
          var ref = f.collection("pass").doc(r.uid);
          ref.onSnapshot(function (snap) { setBalance(snap.exists ? snap.data() : null); render(); }, function () {});
          try { r.db.ref("casinoplay/" + r.uid + "/adj").on("value", function (s) { casinoAdj = Math.floor(Number(s.val()) || 0); readBalance().then(render).catch(function () {}); }); } catch (e) {}
          window.addEventListener("grok-shop-balance-change", function (ev) { if (ev && ev.detail && typeof ev.detail.xp === "number") { casinoAdj = 0; balance = ev.detail.xp; render(); } });
        }
      } catch (e) {}
      try { await readBalance(); } catch (e) { if (GA.passInfo) setBalance(GA.passInfo()); }
      status = "ready";
      render();
    }).catch(function () { status = "offline"; render(); });
  }

  function start() {
    sync();
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        if (records[i].type === "childList" || records[i].type === "attributes") {
          if (host && (records[i].target === host)) continue;
          schedule(); return;
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
    setInterval(function () { sync(); }, 300);
    window.addEventListener("resize", schedule);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
