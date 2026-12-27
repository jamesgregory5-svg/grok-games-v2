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
    "city-sim": "Win an online match to earn 50 XP.",
    "hillio": "Win an online match to earn 50 XP.",
    "tour-sim": "Play an online round to earn 50 XP.",
    "tankio": "Earn 1 XP for every 150 points you score, up to 100 XP per life and 400 XP per day.",
    "casino": "Winning at the casino adds XP, and losing takes some away.",
    "deeeepio": "Earn 10 XP for each kill, plus 15 XP at tier 5, 25 XP for reaching Shark, and 40 XP for reaching an Apex animal.",
    "holeio": "Earn 10 XP for each hole you swallow, 15, 25, or 40 XP for growing bigger, and 30 XP for finishing first.",
    "slitherio": "Earn 10 XP for each snake you eliminate, plus 15, 25, or 50 XP as your snake grows longer.",
    "chess": "Earn 50 XP for an online win or 20 XP for an online draw or a win against a bot, up to 250 XP per day.",
    "impostor": "Earn 25 XP for playing and 80 XP for winning.",
    "uno": "Earn 25 XP for playing plus 100 XP for winning, or 150 XP for winning a bonus game.",
    "plague": "Earn 25 XP for playing and 100 XP for winning.",
    "pass": "Earn 100 to 250 XP for your daily login streak and 25 XP per game for playing each day.",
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

  var THUMBS = { plague: "plague.jpg", impostor: "impostor.jpg", uno: "uno.jpg", deeeepio: "deeeepio.svg", holeio: "holeio.svg", slitherio: "slitherio.svg", chess: "chess.svg", hillio: "hillio.jpg", tankio: "tankio.svg", "grok-snake": "grok-snake.svg", g2048: "g2048.svg", "2048": "g2048.svg", "mlb-gm": "../img/mlb.jpg", "grok-blast": "grok-blast.svg", "grok-asylum": "grok-asylum.svg", feed: "feed.svg", "fake-grok": "fake-grok.jpg", "roast-battles": "roast-battles.svg", "contexto": "contexto.svg" };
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
    h.innerHTML = '<div class="bg"></div><div class="shade"></div>' +
      '<div class="cd-feature"><div class="art"></div><div class="txt"><div class="kicker">Featured game</div><h2></h2><p></p><a class="cd-play" href="#">&#9654; Play</a></div></div>' +
      '<section class="cd-progress" id="cd-progress" aria-label="Your XP">' +
      '<div class="cd-progress-head"><h3>Your XP</h3><div><button type="button" data-xp-nav="games/pass/index.html">Season Pass</button><button type="button" data-xp-nav="shop">Shop</button></div></div>' +
      '<p class="cd-explain">XP is season points. Use XP to move up the Season Pass and buy items in the Shop.</p>' +
      '<div class="cd-stats"><strong class="cd-current">Loading XP…</strong><strong class="cd-tier"></strong><span class="cd-next"></span></div>' +
      '<div class="cd-meter" role="progressbar" aria-label="Progress to next tier" aria-valuemin="0" aria-valuemax="250" aria-valuenow="0"><i></i></div>' +
      '<p class="cd-tiernote">Every 250 XP moves you up one tier, up to tier 180. Buying from the Shop subtracts XP, which can lower your tier.</p>' +
      '<div class="cd-xpinfo"></div></section>';
    h.addEventListener("click", function (e) {
      var b = e.target.closest("[data-xp-nav]"); if (!b) return;
      var target = document.querySelector('#navlinks [data-tab="' + b.getAttribute("data-xp-nav") + '"]');
      if (target) target.click();
    });
    return h;
  }
  function updateProgress(value) {
    var box = document.getElementById("cd-progress"); if (!box) return;
    if (value === null) {
      box.querySelector(".cd-current").textContent = "XP not available yet";
      box.querySelector(".cd-tier").textContent = "";
      box.querySelector(".cd-next").textContent = "Sign in to see your XP.";
      return;
    }
    var xp = Math.max(0, Math.floor(Number(value) || 0));
    var tier = Math.min(180, Math.floor(xp / 250));
    var max = tier >= 180, progress = max ? 250 : xp % 250;
    box.querySelector(".cd-current").textContent = xp.toLocaleString() + " XP";
    box.querySelector(".cd-tier").textContent = "Tier " + tier + " of 180";
    box.querySelector(".cd-next").textContent = max ? "You've reached the highest tier!" : (250 - progress).toLocaleString() + " XP until tier " + (tier + 1);
    var meter = box.querySelector(".cd-meter");
    meter.setAttribute("aria-valuenow", String(progress));
    meter.querySelector("i").style.width = (progress / 250 * 100) + "%";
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
    play.target = it.el.target || "";
    var x = XP[gid] || "Earn 100 to 250 XP for your daily login streak and 25 XP for playing each day.";
    h.querySelector(".cd-xpinfo").innerHTML = "<b>" + esc(it.name) + ":</b> " + esc(x);
    if (scroll) it.el.scrollIntoView({ block: "nearest" });
  }
  function build() {
    if (built) return;
    var els = [].slice.call(tiles.children).concat([].slice.call(more.children));
    if (!els.length) return;
    built = true;
    document.body.classList.add("cd");
    var link = document.createElement("link"); link.rel = "stylesheet"; link.href = "v2/console.css?v=2.4.140"; var crimsonLink = document.getElementById("gg-crimson-css"); if (crimsonLink && crimsonLink.parentNode === document.head) document.head.insertBefore(link, crimsonLink); else document.head.appendChild(link); var hubReady=function(){ document.documentElement.classList.add("gg-hub-ready"); }; link.addEventListener("load", hubReady); link.addEventListener("error", hubReady); setTimeout(hubReady, 4000);
    var main = tiles.parentElement;
    var h = hero(); games.parentElement.insertBefore(h, games);
    var dailyPanel = document.createElement("div"); dailyPanel.id = "cd-daily";
    h.parentElement.insertBefore(dailyPanel, h.nextSibling);
    var dailyLive = null, dailyUid = "";
    function drawDaily() {
      var GA = window.GrokAuth, P = window.GGProgress;
      if (!P) return;
      var uid = GA && GA.currentUid ? GA.currentUid() : "";
      if (uid && uid !== dailyUid && GA.firestore && GA.firestore()) {
        dailyUid = uid; dailyLive = null;
        try {
          GA.firestore().collection("pass").doc(uid).onSnapshot(function (snap) {
            if (dailyUid !== uid) return;
            dailyLive = snap.exists ? snap.data() : null;
            if (window.GGProgress) window.GGProgress.render(dailyPanel, dailyLive || (GA.passInfo && GA.passInfo()), true);
          }, function () {});
        } catch (e) {}
      }
      if (!uid) { dailyUid = ""; dailyLive = null; }
      var p = dailyLive || (GA && GA.passInfo && GA.passInfo());
      P.render(dailyPanel, p, !!uid);
    }
    window.addEventListener("gg-progress-ready", drawDaily);
    drawDaily(); setInterval(drawDaily, 1500);
    var shelf = document.createElement("section"); shelf.className = "cd-shelf";
    shelf.innerHTML = '<div class="cd-library-head"><div><h3>Your games</h3><span class="cd-hint">Click any game to open it.</span></div>' +
      '<div class="cd-filters" role="group" aria-label="Filter games by category"></div>' +
      '<input id="cd-search" type="search" placeholder="Search games by name" aria-label="Search games by name" autocomplete="off"></div>' +
      '<div class="cd-row" id="cd-row"></div><div class="cd-empty" hidden><p>No games match your search.</p><button type="button">Show all games</button></div>';
    main.insertBefore(shelf, tiles);
    var row = shelf.querySelector("#cd-row");
    var groups = [
      { id: "quick", label: "Quick access", ids: ["fake-grok", "city-sim"] },
      { id: "sports", label: "Sports", ids: ["tour-sim", "mlb-gm", "pong"] },
      { id: "io", label: ".io games", ids: ["deeeepio", "holeio", "slitherio", "tankio", "hillio"] },
      { id: "party", label: "Cards & party", ids: ["casino", "uno", "impostor", "chess", "roast-battles"] },
      { id: "other", label: "Other", ids: [] }
    ];
    groups.forEach(function (g) {
      g.el = document.createElement("section"); g.el.className = "cd-group cd-group-" + g.id;
      g.el.innerHTML = '<h4>' + esc(g.label) + ' <span></span></h4><div class="cd-grid"></div>';
      row.appendChild(g.el);
    });
    els.sort(function (a, b) { return rank(a) - rank(b); });
    els.forEach(function (el) {
      var it = entry(el); items.push(it);
      if (el.classList.contains("tile")) el.setAttribute("data-name", it.name);
      var gid0 = it.id === "fake-grok" ? "fake-grok" : ((el.getAttribute("href") || "").match(/games\/([a-z0-9-]+)\//) || [])[1];
      if (THUMBS[gid0]) { var ae = el.querySelector(".art, .ic"); if (ae) { ae.style.backgroundImage = 'url("v2/thumbs/' + THUMBS[gid0] + '")'; it.bg = 'url("' + new URL(ae.style.backgroundImage.slice(5, -2).replace(/"/g, ""), location.href).href + '")'; it.img = true; } }
      var gid = gid0 || it.id;
      if (gid0) el.setAttribute("data-gid", gid0);
      it.gid = gid;
      var group = groups.filter(function (g) { return g.ids.indexOf(gid) >= 0; })[0] || groups[groups.length - 1];
      it.group = group.id;
      el.setAttribute("aria-label", "Open " + it.name);
      group.el.querySelector(".cd-grid").appendChild(el);
    });
    var search = shelf.querySelector("#cd-search"), filters = shelf.querySelector(".cd-filters"), active = "all";
    [{ id: "all", label: "All" }].concat(groups.slice(1)).forEach(function (g) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = g.label; b.setAttribute("data-filter", g.id); filters.appendChild(b);
    });
    function norm(v) { return String(v || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
    function filter() {
      var q = norm(search.value), total = 0;
      items.forEach(function (it) {
        var alias = it.gid === "casino" ? "Grok Casino" : it.gid === "mlb-gm" ? "MLB GM Mode" : "";
        var match = (!q || norm(it.name + " " + alias).indexOf(q) >= 0) && (active === "all" || it.group === active);
        it.el.classList.toggle("cd-filtered", !match);
        if (match) total++;
      });
      groups.forEach(function (g) {
        var n = items.filter(function (it) { return it.group === g.id && !it.el.classList.contains("cd-filtered"); }).length;
        g.el.hidden = n === 0;
        g.el.querySelector("h4 span").textContent = n;
      });
      row.classList.toggle("cd-is-filtered", !!q || active !== "all");
      shelf.querySelector(".cd-empty").hidden = total !== 0;
      if (simpleHome) syncSimple();
      filters.querySelectorAll("button").forEach(function (b) {
        var on = b.getAttribute("data-filter") === active;
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
      });
    }
    search.addEventListener("input", filter);
    search.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        var first = row.querySelector(".cd-grid > a:not(.cd-filtered)");
        if (first && search.value.trim()) first.click();
      } else if (e.key === "Escape") { search.value = ""; filter(); }
    });
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("[data-filter]"); if (!b) return;
      active = b.getAttribute("data-filter"); filter();
    });
    shelf.querySelector(".cd-empty button").onclick = function () { search.value = ""; active = "all"; filter(); search.focus(); };
    filter();
    /* Search-and-play hub: calm first screen, library revealed by search or scrolling. */
    var simpleHome = document.createElement("section");
    simpleHome.id = "hs-home";
    simpleHome.setAttribute("data-ggt-preserve", "");
    simpleHome.innerHTML = '<div class="hs-center"><div class="hs-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg></div>' +
      '<div class="hs-recent"><h2 id="hs-recent-title">Recent games</h2><div class="hs-recent-row"></div></div>' +
      '<button type="button" class="hs-show-all" aria-controls="cd-row"><span>Show all games</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg></button></div>';
    var sideLayout = document.createElement("div");
    sideLayout.className = "hs-layout";
    sideLayout.appendChild(simpleHome.querySelector(".hs-center"));
    simpleHome.appendChild(sideLayout);
    games.parentElement.insertBefore(simpleHome, games);
    simpleHome.querySelector(".hs-search").appendChild(search);
    main.appendChild(h);
    main.appendChild(dailyPanel);
    document.body.classList.add("hs");

    var simpleBrowsed = false, simpleSearching = false, recentSignature = "";
    var recentRow = simpleHome.querySelector(".hs-recent-row");
    function recentKey() {
      var uid = "";
      try { uid = window.GrokAuth && GrokAuth.currentUid ? GrokAuth.currentUid() || "" : ""; } catch (e) {}
      return "gg-recent-games-" + (uid || "guest");
    }
    function readRecent() {
      try { var a = JSON.parse(localStorage.getItem(recentKey()) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; }
    }
    function rememberGame(gid) {
      if (!gid) return;
      try {
        var a = readRecent().filter(function (id) { return id !== gid; });
        a.unshift(gid);
        localStorage.setItem(recentKey(), JSON.stringify(a.slice(0, 10)));
      } catch (e) {}
    }
    function drawRecent() {
      var byId = {};
      items.forEach(function (it) { byId[it.gid] = it; });
      var ids = readRecent();
      if (!ids.some(function (id) { return byId[id]; })) {
        try {
          var p = dailyLive || (window.GrokAuth && GrokAuth.passInfo && GrokAuth.passInfo());
          if (p && p.daily && Array.isArray(p.daily.games)) ids = p.daily.games.slice().reverse();
        } catch (e) {}
      }
      var chosen = [];
      ids.forEach(function (id) {
        if (id === "g2048") id = "2048";
        if (id === "fake-grok" || id === "casino") return; // Grok and Casino have their own cards beside the recent games.
        if (byId[id] && chosen.indexOf(byId[id]) < 0 && chosen.length < 5) chosen.push(byId[id]);
      });
      var isRecent = chosen.length > 0;
      if (!isRecent) {
        ["city-sim", "tour-sim", "deeeepio", "slitherio", "tankio"].forEach(function (id) { if (byId[id]) chosen.push(byId[id]); });
        if (!chosen.length) chosen = items.filter(function (it) { return it.gid !== "fake-grok" && it.gid !== "casino"; }).slice(0, 5);
      }
      var sig = (isRecent ? "recent:" : "default:") + chosen.map(function (it) { return it.gid; }).join(",");
      if (sig === recentSignature) return;
      recentSignature = sig;
      simpleHome.querySelector("#hs-recent-title").textContent = isRecent ? "Recent games" : "Quick access";
      recentRow.innerHTML = "";
      chosen.forEach(function (it) { recentRow.appendChild(simpleGame(it)); });
    }
    function simpleGame(it) {
        var a = document.createElement("a");
        a.className = "hs-game";
        a.href = it.el.href;
        if (it.el.target) a.target = it.el.target;
        a.setAttribute("data-recent-gid", it.gid);
        a.setAttribute("aria-label", "Open " + it.name);
        var pic = document.createElement("span");
        pic.className = "hs-pic";
        pic.setAttribute("data-ggt-preserve", "");
        var original = it.el.querySelector(".art, .ic");
        if (original) pic.style.background = original.style.background || original.style.backgroundImage || it.bg;
        if (original && original.style.backgroundImage) {
          pic.style.backgroundImage = original.style.backgroundImage;
        }
        pic.style.backgroundSize = "cover";
        pic.style.backgroundPosition = "center";
        var label = document.createElement("span");
        label.className = "hs-name";
        label.textContent = it.name;
        a.appendChild(pic); a.appendChild(label);
        return a;
    }
    var sideCasino = items.filter(function (it) { return it.gid === "casino"; })[0];
    if (sideCasino) {
      var casinoCard = simpleGame(sideCasino);
      casinoCard.id = "hs-casino";
      casinoCard.querySelector(".hs-name").textContent = "Casino";
      casinoCard.setAttribute("aria-label", "Open Casino");
      sideLayout.appendChild(casinoCard);
    }
    var sideGrok = items.filter(function (it) { return it.gid === "fake-grok"; })[0];
    if (sideGrok) {
      var grokCard = simpleGame(sideGrok);
      grokCard.id = "hs-grok";
      sideLayout.insertBefore(grokCard, sideLayout.firstChild);
    }
    function trackGameClick(e) {
      if (e.type === "auxclick" && e.button !== 1) return;
      var a = e.target.closest && e.target.closest("a");
      if (!a) return;
      var gid = a.getAttribute("data-recent-gid") || a.getAttribute("data-gid");
      if (!gid && a.classList.contains("cd-play") && items[sel]) gid = items[sel].gid;
      if (gid) rememberGame(gid);
    }
    document.addEventListener("click", trackGameClick, true);
    document.addEventListener("auxclick", trackGameClick, true);
    drawRecent();
    window.addEventListener("pageshow", drawRecent);
    window.addEventListener("storage", drawRecent);
    setInterval(drawRecent, 1500);

    function syncSimple() {
      var wasSearching = simpleSearching;
      simpleSearching = !!search.value.trim();
      var open = simpleSearching || simpleBrowsed;
      document.body.classList.toggle("hs-open", open);
      document.body.classList.toggle("hs-searching", simpleSearching);
      shelf.querySelector("h3").textContent = simpleSearching ? "Search results" : "Your games";
      [games, h, dailyPanel].forEach(function (el) { el.inert = !open; });
      simpleHome.querySelector(".hs-show-all").setAttribute("aria-expanded", String(open));
      if (simpleSearching && !wasSearching) window.scrollTo({ top: 0, behavior: "instant" });
      if (!simpleSearching && wasSearching && !simpleBrowsed) window.scrollTo({ top: 0, behavior: "instant" });
    }
    function browseSimple() {
      if (simpleBrowsed) return;
      simpleBrowsed = true;
      syncSimple();
    }
    function simpleActive() {
      return !games.classList.contains("hidden") && (!ov || ov.hidden);
    }
    window.addEventListener("scroll", function () {
      if (!simpleActive()) return;
      if (window.scrollY > 8) browseSimple();
    }, { passive: true });
    window.addEventListener("wheel", function (e) {
      if (simpleActive() && e.deltaY > 0) browseSimple();
    }, { passive: true });
    var touchStartY = null;
    window.addEventListener("touchstart", function (e) { touchStartY = e.touches[0] ? e.touches[0].clientY : null; }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      if (simpleActive() && touchStartY !== null && e.touches[0] && touchStartY - e.touches[0].clientY > 12) browseSimple();
    }, { passive: true });
    document.addEventListener("keydown", function (e) {
      if (!simpleActive()) return;
      var t = e.target;
      if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) {
        if (t === search && e.key === "ArrowDown") {
          e.preventDefault();
          browseSimple();
          scrollToLibrary();
        }
        return;
      }
      if (["ArrowDown", "PageDown", "End", "ArrowLeft", "ArrowRight"].indexOf(e.key) >= 0 ||
          (e.key === " " && !(t && t.closest && t.closest("button,a")))) browseSimple();
      if (e.key === "/") { e.preventDefault(); search.focus(); }
    }, true);
    function scrollToLibrary() {
      var top = shelf.getBoundingClientRect().top + window.scrollY - 88;
      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "instant" : "smooth" });
    }
    simpleHome.querySelector(".hs-show-all").addEventListener("click", function () {
      search.value = "";
      active = "all";
      simpleBrowsed = true;
      filter();
      scrollToLibrary();
    });
    shelf.querySelector(".cd-empty button").addEventListener("click", browseSimple);
    document.getElementById("navlinks").addEventListener("click", function (e) {
      var b = e.target.closest('[data-tab="games"]');
      if (!b) return;
      search.value = "";
      active = "all";
      simpleBrowsed = false;
      window.scrollTo({ top: 0, behavior: "instant" });
      filter();
    });
    syncSimple();
    function preview(e) {
      var el = e.target.closest(".tile, .mini"); if (!el) return;
      var i = items.findIndex(function (it) { return it.el === el; });
      if (i >= 0 && i !== sel) select(i, false);
    }
    row.addEventListener("mouseover", preview);
    row.addEventListener("focusin", preview);
    document.addEventListener("keydown", function (e) {
      if (games.classList.contains("hidden") || !ov.hidden) return;
      var t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var visible = [].slice.call(row.querySelectorAll(".cd-grid > a:not(.cd-filtered)")).map(function (el) { return items.findIndex(function (it) { return it.el === el; }); });
        if (!visible.length) return;
        var pos = visible.indexOf(sel);
        pos = pos < 0 ? 0 : Math.max(0, Math.min(visible.length - 1, pos + (e.key === "ArrowRight" ? 1 : -1)));
        select(visible[pos], true);
      } else if (e.key === "Enter" && sel >= 0 && !(t && t.closest && t.closest("a,button"))) {
        if (!items[sel].el.classList.contains("cd-filtered")) items[sel].el.click();
      }
    });
    setupNav();
    var c = items.findIndex(function (it) { return it.el.getAttribute("data-gid") === "city-sim"; });
    select(c >= 0 ? c : 0, false);
  }
  function isCity(el) { return /games\/city-sim\//.test(el.getAttribute("href") || ""); }
  function isFakeGrok(el) { return el.id === "fake-grok-tile" || /games\/fake-grok\//.test(el.getAttribute("href") || ""); }
  function rank(el) { return isFakeGrok(el) ? 0 : isCity(el) ? 1 : 2; }


  /* v2.4.29 XP Shop overlay */
  var shopCat = "new";
  var shopInitialType = "";
  function renderShop(body) {
    var S = window.GrokShop;
    body.innerHTML = '<div class="gs-shop gs-expanded"><div class="gs-top"><div><h2>XP Shop</h2><p>Spend your season XP on items for your profile, the hub, and your games. Buying an item subtracts its price from your XP.</p></div><span class="gs-bal"></span></div>' +
      '<div class="gs-next" aria-label="Next shop reward"></div><div class="gs-layout"><aside class="gs-cats" aria-label="Shop categories"></aside><div class="gs-main"><div class="gs-tools"><input type="search" class="gs-search" placeholder="Search all shop items" aria-label="Search all shop items"><label><input type="checkbox" class="gs-owned"> Owned only</label><span class="gs-count" aria-live="polite"></span></div><div class="gs-msg" role="status"></div><div class="gs-grid"></div></div></div></div>';
    if (!S) { body.querySelector(".gs-msg").textContent = "Shop is loading, try again in a moment."; return; }
    var sections = [
      ["Browse", [["elite", "👑 Elite Vault"], ["new", "New items"], ["all", "All items"], ["owned", "My items"]]],
      ["Profile & hub", [["shop-profile", "Profile"], ["shop-hub", "Themes & hub"]]],
      [".io games & arcade", [["slitherio", "Slither.io"], ["tankio", "Tank.io"], ["deeeepio", "Deeeep.io"], ["holeio", "Hole.io"], ["hillio", "Hill.io"], ["pong", "Pong"], ["groksnake", "Grok Snake"], ["blast", "Grok Blast"]]],
      ["Cards, board & puzzles", [["casino", "Casino"], ["uno", "Live Uno"], ["chess", "Chess"], ["puzzles", "2048"], ["contexto", "Contexto"]]],
      ["Worlds & sports", [["citysim", "City Sim"], ["toursim", "Tour Sim"]]]
    ];
    var names = {};
    sections.forEach(function (sec) { sec[1].forEach(function (c) { names[c[0]] = c[1]; }); });
    var hubSlots = ["accent", "hubbg", "hubcards", "cursor"];
    function displayCat(it) {
      if (it.cat === "account") return hubSlots.indexOf(it.slot) >= 0 ? "shop-hub" : "shop-profile";
      return it.cat;
    }
    var otherCats = [];
    S.ITEMS.forEach(function (it) {
      var c = displayCat(it);
      if (!names[c] && otherCats.indexOf(c) < 0) otherCats.push(c);
    });
    if (otherCats.length) {
      sections.push(["Other", otherCats.map(function (c) { return [c, c]; })]);
      otherCats.forEach(function (c) { names[c] = c; });
    }
    var slotOrder = ["avatar", "avcolor", "frame", "name", "title", "chatbubble", "accent", "hubbg", "hubcards", "cursor",
      "slitherskin", "slitherhat", "tankskin", "tanktrail", "deepskin", "deephat", "holeskin",
      "hillfighter", "hillaura", "hillko", "pongball", "pongcourt", "snakeskin", "snakefood", "snakeboard",
      "blastgems", "blastboard", "felt", "back", "unoface", "unoback", "unotable",
      "chesspieces", "chessboard", "tilepuzzle", "boardpuzzle", "contextotheme", "cityweapon", "carpaint", "tourtrail"];
    var catOrder = [];
    sections.forEach(function (sec) {
      if (sec[0] !== "Browse") sec[1].forEach(function (c) { catOrder.push(c[0]); });
    });
    function rank(order, value) { var n = order.indexOf(value); return n < 0 ? order.length : n; }
    function compareShopItems(a, b) {
      return rank(catOrder, displayCat(a)) - rank(catOrder, displayCat(b)) ||
        rank(slotOrder, a.slot) - rank(slotOrder, b.slot) ||
        (a.price || 0) - (b.price || 0) ||
        String(a.name).localeCompare(String(b.name));
    }
    var shopType = shopInitialType || "";
    shopInitialType = "";
    var slotNames = {
      name:"Name colors", title:"Titles", accent:"Theme colors", frame:"Profile frames", avatar:"Avatar pictures", avcolor:"Avatar backgrounds",
      hubbg:"Backgrounds", hubcards:"Hub game cards", cursor:"Hub cursors", chatbubble:"Message bubbles",
      felt:"Table felt", back:"Card backs", tankskin:"Tank skins", tanktrail:"Bullet colors",
      hillaura:"Auras", hillko:"KO bursts", hillfighter:"Fighters", cityweapon:"Weapons", carpaint:"Car paints", tourtrail:"Trails",
      slitherskin:"Snake skins", slitherhat:"Snake hats", deepskin:"Animal skins", deephat:"Animal hats", holeskin:"Hole skins",
      pongball:"Balls", pongcourt:"Courts", snakeskin:"Snake skins", snakefood:"Food", snakeboard:"Boards",
      chesspieces:"Chess pieces", chessboard:"Chessboards", unoback:"Card backs", unoface:"Card faces", unotable:"Tables",
      tilepuzzle:"Tiles", boardpuzzle:"Boards", blastgems:"Blocks", blastboard:"Boards", contextotheme:"Contexto colors"
    };
    slotNames.accent = "Site themes";
    slotNames.cursor = "Cursors";
    slotNames.tourtrail = "Golf ball trails";
    var catsEl = body.querySelector(".gs-cats"), grid = body.querySelector(".gs-grid"), msg = body.querySelector(".gs-msg");
    var typeBar = document.createElement("div");
    typeBar.className = "gs-typebar";
    typeBar.innerHTML = '<label>Item type <select class="gs-type" aria-label="Filter by item type"></select></label><span class="gs-order">Regular items: lowest price first</span>';
    grid.parentNode.insertBefore(typeBar, grid);
    var typeSelect = typeBar.querySelector("select");
    var search = body.querySelector(".gs-search"), ownedOnly = body.querySelector(".gs-owned");
    var xpNow = function () {
      var badge = document.querySelector(".cd-xp");
      if (badge && /[\d,]+/.test(badge.textContent || "")) return badge.textContent;
      var p = document.getElementById("gg-xp-pill"); var m = p && /[\d,]+/.exec(p.textContent || ""); return m ? m[0] + " XP" : "";
    };
    function card(it, st) {
      var owned = S.owns(it.id), eq = it.unlock ? false : (st.eq[it.slot] === it.id || (it.free && !st.eq[it.slot]));
      var sw = it.c ? (it.c === "rainbow" ? "background:linear-gradient(135deg,#ff4d4d,#ffd24a,#3ddc84,#4fc3f7,#b26bff)" : "background:" + it.c) : "background:linear-gradient(135deg,#1e293b,#0f172a)";
      if (it.c === "rainbow") sw = "background:linear-gradient(135deg,#ff4d4d,#ffd24a,#3ddc84,#4fc3f7,#b26bff)";
      if (it.slot === "hubbg" && !it.elite && window.GGTheme && window.GGTheme.backgrounds && window.GGTheme.backgrounds[it.id]) {
        var bgSpec = window.GGTheme.backgrounds[it.id];
        sw = "background-image:" + bgSpec.image + ";background-size:" + (bgSpec.size || "cover");
      }
      var label = it.icon || it.label || (it.slot === "name" ? "Aa" : "");
      var btn = owned && it.unlock ? '<button type="button" disabled>Unlocked</button>' : eq ? '<button type="button" disabled>Equipped</button>' : owned ? '<button type="button" class="alt" data-eq="' + it.id + '">Equip</button>' : '<button type="button" data-buy="' + it.id + '">Buy</button>';
      if (eq && !it.unlock && !it.free && st.eq[it.slot] === it.id && it.slot !== "felt" && it.slot !== "back" && owned) btn = '<button type="button" class="alt" data-uneq="' + it.slot + '">Equipped · Unequip</button>';
      if (it.slot === "accent") {
        var previewColor = it.c;
        var rgbPreview = [1,3,5].map(function (i) { return parseInt(previewColor.slice(i,i+2),16)/255; }).map(function (v) { return v <= .04045 ? v/12.92 : Math.pow((v+.055)/1.055,2.4); });
        var lumPreview = .2126*rgbPreview[0]+.7152*rgbPreview[1]+.0722*rgbPreview[2];
        var previewInk = (lumPreview+.05)/.05 >= 1.05/(lumPreview+.05) ? "#100d12" : "#ffffff";
        return '<div class="gs-item gs-theme-item' + (eq ? " eq" : "") + '"><div class="gs-sw gs-theme-preview" aria-hidden="true" style="' +
          esc("--preview-color:"+previewColor+";--preview-ink:"+previewInk+";--preview-bg:linear-gradient(135deg,color-mix(in srgb,"+previewColor+" 22%,#0c0b0e),#0c0b0e)") +
          '"><div class="tp-top"><i class="tp-dot"></i><i class="tp-line"></i></div><div class="tp-panel"><span class="tp-button">Play</span></div></div><b>' + esc(it.name) + '</b>' +
          '<p class="gs-desc">' + esc(it.desc || "") + '</p><span class="gs-price">' + it.price.toLocaleString() + ' XP</span>' + btn + '</div>';
      }
      if (it.slot === "hubbg" && !it.elite) {
        var bgPreview = window.GGTheme && window.GGTheme.backgrounds[it.id];
        return '<div class="gs-item' + (eq ? " eq" : "") + '"><div class="gs-sw gs-background-preview" aria-hidden="true" style="' +
          esc("--preview-image:"+(bgPreview ? bgPreview.image : it.c)+";--preview-size:"+(bgPreview ? bgPreview.size : "auto")) +
          '"></div><b>' + esc(it.name) + '</b><p class="gs-desc">' + esc(it.desc || "") + '</p><span class="gs-price">' + it.price.toLocaleString() + ' XP</span>' + btn + '</div>';
      }
      if (it.elite) {
        return '<div class="gs-item gs-elite' + (eq ? " eq" : "") + '" data-ggt-preserve data-elite="' + esc(it.id) + '" style="--elite:' + esc(it.eliteColor) + '">' +
          '<div class="gs-sw gs-elite-sw"><span class="gs-elite-badge">' + (it.price >= 50000 ? "◆ MYTHIC" : "◆ LEGENDARY") + '</span><canvas data-elite-preview="' + esc(it.id) + '" width="440" height="240" aria-hidden="true"></canvas></div>' +
          '<span class="gs-elite-type">' + esc((names[displayCat(it)] || it.cat) + " · " + (slotNames[it.slot] || it.slot)) + '</span><b>' + esc(it.name) + '</b>' +
          '<p class="gs-desc">' + esc(it.desc || "") + '</p><span class="gs-price">' + it.price.toLocaleString() + ' XP</span>' + btn + '</div>';
      }
      return '<div class="gs-item' + (eq ? " eq" : "") + '"><div class="gs-sw" style="' + esc(sw) + '">' + esc(label) + '</div><b>' + esc(it.name) + '</b>' +
        (it.desc ? '<p class="gs-desc">' + esc(it.desc) + '</p>' : '') +
        '<span class="gs-price">' + (it.price ? it.price.toLocaleString() + " XP" : "Free") + "</span>" + btn + "</div>";
    }
    var nextBox = body.querySelector(".gs-next");
    function drawNext() {
      if (!body.contains(nextBox)) return;
      var GA = window.GrokAuth, balanceText = xpNow();
      var signed = GA && GA.currentUid && GA.currentUid();
      var html = "";
      if (!signed) html = '<div><b>Next shop reward</b><p>Sign in to see how close you are to your next item.</p></div>';
      else if (!balanceText) html = '<div><b>Next shop reward</b><p>Loading your XP…</p></div>';
      else {
        var balance = Number((balanceText.match(/[\d,]+/) || ["0"])[0].replace(/,/g, "")) || 0;
        var remaining = S.ITEMS.filter(function (it) { return it.price > 0 && !S.owns(it.id); }).slice().sort(function (a, b) { return a.price - b.price; });
        var next = remaining.filter(function (it) { return it.price > balance; })[0] || remaining[0];
        if (!next) html = '<div><b>Next shop reward</b><p>You own every item in the Shop!</p></div>';
        else {
          var affordable = balance >= next.price;
          var available = remaining.filter(function (it) { return it.price <= balance; }).length;
          var icon = next.icon || next.label || "🎁";
          var color = next.c && next.c !== "rainbow" ? next.c : "linear-gradient(135deg,#6d28d9,#0369a1)";
          html = (next.id === "fr-sovereign" && S.elite && S.elite.sovereignPreview ? '<div class="gs-next-icon" style="position:relative;background:#11101e">' + S.elite.sovereignPreview() + '</div>' : '<div class="gs-next-icon" style="' + esc("background:" + color) + '">' + esc(icon) + '</div>') +
            '<div class="gs-next-info"><div class="gs-next-kicker">Next shop reward</div><b>' + esc(next.name) + '</b>' +
            '<p>' + esc(next.desc || ((names[displayCat(next)] || next.cat) + " · " + (slotNames[next.slot] || next.slot))) + '</p></div>' +
            '<div class="gs-next-progress"><b>' + (affordable ? "You can buy this now" : (next.price - balance).toLocaleString() + " XP to go") + '</b>' +
            '<div class="gs-next-bar" role="progressbar" aria-label="Progress to next shop reward" aria-valuemin="0" aria-valuemax="' + next.price + '" aria-valuenow="' + Math.min(balance, next.price) + '"><i style="width:' + Math.min(100, balance / next.price * 100) + '%"></i></div>' +
            '<p>' + balance.toLocaleString() + ' / ' + next.price.toLocaleString() + ' XP' + (available && !affordable ? ' · ' + available + ' other unowned item' + (available === 1 ? '' : 's') + ' you can buy now' : '') + '</p></div>' +
            '<button type="button" data-next-item="' + esc(next.id) + '">View item</button>';
        }
      }
      if (nextBox.__html !== html) { nextBox.innerHTML = html; nextBox.__html = html; }
    }
    nextBox.addEventListener("click", function (e) {
      var b = e.target.closest("[data-next-item]"); if (!b) return;
      var it = S.item(b.getAttribute("data-next-item")); if (!it) return;
      ownedOnly.checked = false; shopType = ""; search.value = it.name; draw(); grid.scrollTop = 0;
    });
    var nextTimer = setInterval(function () {
      if (!body.contains(nextBox)) { clearInterval(nextTimer); return; }
      drawNext();
    }, 1500);
    function draw() {
      if (!body.contains(grid)) return;
      var q = search.value.trim().toLowerCase();
      catsEl.innerHTML = sections.map(function (sec) {
        return '<div class="gs-catgroup"><span>' + esc(sec[0]) + '</span>' + sec[1].map(function (c) {
          var count = S.ITEMS.filter(function (it) {
            if (c[0] === "all") return true;
            if (c[0] === "elite") return !!it.elite;
            if (c[0] === "new") return !!it.latest;
            if (c[0] === "owned") return S.owns(it.id);
            return displayCat(it) === c[0];
          }).length;
          return '<button type="button" data-cat="' + c[0] + '"' + (c[0] === shopCat && !q ? ' class="on"' : "") + '><span>' + esc(c[1]) + '</span><small>' + count + '</small></button>';
        }).join("") + "</div>";
      }).join("");
      body.querySelector(".gs-bal").textContent = xpNow() ? "You have " + xpNow() : "";
      drawNext();
      var st = S.get();
      var list = S.ITEMS.filter(function (it) {
        if (ownedOnly.checked && !S.owns(it.id)) return false;
        if (q) return (it.name + " " + (it.desc || "") + " " + (names[displayCat(it)] || "") + " " + (it.cat === "account" ? "Account & hub" : "") + " " + (it.slot === "accent" ? "Hub accent colors" : "") + " " + (slotNames[it.slot] || it.slot) + (it.elite ? " elite vault " + (it.price >= 50000 ? "mythic" : "legendary") : "")).toLowerCase().indexOf(q) >= 0;
        if (shopCat === "all") return true;
        if (shopCat === "elite") return !!it.elite;
        if (shopCat === "new") return !!it.latest;
        if (shopCat === "owned") return S.owns(it.id);
        return displayCat(it) === shopCat;
      });
      list.sort(compareShopItems);
      var typeCounts = {}, typeLabels = {}, typeKeys = [];
      list.forEach(function (it) {
        var key = it.cat + ":" + it.slot;
        if (!typeCounts[key]) {
          typeCounts[key] = 0; typeKeys.push(key);
          typeLabels[key] = (names[displayCat(it)] || it.cat) + " · " + (slotNames[it.slot] || it.slot);
        }
        typeCounts[key]++;
      });
      if (shopType && !typeCounts[shopType]) shopType = "";
      var typeHtml = '<option value="">All types (' + list.length + ')</option>' + typeKeys.map(function (key) {
        return '<option value="' + esc(key) + '">' + esc(typeLabels[key]) + ' (' + typeCounts[key] + ')</option>';
      }).join("");
      if (typeSelect.__html !== typeHtml) { typeSelect.innerHTML = typeHtml; typeSelect.__html = typeHtml; }
      typeSelect.value = shopType;
      typeBar.hidden = !list.length;
      if (shopType) list = list.filter(function (it) { return it.cat + ":" + it.slot === shopType; });
      var groups = [], lookup = {};
      var eliteList = list.filter(function (it) { return it.elite; }).sort(function (a, b) { return b.price - a.price; });
      if (eliteList.length) {
        lookup.elite = { elite: true, title: "👑 Elite Vault · Mythic & Legendary", items: eliteList };
        groups.push(lookup.elite);
      }
      list.forEach(function (it) {
        if (it.elite) return;
        var key = it.cat + ":" + it.slot;
        if (!lookup[key]) {
          var typeLabel = slotNames[it.slot] || it.slot;
          var specific = !q && ["all", "new", "owned", "elite"].indexOf(shopCat) < 0;
          var groupCount = list.filter(function (x) { return !x.elite && x.cat === it.cat && x.slot === it.slot; }).length;
          lookup[key] = { slot: it.slot, title: (specific ? typeLabel : (names[displayCat(it)] || it.cat) + " · " + typeLabel) + " (" + groupCount + ")", items: [] };
          groups.push(lookup[key]);
        }
        lookup[key].items.push(it);
      });
      body.querySelector(".gs-count").textContent = list.length + (list.length === 1 ? " item" : " items");
      grid.innerHTML = groups.length ? groups.map(function (g) {
        return '<section class="gs-section' + (g.elite ? ' gs-elite-section' : '') + '"' + (g.elite ? ' data-ggt-preserve' : '') + '><h3>' + esc(g.title) + '</h3>' + (g.elite ? '<p class="gs-elite-intro">The rarest cosmetics in Grok Games. Purely visual rewards, bought with XP.</p>' : '') +
          (g.slot === "accent" ? '<p class="gs-theme-intro">One theme colors the hub, shop, settings, messages, and every game. Unequip a theme to return to Crimson Night.</p>' : g.slot === "hubbg" ? '<p class="gs-theme-intro">Optional scenery that works with any site theme. Game boards and maps keep their own appearance.</p>' : '') + '<div class="gs-section-grid">' + g.items.map(function (it) { return card(it, st); }).join("") + "</div></section>";
      }).join("") : '<p class="gs-none">No items found. Try another search or category.</p>';
      if (S.elite) S.elite.mount(grid);
    }
    catsEl.addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) { shopType = ""; shopCat = b.getAttribute("data-cat"); search.value = ""; msg.textContent = ""; draw(); grid.scrollTop = 0; } });
    search.addEventListener("input", function () { shopType = ""; draw(); });
    typeSelect.addEventListener("change", function () { shopType = typeSelect.value; draw(); grid.scrollTop = 0; });
    ownedOnly.addEventListener("change", draw);
    grid.addEventListener("click", async function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      msg.style.color = "#fca5a5"; msg.textContent = "";
      try {
        if (b.hasAttribute("data-buy")) {
          var buyId = b.getAttribute("data-buy"), buyIt = S.item(buyId);
          b.disabled = true; b.textContent = "Buying...";
          await S.buy(buyId);
          msg.style.color = "#6ee7a8";
          msg.textContent = (buyIt && buyIt.unlock) ? "Unlocked!" : "Purchased and equipped!";
        } else if (b.hasAttribute("data-eq")) {
          var eqId = b.getAttribute("data-eq"), eqIt = S.item(eqId);
          b.disabled = true; b.textContent = "Equipping...";
          var okEq = await S.equip(eqIt.slot, eqId);
          if (!okEq) throw new Error("Could not equip that item.");
          msg.style.color = "#6ee7a8"; msg.textContent = "Equipped.";
        } else if (b.hasAttribute("data-uneq")) {
          b.disabled = true; b.textContent = "Updating...";
          var okUn = await S.equip(b.getAttribute("data-uneq"), null);
          if (!okUn) throw new Error("Could not unequip that item.");
          msg.style.color = "#6ee7a8"; msg.textContent = "Unequipped.";
        }
      } catch (err) { msg.textContent = (err && err.message) || "Could not complete that."; }
      draw();
      setTimeout(draw, 150);
    });
    var onBal = function () { if (!body.contains(grid)) { window.removeEventListener("grok-shop-balance-change", onBal); return; } draw(); };
    window.addEventListener("grok-shop-balance-change", onBal);
    S.on(function () { draw(); });
    S.ready().then(draw);
  }


  /* v2.4.124 Settings overlay */
  function currentThemeName() {
    var S = window.GrokShop;
    var it = S && S.equipped && S.equipped("accent");
    if (it) return it.name;
    try {
      var saved = JSON.parse(localStorage.getItem("gg.shopTheme.v1") || "null");
      var color = window.GrokSettings && GrokSettings.get().themeColor;
      if (saved && window.GGTheme && GGTheme.themes[saved.id] && GGTheme.themes[saved.id].color === color) return GGTheme.themes[saved.id].name;
    } catch (e) {}
    return "Crimson Night (default)";
  }
  function renderSettings(body) {
    var GS = window.GrokSettings;
    var GA = window.GrokAuth;
    if (!GS) {
      body.innerHTML = '<div class="gg-set" data-ggt-preserve="1"><p class="gg-set-note">Settings are loading, try again in a moment.</p></div>';
      return;
    }
    var st = GS.get();
    var curUser = (GA && GA.currentUsername && GA.currentUsername()) || "";
    var signedIn = !!(GA && GA.usesOnlineAccounts && GA.usesOnlineAccounts() && GA.isSignedIn && GA.isSignedIn());

    body.innerHTML =
      '<div class="gg-set">' +
        '<div class="gg-set-head"><h2>Settings</h2><p>Saved automatically for your browser.</p></div>' +
        '<div class="gg-set-grid">' +

          '<section class="gg-set-card">' +
            '<h3>Sound &amp; Music Volume</h3>' +
            '<p class="gg-set-sub">Controls volume across the hub and games.</p>' +
            '<div class="gg-vol-row">' +
              '<div class="gg-vol-top"><label for="gg-set-sfx">Sound Effects</label><strong id="gg-set-sfx-val">' + st.sfxVolume + '%</strong></div>' +
              '<div class="gg-vol-ctrl">' +
                '<input id="gg-set-sfx" type="range" min="0" max="100" step="1" value="' + st.sfxVolume + '">' +
                '<button type="button" class="gg-set-btn" id="gg-set-sfx-mute">' + (st.sfxVolume === 0 ? "Unmute" : "Mute") + '</button>' +
                '<button type="button" class="gg-set-btn" id="gg-set-sfx-test">Test</button>' +
              '</div>' +
            '</div>' +
            '<div class="gg-vol-row">' +
              '<div class="gg-vol-top"><label for="gg-set-mus">Music</label><strong id="gg-set-mus-val">' + st.musicVolume + '%</strong></div>' +
              '<div class="gg-vol-ctrl">' +
                '<input id="gg-set-mus" type="range" min="0" max="100" step="1" value="' + st.musicVolume + '">' +
                '<button type="button" class="gg-set-btn" id="gg-set-mus-mute">' + (st.musicVolume === 0 ? "Unmute" : "Mute") + '</button>' +
                '<button type="button" class="gg-set-btn" id="gg-set-mus-test">Test</button>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="gg-set-card">' +
            '<h3>Site Theme</h3>' +
            '<div class="gg-current-theme"><i aria-hidden="true"></i><strong id="gg-set-current-theme">' + esc(currentThemeName()) + '</strong></div>' +
            '<p class="gg-set-sub">Buy and equip themes and optional backgrounds in the XP Shop. Your theme applies across the hub and all games.</p>' +
            '<div class="gg-theme-actions"><button type="button" class="gg-set-btn" id="gg-set-theme-shop">Browse site themes</button><button type="button" class="gg-set-btn" id="gg-set-background-shop">Browse backgrounds</button></div>' +
          '</section>' +

          '<section class="gg-set-card">' +
            '<h3>Change Username</h3>' +
            '<p class="gg-set-sub">Your XP, friends, messages, and shop items stay on your account.</p>' +
            (signedIn
              ? '<div class="gg-user-cur">Current username: <strong id="gg-set-cur-user">' + esc(curUser || "Player") + '</strong></div>' +
                '<form class="gg-user-form" id="gg-set-user-form">' +
                  '<input type="text" id="gg-set-new-user" autocomplete="username" maxlength="20" placeholder="New username (3-20 letters, numbers, _)" required>' +
                  '<input type="password" id="gg-set-user-pass" autocomplete="current-password" placeholder="Current password (to confirm)" required>' +
                  '<div class="gg-user-actions">' +
                    '<button type="submit" class="gg-set-primary" id="gg-set-user-save">Save username</button>' +
                    '<span class="gg-set-status" id="gg-set-user-msg" role="status" aria-live="polite"></span>' +
                  '</div>' +
                '</form>'
              : '<p class="gg-set-note">Sign in to an online account to change your username.</p>') +
          '</section>' +

          '<section class="gg-set-card">' +
            '<h3>Message Notifications</h3>' +
            '<p class="gg-set-sub">Stop new message popups on the hub and in games. You can still read messages in the Messages tab.</p>' +
            '<label class="gg-toggle">' +
              '<input type="checkbox" id="gg-set-mute-msg"' + (st.muteMessages ? " checked" : "") + '>' +
              '<span class="gg-toggle-track"><i></i></span>' +
              '<span class="gg-toggle-txt">Mute message notifications</span>' +
            '</label>' +
          '</section>' +

        '</div>' +
      '</div>';

    var sfxIn = body.querySelector("#gg-set-sfx");
    var sfxVal = body.querySelector("#gg-set-sfx-val");
    var sfxMute = body.querySelector("#gg-set-sfx-mute");
    var sfxTest = body.querySelector("#gg-set-sfx-test");
    var musIn = body.querySelector("#gg-set-mus");
    var musVal = body.querySelector("#gg-set-mus-val");
    var musMute = body.querySelector("#gg-set-mus-mute");
    var musTest = body.querySelector("#gg-set-mus-test");
    var lastSfx = st.sfxVolume || 100;
    var lastMus = st.musicVolume || 100;

    function syncAudioUi(s) {
      sfxIn.value = String(s.sfxVolume);
      sfxVal.textContent = s.sfxVolume + "%";
      sfxMute.textContent = s.sfxVolume === 0 ? "Unmute" : "Mute";
      if (s.sfxVolume > 0) lastSfx = s.sfxVolume;
      musIn.value = String(s.musicVolume);
      musVal.textContent = s.musicVolume + "%";
      musMute.textContent = s.musicVolume === 0 ? "Unmute" : "Mute";
      if (s.musicVolume > 0) lastMus = s.musicVolume;
    }
    sfxIn.addEventListener("input", function () { syncAudioUi(GS.set({ sfxVolume: Number(sfxIn.value) })); });
    musIn.addEventListener("input", function () { syncAudioUi(GS.set({ musicVolume: Number(musIn.value) })); });
    sfxMute.addEventListener("click", function () {
      var cur = GS.get().sfxVolume;
      syncAudioUi(GS.set({ sfxVolume: cur === 0 ? (lastSfx || 100) : 0 }));
    });
    musMute.addEventListener("click", function () {
      var cur = GS.get().musicVolume;
      syncAudioUi(GS.set({ musicVolume: cur === 0 ? (lastMus || 100) : 0 }));
    });
    sfxTest.addEventListener("click", function () { GS.testSound(); });
    musTest.addEventListener("click", function () { GS.testMusic(); });

    function openThemeShop(slot) {
      document.querySelectorAll("#navlinks [data-tab]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tab") === "shop"); });
      shopCat = "shop-hub";
      shopInitialType = "account:" + slot;
      openOv("Shop", "shop");
    }
    body.querySelector("#gg-set-theme-shop").addEventListener("click", function () { openThemeShop("accent"); });
    body.querySelector("#gg-set-background-shop").addEventListener("click", function () { openThemeShop("hubbg"); });

    var muteMsgIn = body.querySelector("#gg-set-mute-msg");
    muteMsgIn.addEventListener("change", function () { GS.set({ muteMessages: muteMsgIn.checked }); });

    var userForm = body.querySelector("#gg-set-user-form");
    if (userForm) {
      var newUserIn = body.querySelector("#gg-set-new-user");
      var passIn = body.querySelector("#gg-set-user-pass");
      var saveBtn = body.querySelector("#gg-set-user-save");
      var msgEl = body.querySelector("#gg-set-user-msg");
      var curUserEl = body.querySelector("#gg-set-cur-user");
      userForm.addEventListener("submit", function (e) {
        e.preventDefault();
        msgEl.className = "gg-set-status";
        msgEl.textContent = "";
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
        GA.changeUsername(newUserIn.value, passIn.value).then(function (res) {
          saveBtn.disabled = false;
          saveBtn.textContent = "Save username";
          curUserEl.textContent = res.username;
          newUserIn.value = "";
          passIn.value = "";
          msgEl.className = "gg-set-status ok";
          msgEl.textContent = "Username updated to " + res.username + ".";
        }).catch(function (err) {
          saveBtn.disabled = false;
          saveBtn.textContent = "Save username";
          msgEl.className = "gg-set-status err";
          msgEl.textContent = (err && err.message) ? err.message : "Could not change username.";
        });
      });
    }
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
    var tabs = [["Games", "games"], ["Season Pass", "games/pass/index.html"], ["Leaderboard", "games/leaderboard/index.html"], ["Online", "online"], ["Friends", "games/friends/index.html"], ["Messages", "games/messages/index.html"], ["Shop", "shop"], ["Settings", "settings"]];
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
    else if (k === "settings") { full.hidden = true; renderSettings(body); }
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
      var GA = window.GrokAuth;
      if (!card) {
        if (GA && GA.currentUid && GA.currentUid()) return;
        var offline = GA && GA.passInfo && GA.passInfo();
        if (offline && GA.etSeason) updateProgress(offline.season === GA.etSeason() ? Math.max(0, Math.floor(Number(offline.xp) || 0)) : 0);
        else updateProgress(null);
        return;
      }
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
      updateProgress(Number(String(txt).replace(/,/g, "")));
      try {
        var peakXp = Number(String(txt).replace(/,/g, "")) || 0;
        var peakUid = GA && GA.currentUid && GA.currentUid();
        if (peakUid && GA.etSeason) {
          var pk = "gg-season-peak-" + peakUid + "-" + GA.etSeason();
          if (peakXp > (Number(localStorage.getItem(pk)) || 0)) localStorage.setItem(pk, String(peakXp));
        }
      } catch (e) {}
      b.textContent = txt + " XP";
      b.style.display = "";
      var chip = document.getElementById("pass-chip");
      if (chip && p && GA) chip.textContent = "Tier " + Math.min(180, Math.floor(Math.max(0, sx + adj) / 250)) + " \u00b7 " + (p.n || 0) + "-day streak";
    };
    tick(); setInterval(tick, 1500);
    if (window.GrokAuth && GrokAuth.onPass) GrokAuth.onPass(tick);
    window.addEventListener("grok-shop-balance-change", function (ev) {
      if (ev && ev.detail && typeof ev.detail.xp === "number") {
        if (live) live = Object.assign({}, live, { xp: ev.detail.xp });
        adj = 0;
      }
      tick();
    });
  }
  new MutationObserver(build).observe(tiles, { childList: true });
  build();
})();
