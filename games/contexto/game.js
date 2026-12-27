(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var DAY = 86400000;
  var START = Math.round(Date.UTC(2026, 11, 27) / DAY);
  var words = [], answers = [], index = new Map(), vectors = null, norms = null;
  var dims = 0, ranks = null, byRank = null, secret = -1;
  var day = null, state = null, ready = false, loading = 0;
  var db = null, uid = null, name = "Player", skew = 0;
  var dailySub = null, dailyRows = [], allRows = [], board = "daily", order = "close";
  var ownDaily = null, ownAll = null, syncing = null, lastWord = null;

  var stop = new Set(("the of to and in for that on is was said with he as it by at from his an be has are have but were not this who they had which will their or its one after new been also we would two more first about up when year there all out she other people her than over into last some time you years if no can three do only could us most against so them what him since many while where may before now like between then these those such because through during both each few same very just too own here how why").split(" "));
  var bad = new Set("fuck fucking fucked fucker shit shitty bitch bitches cunt cock dick dicks pussy asshole assholes bastard bastards nigger niggers nigga fag faggot fags whore whores slut sluts rape raped raping rapist porn porno penis vagina sex sexual sexy nude naked nazi nazis hitler retard retarded tits boobs cum".split(" "));

  function now() { return Date.now() + skew; }
  function dayOf(ms) {
    var p = {};
    new Intl.DateTimeFormat("en-US", {timeZone:"America/New_York", year:"numeric", month:"2-digit", day:"2-digit"}).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    return Math.round(Date.UTC(+p.year, +p.month - 1, +p.day) / DAY);
  }
  function dateKey(d) { return new Date(d * DAY).toISOString().slice(0, 10); }
  function answerIndex(d) { var n = answers.length; return ((d - START) % n + n) % n; }
  function points(g) { return Math.max(100, 1000 - 5 * (g - 1)); }
  function plural(n, s) { return n.toLocaleString() + " " + s + (n === 1 ? "" : s === "guess" ? "es" : "s"); }
  function timeout(p, ms) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { reject(new Error("timeout")); }, ms);
      Promise.resolve(p).then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
    });
  }
  function readStore(k, fallback) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function writeStore(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function stateKey(d, u) { return "gg-contexto-v1-" + (u === undefined ? (uid || "guest") : (u || "guest")) + "-" + dateKey(d); }
  function fresh() { return { guesses: [], status: "playing", saved: false }; }
  function loadState(d) {
    var s = readStore(stateKey(d), null);
    if (!s || !Array.isArray(s.guesses)) return fresh();
    return s;
  }
  function save() { if (state && day !== null) writeStore(stateKey(day), state); }
  function message(text, kind) {
    $("message").textContent = text || "";
    $("message").className = "message" + (kind ? " " + kind : "");
  }
  function closeness(rank) {
    if (rank === 1) return 1;
    return Math.max(0.02, 1 - Math.log(rank) / Math.log(words.length));
  }
  function tier(rank) {
    if (rank === 1) return { cls:"solved", label:"Found it" };
    if (rank <= 100) return { cls:"hot", label:"Very close" };
    if (rank <= 500) return { cls:"warm", label:"Close" };
    if (rank <= 2000) return { cls:"mild", label:"Related" };
    if (rank <= 7000) return { cls:"cool", label:"Far" };
    return { cls:"cold", label:"Very far" };
  }

  function computeDay(d) {
    day = d;
    secret = index.get(answers[answerIndex(d)]);
    var n = words.length, sims = new Float32Array(n), off = secret * dims;
    for (var i = 0; i < n; i++) {
      var sum = 0, o = i * dims;
      for (var j = 0; j < dims; j++) sum += vectors[off + j] * vectors[o + j];
      sims[i] = sum / (norms[secret] * norms[i]);
    }
    var sorted = new Array(n);
    for (var k = 0; k < n; k++) sorted[k] = k;
    sorted.sort(function (a, b) {
      if (a === b) return 0;
      if (a === secret) return -1;
      if (b === secret) return 1;
      return sims[b] - sims[a] || a - b;
    });
    ranks = new Int32Array(n);
    byRank = Int32Array.from(sorted);
    for (var r = 0; r < n; r++) ranks[sorted[r]] = r + 1;
    state = loadState(d);
    lastWord = null;
  }

  function startDay(d) {
    computeDay(d);
    ready = true;
    $("date").textContent = new Date(d * DAY).toLocaleDateString("en-US", {timeZone:"UTC", weekday:"long", month:"short", day:"numeric"});
    $("puzzle").textContent = "Daily puzzle #" + (d - START + 1);
    message("Start with any word. The smaller the number, the closer you are.");
    render();
    subscribeDaily();
    checkRemote();
    tick();
  }

  function checkDay() {
    if (!ready) return false;
    var d = dayOf(now());
    if (d !== day) {
      startDay(d);
      message("A new day has started. There's a new secret word for everyone.", "good");
      return true;
    }
    return false;
  }

  function normalize(s) {
    return String(s || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function addGuess(word, hint) {
    var i = index.get(word);
    state.guesses.push({ word:word, hint:!!hint });
    lastWord = word;
    if (i === secret) {
      state.status = "solved";
      state.saved = false;
      queuePending(day, state);
    }
    save();
    render();
    if (i === secret) {
      message("You found it in " + plural(state.guesses.length, "guess") + "!", "good");
      syncPending();
    } else {
      var t = tier(ranks[i]);
      message((hint ? "Hint: " : "") + "“" + word + "” is #" + ranks[i].toLocaleString() + " · " + t.label + ".");
    }
  }

  function submitGuess(e) {
    e.preventDefault();
    if (!ready) return;
    if (checkDay()) return;
    if (state.status !== "playing") return;
    var input = $("guess"), w = normalize(input.value);
    if (!w) { message("Type a word first.", "error"); return; }
    if (!/^[a-z]+$/.test(w)) { message("Enter one word at a time, using only letters.", "error"); return; }
    if (!index.has(w)) { message("“" + w + "” isn't in the word list. Try another word — this didn't count.", "error"); input.select(); return; }
    if (state.guesses.some(function (g) { return g.word === w; })) {
      message("You already guessed “" + w + "” (#" + ranks[index.get(w)].toLocaleString() + "). Duplicates don't count.", "error");
      var row = document.querySelector('[data-word="' + w + '"]');
      if (row) { row.scrollIntoView({block:"nearest", behavior:"smooth"}); row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash"); }
      input.select();
      return;
    }
    input.value = "";
    addGuess(w, false);
    input.focus();
  }

  function bestRank() {
    var best = Infinity;
    state.guesses.forEach(function (g) { var i = index.get(g.word); if (i !== undefined && ranks[i] < best) best = ranks[i]; });
    return best;
  }

  function giveHint() {
    if (!ready || checkDay() || state.status !== "playing") return;
    var best = bestRank();
    if (best <= 2) { message("You're already at #2. The next step is the secret word itself!"); return; }
    var target = !isFinite(best) ? 200 : best > 400 ? Math.min(200, Math.floor(best / 2)) : Math.floor(best / 2);
    target = Math.max(2, Math.min(target, best - 1));
    var used = new Set(state.guesses.map(function (g) { return g.word; }));
    var limit = 6000;
    function suitable(r) {
      if (r < 2 || r >= best || r > words.length) return false;
      var i = byRank[r - 1], w = words[i];
      return i < limit && w.length >= 3 && !stop.has(w) && !bad.has(w) && !used.has(w);
    }
    var found = 0;
    [6000, 12000, 30000].forEach(function (l) {
      if (found) return;
      limit = l;
      var range = l === 30000 ? words.length : Math.max(20, Math.floor(target * 0.75));
      for (var delta = 0; delta <= range && !found; delta++) {
        if (suitable(target - delta)) found = target - delta;
        else if (delta && suitable(target + delta)) found = target + delta;
      }
    });
    if (!found) { message("No closer hint is available. Try another word related to your closest guess."); return; }
    addGuess(words[byRank[found - 1]], true);
    $("guess").focus();
  }

  function render() {
    if (!state || !ranks) return;
    var list = state.guesses.map(function (g, n) {
      var i = index.get(g.word);
      return {word:g.word, hint:g.hint, n:n, rank:i === undefined ? words.length : ranks[i]};
    });
    if (order === "close") list.sort(function (a, b) { return a.rank - b.rank; });
    else list.reverse();
    // Keep the guess just made at the top so its rank is visible immediately.
    if (order === "close" && lastWord) {
      var li = -1;
      for (var q = 0; q < list.length; q++) if (list[q].word === lastWord) { li = q; break; }
      if (li > 0) list.unshift(list.splice(li, 1)[0]);
    }

    var box = $("guesses");
    box.textContent = "";
    if (!list.length) {
      var empty = document.createElement("div");
      empty.className = "empty-game";
      empty.innerHTML = '<div class="mystery" aria-hidden="true"><span>?</span><span>?</span><span>?</span><span>?</span></div><h2>What\'s today\'s word?</h2><p>Everyone gets the same secret word. Guess any word to see how close its meaning is.</p><div class="starters"><span>Need a starting point?</span></div>';
      var starters = empty.querySelector(".starters");
      ["animal","food","place","feeling","object"].forEach(function (w) {
        if (!index.has(w)) return;
        var b = document.createElement("button");
        b.type = "button"; b.textContent = w;
        b.addEventListener("click", function () { $("guess").value = w; $("guess").focus(); });
        starters.appendChild(b);
      });
      box.appendChild(empty);
    } else {
      var frag = document.createDocumentFragment();
      list.forEach(function (g) {
        var t = tier(g.rank), row = document.createElement("div");
        row.className = "guess " + t.cls + (g.word === lastWord ? " latest" : "");
        row.setAttribute("data-word", g.word);
        var rank = document.createElement("span"); rank.className = "grank"; rank.textContent = "#" + g.rank.toLocaleString();
        var word = document.createElement("span"); word.className = "gword"; word.textContent = g.word;
        if (g.hint) { var h = document.createElement("small"); h.textContent = "hint"; word.appendChild(h); }
        var bar = document.createElement("span"); bar.className = "gbar";
        var fill = document.createElement("i"); fill.style.width = Math.round(closeness(g.rank) * 100) + "%"; bar.appendChild(fill);
        var label = document.createElement("span"); label.className = "glabel"; label.textContent = t.label;
        row.append(rank, word, bar, label);
        frag.appendChild(row);
      });
      box.appendChild(frag);
    }

    var count = state.guesses.length, best = bestRank();
    $("count").textContent = count.toLocaleString();
    $("best").textContent = isFinite(best) ? "#" + best.toLocaleString() : "—";
    $("hints").textContent = String(state.guesses.filter(function (g) { return g.hint; }).length);
    $("listCount").textContent = plural(count, "guess");
    var playing = state.status === "playing";
    $("guess").disabled = !ready || !playing;
    $("submit").disabled = !ready || !playing;
    $("hint").disabled = !ready || !playing;
    $("giveup").disabled = !ready || !playing;
    $("guess").placeholder = playing ? "Type any English word…" : "Come back tomorrow for a new word";
    $("result").classList.toggle("hidden", playing);
    if (!playing) {
      var solved = state.status === "solved";
      $("result").classList.toggle("lost", !solved);
      $("resultTitle").textContent = solved ? "You found today's word!" : "Today's word was";
      $("answer").textContent = words[secret];
      var shown = solved && state.remoteGuesses ? state.remoteGuesses : count;
      $("resultText").textContent = solved
        ? "Solved in " + plural(shown, "guess") + " · +" + points(shown).toLocaleString() + " all-time points"
        : "Giving up doesn't earn leaderboard points. Try again tomorrow.";
      $("saveStatus").textContent = solved ? (state.saved ? "Saved to the daily and all-time leaderboards." : (syncing ? "Saving your score…" : "Your score hasn't been saved yet.")) : "";
      $("retrySave").classList.toggle("hidden", !solved || !!state.saved || !!syncing);
      $("share").classList.toggle("hidden", !solved);
      var near = $("nearest"); near.textContent = "";
      for (var r = 2; r <= 9; r++) {
        var w = words[byRank[r - 1]];
        if (bad.has(w)) continue;
        var chip = document.createElement("span"); chip.textContent = w; near.appendChild(chip);
      }
    }
    $("sortClose").classList.toggle("on", order === "close");
    $("sortRecent").classList.toggle("on", order === "recent");
  }

  function pendingKey() { return "gg-contexto-pending-" + uid; }
  function queuePending(d, s) {
    if (!uid) return;
    var p = readStore(pendingKey(), {});
    p[String(d)] = {guesses:s.guesses.length};
    writeStore(pendingKey(), p);
  }

  function markSaved(d, remote) {
    var s = d === day ? state : loadState(d);
    if (remote) {
      s.status = "solved";
      if (s.guesses.length !== remote.guesses) s.remoteGuesses = remote.guesses;
      if (d === day && secret >= 0 && !s.guesses.some(function (g) { return g.word === words[secret]; })) {
        s.guesses.push({word:words[secret], hint:false});
      }
    }
    s.saved = true;
    writeStore(stateKey(d), s);
    if (d === day) state = s;
  }

  function syncPending() {
    if (!db || !uid) { render(); return Promise.resolve(); }
    if (syncing) return syncing;
    var key = pendingKey();
    if (!Object.keys(readStore(key, {})).length) { render(); return Promise.resolve(); }
    syncing = (async function () {
      var p = readStore(key, {});
      var days = Object.keys(p).map(Number).sort(function (a, b) { return a - b; });
      for (var k = 0; k < days.length; k++) {
        var d = days[k], dk = String(d);
        var dailyRef = db.ref("contexto/daily/" + dk + "/" + uid);
        var allRef = db.ref("contexto/all/" + uid);
        try {
          var snaps = await timeout(Promise.all([dailyRef.once("value"), allRef.once("value")]), 10000);
          var existing = snaps[0].val();
          if (!existing) {
            var g = p[dk].guesses, pts = points(g), old = snaps[1].val();
            var all = {
              name:name,
              points:(old ? old.points : 0) + pts,
              solved:(old ? old.solved : 0) + 1,
              guesses:(old ? old.guesses : 0) + g,
              best:old ? Math.min(old.best, g) : g,
              lastDay:d,
              at:firebase.database.ServerValue.TIMESTAMP
            };
            var updates = {};
            updates["contexto/daily/" + dk + "/" + uid] = {name:name, guesses:g, points:pts, day:d, at:firebase.database.ServerValue.TIMESTAMP};
            updates["contexto/all/" + uid] = all;
            try {
              await timeout(db.ref().update(updates), 12000);
            } catch (err) {
              var again = await timeout(dailyRef.once("value"), 8000);
              if (!again.exists()) throw err;
              existing = again.val();
            }
          }
          var current = readStore(key, {});
          delete current[dk];
          writeStore(key, current);
          markSaved(d, existing || null);
          if (d === day && $("message").classList.contains("error")) message("You found it! Your score is saved.", "good");
        } catch (err) {
          console.warn("Contexto score save failed", err);
          if (d === day) message("Couldn't save your score to the leaderboard. Your progress is saved on this device; use Retry saving.", "error");
        }
      }
    })().finally(function () {
      syncing = null;
      render();
    });
    render();
    return syncing;
  }

  function checkRemote() {
    if (!db || !uid || !ready) return;
    var d = day;
    db.ref("contexto/daily/" + d + "/" + uid).once("value").then(function (snap) {
      if (d !== day || !snap.exists()) return;
      var remote = snap.val();
      if (state.status !== "solved" || !state.saved) {
        markSaved(d, remote);
        var p = readStore(pendingKey(), {});
        delete p[String(d)];
        writeStore(pendingKey(), p);
        render();
      }
    }).catch(function () {});
  }

  function rowsFrom(snap) {
    var rows = [];
    snap.forEach(function (c) {
      var v = c.val();
      if (v && typeof v === "object") rows.push(Object.assign({uid:c.key}, v));
    });
    return rows;
  }
  function boardError() {
    $("boardStatus").textContent = "Couldn't load the leaderboard. Check your connection and try again.";
    $("boardStatus").classList.remove("hidden");
  }
  function subscribeDaily() {
    if (!db || day === null) return;
    if (dailySub) dailySub.off();
    var d = day;
    dailyRows = []; ownDaily = null;
    renderBoard();
    dailySub = db.ref("contexto/daily/" + d).orderByChild("guesses").limitToFirst(100);
    dailySub.on("value", function (snap) {
      if (d !== day) return;
      dailyRows = rowsFrom(snap).sort(function (a, b) { return a.guesses - b.guesses || a.at - b.at; });
      $("boardStatus").classList.add("hidden");
      renderBoard();
    }, boardError);
  }

  function renderBoard() {
    var isDaily = board === "daily";
    var rows = isDaily ? dailyRows : allRows;
    var own = isDaily ? ownDaily : ownAll;
    $("tabDaily").classList.toggle("on", isDaily);
    $("tabAll").classList.toggle("on", !isDaily);
    $("tabDaily").setAttribute("aria-selected", String(isDaily));
    $("tabAll").setAttribute("aria-selected", String(!isDaily));
    $("boardNote").textContent = isDaily
      ? "Today's solvers, ranked by fewest guesses. Earlier finishes break ties. Resets at midnight ET."
      : "Total points from every daily puzzle you've solved. Fewer guesses earn more points.";
    var box = $("board"); box.textContent = "";
    if (!rows.length) {
      var e = document.createElement("div"); e.className = "board-empty";
      e.textContent = db ? (isDaily ? "Nobody has solved today's word yet. Be the first!" : "No solved puzzles yet. Solve today's word to get on the board.") : "Sign in to the hub to see the leaderboards.";
      box.appendChild(e);
      return;
    }
    rows.forEach(function (r, i) { box.appendChild(boardRow(r, String(i + 1))); });
    if (uid && !rows.some(function (r) { return r.uid === uid; }) && own) box.appendChild(boardRow(own, "—"));
  }
  function boardRow(r, pos) {
    var row = document.createElement("div");
    row.className = "lbrow" + (r.uid === uid ? " me" : "");
    var p = document.createElement("span"); p.className = "pos p" + pos; p.textContent = pos;
    var av = document.createElement("span"); av.className = "avatar"; av.textContent = String(r.name || "Player").charAt(0).toUpperCase();
    var nm = document.createElement("span"); nm.className = "lbname";
    var b = document.createElement("b"); b.textContent = (r.name || "Player") + (r.uid === uid ? " (you)" : "");
    var sm = document.createElement("small");
    var sc = document.createElement("span"); sc.className = "lbscore";
    var val = document.createElement("b"), unit = document.createElement("small");
    if (board === "daily") {
      sm.textContent = "+" + Number(r.points || 0).toLocaleString() + " points";
      val.textContent = Number(r.guesses).toLocaleString();
      unit.textContent = r.guesses === 1 ? "guess" : "guesses";
    } else {
      sm.textContent = plural(Number(r.solved || 0), "puzzle") + " solved · avg " + (r.solved ? (r.guesses / r.solved).toFixed(1) : "—");
      val.textContent = Number(r.points || 0).toLocaleString();
      unit.textContent = "points";
    }
    nm.append(b, sm); sc.append(val, unit); row.append(p, av, nm, sc);
    return row;
  }

  var allSubscribed = false;
  function connect() {
    if (db) return Promise.resolve();
    if (!(window.GrokAuth && GrokAuth.usesOnlineAccounts && GrokAuth.usesOnlineAccounts() && GrokAuth.currentUid() && window.firebase && firebase.database)) {
      return Promise.reject(new Error("offline"));
    }
    var previousUid = uid;
    uid = GrokAuth.currentUid();
    name = String(GrokAuth.currentUser() || "Player").trim().slice(0, 24) || "Player";
    db = firebase.database();
    $("player").textContent = "Playing as " + name;
    $("player").classList.add("ok");

    if (ready && previousUid !== uid) {
      var guest = previousUid ? null : state;
      var mine = loadState(day);
      if (guest && guest.guesses.length && !mine.guesses.length && mine.status === "playing") {
        mine = guest;
        writeStore(stateKey(day), mine);
      }
      state = mine;
      if (state.status === "solved" && !state.saved) queuePending(day, state);
      render();
    }

    db.ref(".info/serverTimeOffset").on("value", function (s) {
      skew = Number(s.val()) || 0;
      checkDay();
    });
    db.ref(".info/connected").on("value", function (s) {
      if (s.val() === true) syncPending();
    });
    if (!allSubscribed) {
      allSubscribed = true;
      db.ref("contexto/all").orderByChild("points").limitToLast(100).on("value", function (snap) {
        allRows = rowsFrom(snap).sort(function (a, b) {
          return b.points - a.points || (a.guesses / a.solved) - (b.guesses / b.solved) || String(a.name).localeCompare(String(b.name));
        });
        renderBoard();
      }, boardError);
      db.ref("contexto/all/" + uid).on("value", function (snap) { ownAll = snap.exists() ? Object.assign({uid:uid}, snap.val()) : null; renderBoard(); });
    }
    if (ready) { subscribeDaily(); checkRemote(); }
    return timeout(db.ref(".info/serverTimeOffset").once("value"), 2500).then(function (s) { skew = Number(s.val()) || 0; }).catch(function () {});
  }

  function tick() {
    if (day === null) return;
    checkDay();
    var t = now(), d = dayOf(t);
    // Find the next Eastern midnight; handles daylight-saving changes.
    var lo = t, hi = t + 26 * 3600000;
    while (hi - lo > 1000) {
      var mid = Math.floor((lo + hi) / 2);
      if (dayOf(mid) === d) lo = mid; else hi = mid;
    }
    var sec = Math.max(0, Math.ceil((hi - t) / 1000));
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    $("countdown").textContent = [h, m, s].map(function (x) { return String(x).padStart(2, "0"); }).join(":");
  }

  async function loadData() {
    ready = false;
    $("retryLoad").classList.add("hidden");
    message("Loading today's puzzle…");
    try {
      var res = await Promise.all([fetch("words.json"), fetch("vectors.bin")]);
      res.forEach(function (r) { if (!r.ok) throw new Error("load failed"); });
      var data = await res[0].json(), buf = await res[1].arrayBuffer();
      var view = new DataView(buf), n = view.getUint32(0, true);
      dims = view.getUint32(4, true);
      words = data.words.split(" "); answers = data.answers.split(" ");
      if (words.length !== n || buf.byteLength !== 8 + n * dims) throw new Error("bad data");
      vectors = new Int8Array(buf, 8);
      norms = new Float32Array(n);
      index = new Map();
      for (var i = 0; i < n; i++) {
        index.set(words[i], i);
        var sum = 0;
        for (var j = 0; j < dims; j++) { var v = vectors[i * dims + j]; sum += v * v; }
        norms[i] = Math.sqrt(sum) || 1;
      }
      await initialAuth;
      startDay(dayOf(now()));
      $("guess").focus();
    } catch (e) {
      console.error(e);
      ready = false;
      message("Couldn't load the word list. Check your connection and retry.", "error");
      $("retryLoad").classList.remove("hidden");
    }
  }

  $("form").addEventListener("submit", submitGuess);
  $("hint").addEventListener("click", giveHint);
  $("retryLoad").addEventListener("click", loadData);
  $("retrySave").addEventListener("click", function () {
    if (state && state.status === "solved" && !state.saved) queuePending(day, state);
    syncPending();
  });
  $("sortClose").addEventListener("click", function () { order = "close"; render(); });
  $("sortRecent").addEventListener("click", function () { order = "recent"; render(); });
  $("tabDaily").addEventListener("click", function () { board = "daily"; renderBoard(); });
  $("tabAll").addEventListener("click", function () { board = "all"; renderBoard(); });
  $("giveup").addEventListener("click", function () { if (ready && state.status === "playing") $("giveDialog").showModal(); });
  $("cancelGive").addEventListener("click", function () { $("giveDialog").close(); });
  $("confirmGive").addEventListener("click", function () {
    $("giveDialog").close();
    if (!ready || checkDay() || state.status !== "playing") return;
    state.status = "gaveup"; save(); render();
    message("The word was “" + words[secret] + "”. A new word arrives at midnight ET.");
  });
  $("share").addEventListener("click", function () {
    if (!state || state.status !== "solved") return;
    var g = state.remoteGuesses || state.guesses.length;
    var text = "Grok Games Contexto · " + dateKey(day) + "\nSolved in " + plural(g, "guess") + " · " + points(g) + " points\nhttps://grok-games-v3.web.app/games/contexto/";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { message("Result copied. No spoilers included.", "good"); }, function () { message(text); });
    } else message(text);
  });
  window.addEventListener("storage", function (e) {
    if (ready && e.key === stateKey(day)) { state = loadState(day); render(); }
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) checkDay(); });

  var authPromise = Promise.resolve().then(function () {
    if (!window.GrokAuth || !GrokAuth.whenReady) throw new Error("offline");
    return GrokAuth.whenReady();
  }).then(connect);
  var initialAuth = timeout(authPromise, 5000).catch(function () {});
  authPromise.catch(function () {
    $("player").textContent = "Leaderboards unavailable";
    renderBoard();
  });
  loadData();
  setInterval(tick, 1000);
})();
