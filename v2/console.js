/* v2.4.28 Console Dashboard hub layout. Re-uses existing tiles, nav, online panel and userbar. */
(function () {
  // v2: hub loaded inside a nav tab iframe -> never mount a nested dashboard, tell the parent to go back to Games
  if (window.self !== window.top) {
    try { window.parent.postMessage({ type: "gg-nav-home" }, "*"); } catch (e) {}
    setTimeout(function () { try { window.top.location.href = window.location.href; } catch (e) {} }, 800);
    return;
  }
  window.addEventListener("message", function (e) {
    if (e.data && e.data.type === "gg-nav-home") { var b = document.querySelector('#navlinks button[data-tab="games"], #navlinks button'); if (typeof closeOv === "function") closeOv(); else if (b) b.click(); }
  });
  var XP = {
    "city-sim": "Win online matches: +50 XP", "hillio": "Win online matches: +50 XP", "tour-sim": "Online rounds: +50 XP",
    "tankio": "Score / 150 per life, max 100 per life, 400 per day", "casino": "Casino wins add XP, losses subtract XP", "deeeepio": "Kills +10 XP, Tier 5 +15 XP, Tier 7 Shark +25 XP, Tier 8 Apex +40 XP", "holeio": "Holes swallowed +10 XP, size milestones +15 / +25 / +40 XP, 1st place +30 XP", "slitherio": "Snake eliminations +10 XP, length milestones +15 / +25 / +50 XP", "chess": "Online win +50 XP, online draw +20 XP, bot win +20 XP, 250 per day",
    "impostor": "Win +80 XP, played +25 XP", "uno": "Win +100 XP (+150 XP Bonus), played +25 XP", "plague": "Win +100 XP, played +25 XP", "pass": "Daily login +100 XP, daily play time +25 XP per game"
  };
  var games = document.getElementById("games"), tiles = document.getElementById("tiles"), more = document.getElementById("more");
  if (!games || !tiles) return;
  var items = [], sel = -1, built = false;
  // v2.4.34: eased smooth glide for the tile row (one animation at a time, retargets cleanly)
  var glideAnim = 0, glideTarget = null, gliding = false;
  function glideTo(row, left) {
    var max = Math.max(0, row.scrollWidth - row.clientWidth);
    left = Math.max(0, Math.min(max, left));
    glideTarget = left; gliding = true;
    cancelAnimationFrame(glideAnim);
    var from = row.scrollLeft, dist = left - from;
    if (Math.abs(dist) < 1) return;
    var dur = Math.min(700, 320 + Math.abs(dist) * 0.35), t0 = performance.now();
    var prev = row.style.scrollBehavior; row.style.scrollBehavior = "auto";
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      row.scrollLeft = from + dist * e;
      if (p < 1) glideAnim = requestAnimationFrame(step); else { gliding = false; row.style.scrollBehavior = prev; }
    })(t0);
  }
  function glideBy(row, dx) { glideTo(row, (gliding && glideTarget !== null ? glideTarget : row.scrollLeft) + dx); }
  function glideIntoView(row, el) {
    var l = el.offsetLeft - row.offsetLeft, r = l + el.offsetWidth, cur = row.scrollLeft;
    if (l < cur + 40) glideTo(row, l - 60);
    else if (r > cur + row.clientWidth - 40) glideTo(row, r - row.clientWidth + 60);
  }

  var THUMBS = { plague: "plague.jpg", impostor: "impostor.jpg", uno: "uno.jpg", deeeepio: "deeeepio.svg", holeio: "holeio.svg", slitherio: "slitherio.svg", chess: "chess.svg", hillio: "hillio.jpg", tankio: "tankio.svg", "grok-snake": "grok-snake.svg", g2048: "g2048.svg", "2048": "g2048.svg", "mlb-gm": "../img/mlb.jpg", "grok-blast": "grok-blast.svg", "grok-asylum": "grok-asylum.svg", feed: "feed.svg", "fake-grok": "fake-grok.svg" };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function entry(el) {
    var id = el.id === "fake-grok-tile" ? "fake-grok" : "";
    var name = (el.querySelector("h3, b") || {}).textContent || el.getAttribute("data-desc") || el.title || "Game";
    var artEl = el.querySelector(".art, .ic");
    var bg = artEl ? (artEl.style.backgroundImage || artEl.style.background || "") : "";
    return { el: el, id: id, name: name.trim(), desc: el.getAttribute("data-desc") || el.title || "", bg: bg, href: el.href, img: /url\(/.test(bg) };
  }
  function hero() {
    var h = document.createElement("section"); h.className = "cd-hero"; h.id = "cd-hero";
    h.innerHTML = '<div class="bg"></div><div class="shade"></div><div class="art"></div><div class="txt"><div class="kicker">Featured game</div><h2></h2><p></p>' +
      '<div class="row"><a class="cd-play" href="#">&#9654; PLAY</a><span class="cd-xpinfo"></span></div></div>';
    return h;
  }
  function select(i, scroll) {
    if (i < 0 || i >= items.length) return;
    sel = i;
    items.forEach(function (it, k) { it.el.classList.toggle("on", k === i); });
    var it = items[i], h = document.getElementById("cd-hero");
    var gid = it.el.getAttribute("data-gid") || it.id;
    h.querySelector(".bg").style.background = it.bg || "linear-gradient(160deg,#0b1a33,#050814)";
    var art = h.querySelector(".art"); art.style.background = it.bg || "linear-gradient(160deg,#0b1a33,#050814)";
    h.querySelector("h2").textContent = it.name;
    h.querySelector("p").textContent = it.desc;
    var play = h.querySelector(".cd-play"); play.href = it.href;
    if (/^games\/feed/.test(it.el.getAttribute("href") || "")) play.target = it.el.target || "";
    var x = XP[gid] || "Daily login +100 XP and daily play time +25 XP";
    h.querySelector(".cd-xpinfo").innerHTML = "How to earn XP: <b>" + esc(x) + "</b>";
    if (scroll) glideIntoView(it.el.parentElement, it.el);
  }
  function build() {
    if (built) return;
    var els = [].slice.call(tiles.children).concat([].slice.call(more.children));
    if (!els.length) return;
    built = true;
    document.body.classList.add("cd");
    var link = document.createElement("link"); link.rel = "stylesheet"; link.href = "v2/console.css?v=2.4.35"; document.head.appendChild(link);
    var main = tiles.parentElement;
    var h = hero(); games.parentElement.insertBefore(h, games);
    var shelf = document.createElement("section"); shelf.className = "cd-shelf";
    shelf.innerHTML = '<h3>Your games</h3><div class="cd-rowwrap"><button class="cd-arrow l" type="button" aria-label="Scroll left">&#8249;</button><div class="cd-row" id="cd-row"></div><button class="cd-arrow r" type="button" aria-label="Scroll right">&#8250;</button></div>';
    main.insertBefore(shelf, tiles);
    var row = shelf.querySelector("#cd-row");
    // v2.4.77: Grok first, then City Sim, then the rest in their existing order
    els.sort(function (a, b) { return rank(a) - rank(b); });
    els.forEach(function (el) {
      var it = entry(el); items.push(it);
      if (el.classList.contains("tile")) el.setAttribute("data-name", it.name);
      var gid0 = it.id === "fake-grok" ? "fake-grok" : ((el.getAttribute("href") || "").match(/games\/([a-z0-9-]+)\//) || [])[1];
      if (THUMBS[gid0]) { var ae = el.querySelector(".art, .ic"); if (ae) { ae.style.backgroundImage = 'url("v2/thumbs/' + THUMBS[gid0] + '")'; it.bg = 'url("' + new URL(ae.style.backgroundImage.slice(5, -2).replace(/"/g, ""), location.href).href + '")'; it.img = true; } }
      if (!it.img) { var a = el.querySelector(".art"); if (a && !a.style.backgroundImage) a.style.background = a.style.background || ""; }
      row.appendChild(el);
    });
    // tag ids by matching href
    items.forEach(function (it) {
      var m = (it.el.getAttribute("href") || "").match(/games\/([a-z0-9-]+)\//); if (m) it.el.setAttribute("data-gid", m[1]);
    });
    row.addEventListener("click", function (e) {
      var el = e.target.closest(".tile, .mini"); if (!el) return;
      var i = items.findIndex(function (it) { return it.el === el; });
      if (i !== sel) { e.preventDefault(); select(i, true); }
    });
    row.addEventListener("mouseover", function (e) {
      var el = e.target.closest(".tile, .mini"); if (!el) return;
      var i = items.findIndex(function (it) { return it.el === el; });
      if (i >= 0 && i !== sel) select(i, false);
    });
    shelf.querySelector(".l").onclick = function () { glideBy(row, -Math.max(320, row.clientWidth * 0.6)); };
    shelf.querySelector(".r").onclick = function () { glideBy(row, Math.max(320, row.clientWidth * 0.6)); };
    document.addEventListener("keydown", function (e) {
      if (games.classList.contains("hidden") || !ov.hidden) return;
      var t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      if (e.key === "ArrowRight") { e.preventDefault(); select(Math.min(items.length - 1, sel + 1), true); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); select(Math.max(0, sel - 1), true); }
      else if (e.key === "Enter" && sel >= 0 && !(t && t.closest && t.closest("a,button"))) { items[sel].el.click(); }
    });
    setupNav();
    var c = items.findIndex(function (it) { return it.el.getAttribute("data-gid") === "city-sim"; });
    select(c >= 0 ? c : 0, false);
  }
  function isCity(el) { return /games\/city-sim\//.test(el.getAttribute("href") || ""); }
  function isFakeGrok(el) { return el.id === "fake-grok-tile" || /games\/fake-grok\//.test(el.getAttribute("href") || ""); }
  function rank(el) { return isFakeGrok(el) ? 0 : isCity(el) ? 1 : 2; }


  /* v2.4.29 XP Shop overlay */
  var shopCat = "account";
  function renderShop(body) {
    var S = window.GrokShop;
    body.innerHTML = '<div class="gs-shop"><div class="gs-cats"></div><div class="gs-msg"></div><div class="gs-grid"></div></div>';
    if (!S) { body.querySelector(".gs-msg").textContent = "Shop is loading, try again in a moment."; return; }
    var cats = [["account", "Account"], ["casino", "Casino"], ["citysim", "City Sim"], ["hillio", "Hill.io"], ["tankio", "Tank.io"], ["toursim", "Tour Sim"]];
    var catsEl = body.querySelector(".gs-cats"), grid = body.querySelector(".gs-grid"), msg = body.querySelector(".gs-msg");
    var xpNow = function () { var p = document.getElementById("gg-xp-pill"); var m = p && /[\d,]+/.exec(p.textContent || ""); return m ? m[0] + " XP" : ""; };
    function draw() {
      if (!body.contains(grid)) return;
      catsEl.innerHTML = cats.map(function (c) { return '<button type="button" data-cat="' + c[0] + '"' + (c[0] === shopCat ? ' class="on"' : "") + '>' + c[1] + "</button>"; }).join("") + '<span class="gs-bal">' + xpNow() + "</span>";
      var st = S.get();
      grid.innerHTML = S.ITEMS.filter(function (it) { return it.cat === shopCat; }).map(function (it) {
        var owned = S.owns(it.id), eq = it.unlock ? owned : (st.eq[it.slot] === it.id || (it.free && !st.eq[it.slot]));
        var sw = it.c ? (it.c === "rainbow" ? "background:linear-gradient(135deg,#ff4d4d,#ffd24a,#3ddc84,#4fc3f7,#b26bff)" : "background:" + it.c) : "background:linear-gradient(135deg,#1e293b,#0f172a)";
        var label = it.label || (it.slot === "name" ? "Aa" : "");
        var btn = eq ? '<button type="button" disabled>Equipped</button>' : owned && it.unlock ? '<button type="button" disabled>Unlocked</button>' : owned ? '<button type="button" class="alt" data-eq="' + it.id + '">Equip</button>' : '<button type="button" data-buy="' + it.id + '">Buy</button>';
        if (eq && it.slot !== "accent" && it.slot !== "felt" && it.slot !== "back" && owned) btn = '<button type="button" class="alt" data-uneq="' + it.slot + '">Equipped · Unequip</button>';
        return '<div class="gs-item' + (eq ? " eq" : "") + '"><div class="gs-sw" style="' + sw + '">' + esc(label) + '</div><b>' + esc(it.name) + '</b><span class="gs-price">' + (it.price ? it.price.toLocaleString() + " XP" : "Free") + "</span>" + btn + "</div>";
      }).join("");
    }
    catsEl.addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) { shopCat = b.getAttribute("data-cat"); msg.textContent = ""; draw(); } });
    grid.addEventListener("click", async function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      msg.style.color = "#fca5a5"; msg.textContent = "";
      try {
        if (b.hasAttribute("data-buy")) { b.disabled = true; b.textContent = "Buying..."; await S.buy(b.getAttribute("data-buy")); msg.style.color = "#6ee7a8"; msg.textContent = "Purchased and equipped."; }
        else if (b.hasAttribute("data-eq")) await S.equip(S.item(b.getAttribute("data-eq")).slot, b.getAttribute("data-eq"));
        else if (b.hasAttribute("data-uneq")) await S.equip(b.getAttribute("data-uneq"), null);
      } catch (err) { msg.textContent = (err && err.message) || "Could not complete that."; }
      setTimeout(draw, 300);
    });
    S.on(function () { draw(); });
    S.ready().then(draw);
  }

  var ov;
  function setupNav() {
    ov = document.createElement("div"); ov.className = "cd-ov"; ov.hidden = true;
    ov.innerHTML = '<div class="cd-box"><div class="hd"><span class="t"></span><span><a class="full" target="_blank" rel="noopener">Open full page</a><button class="x" type="button" aria-label="Close">&times;</button></span></div><div class="body" style="flex:1;display:flex;min-height:0"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener("click", function (e) { if (e.target === ov) closeOv(); });
    ov.querySelector(".x").onclick = closeOv;
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ov.hidden) closeOv(); });
    var nav = document.getElementById("navlinks");
    var tabs = [["Games", "games"], ["Season Pass", "games/pass/index.html"], ["Leaderboard", "games/leaderboard/index.html"], ["Online", "online"], ["Friends", "games/friends/index.html"], ["Messages", "games/messages/index.html"], ["Shop", "shop"]];
    var GA = window.GrokAuth, uid = GA && GA.currentUid && GA.currentUid();
    var email = ""; try { email = (firebase.auth().currentUser || {}).email || ""; } catch (e) {}
    nav.innerHTML = tabs.map(function (t, i) { return '<button type="button" data-tab="' + esc(t[1]) + '"' + (i === 0 ? ' class="on"' : "") + '>' + t[0] + "</button>"; }).join("");
    nav.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tab]"); if (!b) return;
      var k = b.getAttribute("data-tab");
      nav.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      if (k === "games") { closeOv(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      openOv(b.textContent, k);
    });
    xpBadge();
    bossTabWatch();
  }
  // v2.4.33: Boss tab only for James G. and Caleb C. Hidden by default; re-checked on auth changes and profile load.
  function isBossUser() {
    // v2.4.50: Boss tab by account UID / login email only (display names can be copied by anyone)
    var GA = window.GrokAuth; if (!GA) return false;
    var uid = ""; try { uid = (GA.currentUid && GA.currentUid()) || ""; } catch (e) {}
    if (!uid) return false;
    var BOSS_UIDS = ["Mv5DlgpDkKdNcAo2ET19icf67ho1", "BKeKj1pDptdGCmWXz2reyxEQjKm1", "OICqpY2gKnNWP7tLKrdo5oBPydC2", "CKv4l62d1oNFyIRvw0bhJILPKMh2"];
    if (BOSS_UIDS.indexOf(uid) >= 0) return true;
    var email = ""; try { email = ((firebase.auth().currentUser || {}).email || "").toLowerCase(); } catch (e) {}
    return /^calebboss\d*@users\.grok-games-hub\.web\.app$/.test(email) || /^jamesgregory5@users\.grok-games-hub\.web\.app$/.test(email);
  }
  function syncBossTab() {
    var nav = document.getElementById("navlinks"); if (!nav || !nav.querySelector("[data-tab]")) return;
    var b = nav.querySelector('[data-tab="boss/index.html"]'), show = isBossUser();
    if (show && !b) { b = document.createElement("button"); b.type = "button"; b.setAttribute("data-tab", "boss/index.html"); b.textContent = "Boss"; nav.appendChild(b); }
    else if (!show && b) { if (b.classList.contains("on")) closeOv(); b.remove(); }
  }
  function bossTabWatch() {
    syncBossTab();
    setInterval(syncBossTab, 1500);
    try { firebase.auth().onAuthStateChanged(function () { setTimeout(syncBossTab, 300); }); } catch (e) {}
    if (window.GrokAuth && GrokAuth.onPass) GrokAuth.onPass(function () { syncBossTab(); });
    new MutationObserver(syncBossTab).observe(document.getElementById("userbar") || document.body, { childList: true, subtree: true, characterData: true });
  }
  function openOv(title, k) {
    var body = ov.querySelector(".body"), full = ov.querySelector(".full"), panel = document.getElementById("online-panel");
    ov.querySelector(".t").textContent = title;
    body.innerHTML = "";
    ov.classList.remove("cd-show");
    setTimeout(function () { if (!ov.hidden) ov.classList.add("cd-show"); }, 120);
    if (k === "shop") { full.hidden = true; renderShop(body); }
    else if (k === "online") {
      full.hidden = true;
      if (panel) { panel.classList.add("cd-in-ov"); body.appendChild(panel); }
    } else {
      full.hidden = false; full.href = k;
      var f = document.createElement("iframe"); f.src = k; f.title = title; body.appendChild(f);
      f.addEventListener("load", function () {
        var pth = ""; try { pth = f.contentWindow.location.pathname; } catch (e) { return; }
        if (pth === "/" || pth === "/index.html") { closeOv(); return; }
        if (/\/games\/(?!friends|messages|leaderboard|pass|spectate)/.test(pth)) { try { window.top.location.href = f.contentWindow.location.href; } catch (e) {} }
      });
    }
    ov.hidden = false;
    document.body.classList.add("cd-leaving");
    requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add("cd-show"); }); });
  }
  function closeOv() {
    if (!ov || ov.hidden) return;
    var panel = document.getElementById("online-panel");
    if (panel && panel.classList.contains("cd-in-ov")) { panel.classList.remove("cd-in-ov"); games.insertBefore(panel, games.firstChild); }
    ov.classList.remove("cd-show");
    document.body.classList.remove("cd-leaving");
    setTimeout(function () { if (!ov.classList.contains("cd-show")) { ov.querySelector(".body").innerHTML = ""; ov.hidden = true; var panel = document.getElementById("online-panel"); if (panel && panel.classList.contains("cd-in-ov")) { panel.classList.remove("cd-in-ov"); games.insertBefore(panel, games.firstChild); } } }, 240);
    var nav = document.getElementById("navlinks"); nav.querySelectorAll("button").forEach(function (x, i) { x.classList.toggle("on", i === 0); });
  }
  function xpBadge() {
    // v2.4.41: badge + tier read live from Firestore pass/<uid> (same value as Season Pass / leaderboard) plus casino offset
    var bar = document.getElementById("userbar"), live = null, adj = 0, subbed = false;
    var tick = function () {
      var card = bar && bar.querySelector(".mcard");
      if (!card) return;
      var GA = window.GrokAuth;
      if (!subbed && GA && GA.currentUid && GA.currentUid() && GA.firestore && GA.firestore()) {
        subbed = true;
        var uid = GA.currentUid();
        try { GA.firestore().collection("pass").doc(uid).onSnapshot(function (s) { live = s.exists ? s.data() : null; tick(); }, function () {}); } catch (e) {}
        try { if (window.firebase && firebase.database && firebase.apps.length) firebase.database().ref("casinoplay/" + uid + "/adj").on("value", function (s) { adj = Number(s.val()) || 0; tick(); }); } catch (e) {}
      }
      var b = card.querySelector(".cd-xp");
      if (!b) { b = document.createElement("span"); b.className = "cd-xp"; var so = card.querySelector(".signout"); card.insertBefore(b, so); }
      var p = live || (GA && GA.passInfo && GA.passInfo());
      var txt = null, sx = 0;
      if (p && GA) { sx = p.season === GA.etSeason() ? Math.max(0, Math.floor(Number(p.xp) || 0)) : 0; txt = Math.max(0, Math.floor(sx + adj)).toLocaleString(); }
      else { var pb = document.querySelector("#gg-xp-pill b"); if (pb && /\d/.test(pb.textContent || "")) txt = pb.textContent.trim(); }
      if (txt === null) { if (!b.textContent) b.style.display = "none"; return; }
      b.textContent = txt + " XP";
      b.style.display = "";
      var chip = document.getElementById("pass-chip");
      if (chip && p && GA) chip.textContent = "Tier " + Math.min(20, Math.floor(Math.max(0, sx + adj) / 250)) + " \u00b7 " + (p.n || 0) + "-day streak";
    };
    tick(); setInterval(tick, 1500);
    if (window.GrokAuth && GrokAuth.onPass) GrokAuth.onPass(tick);
  }
  new MutationObserver(build).observe(tiles, { childList: true });
  build();
  // v2.4.79: small Panic button in the hub top bar (shortcut hint)
  (function () {
    var nav = document.getElementById("navlinks"); if (!nav || document.getElementById("gg-panic-btn")) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "gg-panic-btn"; b.textContent = "Panic (` / Shift+Esc)";
    b.title = "Hide this page behind study notes. Press ` or Shift+Esc to switch back.";
    b.style.cssText = "margin-left:6px;padding:3px 9px;font:600 11px Arial,Helvetica,sans-serif;color:#9aa3ad;background:transparent;border:1px solid #3a424b;border-radius:999px;cursor:pointer;opacity:.8;white-space:nowrap";
    b.addEventListener("click", function () { if (window.GGPanic) window.GGPanic.on(); });
    nav.parentNode.insertBefore(b, nav.nextSibling);
  })();
})();
