/* Grok Casino · Live Sports Betting (v2.3.0). Play money / XP only. Data: ESPN public scoreboard JSON. */
(function () {
  "use strict";
  const SPORTS = [
    ["football/nfl", "NFL"], ["basketball/nba", "NBA"], ["hockey/nhl", "NHL"],
    ["football/college-football", "College Football"], ["basketball/mens-college-basketball", "College Basketball"],
    ["baseball/mlb", "MLB"], ["soccer/eng.1", "Premier League"]
  ];
  const MIN_STAKE = 1;
  let sport = "football/nfl", events = [], bets = {}, timer = null, loading = false, msg = "", pick = null, view = "games";
  const app = () => document.getElementById("app");
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const curName = (c) => (c === "xp" ? "XP" : "fake money");
  const fmt = (n, c) => (c === "xp" ? Math.floor(n).toLocaleString() + " XP" : Casino.money(n));

  function amToDec(a) {
    a = parseFloat(String(a).replace("+", ""));
    if (!isFinite(a) || a === 0) return null;
    return a > 0 ? 1 + a / 100 : 1 + 100 / Math.abs(a);
  }
  function mlOf(c, side) {
    const o = c.odds && c.odds[0];
    if (!o) return null;
    const m = o.moneyline && o.moneyline[side];
    const v = m && ((m.close && m.close.odds) || (m.open && m.open.odds));
    if (v != null && amToDec(v)) return String(v);
    const t = o[side + "TeamOdds"];
    if (t && t.moneyLine != null && amToDec(t.moneyLine)) return String(t.moneyLine);
    return null;
  }
  function parseGame(ev, sp) {
    const c = ev.competitions && ev.competitions[0];
    if (!c) return null;
    const team = (ha) => {
      const t = (c.competitors || []).find((x) => x.homeAway === ha) || {};
      const tm = t.team || {};
      return { id: tm.id, ab: tm.abbreviation || tm.shortDisplayName || "?", name: tm.shortDisplayName || tm.displayName || "?", logo: tm.logo || (tm.logos && tm.logos[0] && tm.logos[0].href) || "", score: t.score != null ? t.score : "", winner: !!t.winner };
    };
    const st = ev.status || {};
    const state = (st.type && st.type.state) || "pre";
    const o = c.odds && c.odds[0];
    const g = {
      id: String(ev.id), sport: sp, state, detail: (st.type && (st.type.shortDetail || st.type.detail)) || "",
      date: ev.date, home: team("home"), away: team("away"),
      spread: o && o.details && o.details !== "OFF" ? o.details : "", ou: o && o.overUnder != null ? o.overUnder : ""
    };
    const ah = mlOf(c, "home"), aa = mlOf(c, "away");
    g.mlHome = ah; g.mlAway = aa;
    g.decHome = ah ? amToDec(ah) : 2; g.decAway = aa ? amToDec(aa) : 2;
    g.draw = state === "post" && !g.home.winner && !g.away.winner;
    return g;
  }
  async function fetchSport(sp) {
    const r = await fetch("https://site.web.api.espn.com/apis/site/v2/sports/" + sp + "/scoreboard");
    if (!r.ok) throw new Error("ESPN " + r.status);
    const d = await r.json();
    return (d.events || []).map((e) => parseGame(e, sp)).filter(Boolean);
  }

  // ---------- storage (RTDB casinoplay/<uid>) ----------
  async function dbReady() {
    const w = window.CasinoWallet;
    return w && w.ready ? w.ready() : null;
  }

  async function placeBet(g, side) {
    const w = window.CasinoWallet;
    const stakeEl = document.getElementById("sb-stake");
    const stake = Math.floor(Number(stakeEl && stakeEl.value));
    const cur = Casino.currency();
    if (g.state === "post") { msg = "That game is final."; return render(); }
    if (!(stake >= MIN_STAKE)) { msg = "Enter a stake of at least " + MIN_STAKE + "."; return render(); }
    const bal = cur === "xp" ? Casino.xpBalance() : Casino.cashBalance();
    if (stake > bal) { msg = "You only have " + fmt(bal, cur) + "."; return render(); }
    const team = side === "home" ? g.home : g.away;
    const dec = Math.round((side === "home" ? g.decHome : g.decAway) * 1000) / 1000;
    const bet = { sport: g.sport, eid: g.id, pick: side, team: team.name, label: g.away.ab + " @ " + g.home.ab, stake, dec, cur, status: "open", at: Date.now() };
    try {
      if (cur === "xp") {
        const d = await dbReady(); if (!d) throw new Error("Sign in on the live site to bet XP.");
        const ref = d.db.ref("casinoplay/" + d.uid);
        const key = ref.child("bets").push().key;
        const res = await ref.transaction((v) => {
          v = v || {};
          const avail = Math.max(0, Casino.seasonXp() + (Number(v.adj) || 0));
          if (stake > avail) return; // abort
          v.adj = (Number(v.adj) || 0) - stake;
          v.bets = v.bets || {}; v.bets[key] = bet;
          return v;
        });
        if (!res.committed) throw new Error("Not enough XP.");
      } else {
        Casino.cashAdd(-stake);
        const d = await dbReady();
        if (d) await d.db.ref("casinoplay/" + d.uid + "/bets").push(bet);
        else { // offline/local fallback
          const lb = JSON.parse(localStorage.getItem("gg-sports-bets") || "{}");
          lb["l" + Date.now()] = bet; localStorage.setItem("gg-sports-bets", JSON.stringify(lb));
        }
      }
      msg = "Bet placed: " + team.name + " to win, " + fmt(stake, cur) + " at " + dec.toFixed(2) + "x.";
      pick = null;
    } catch (e) { msg = "Could not place the bet. " + (e && e.message || ""); }
    render();
  }

  // Settle open bets whose games are final. Idempotent: the open→settled change happens inside a transaction.
  async function settle() {
    const open = Object.keys(bets).filter((k) => bets[k] && bets[k].status === "open");
    if (!open.length) return;
    const bySport = {};
    open.forEach((k) => { (bySport[bets[k].sport] = bySport[bets[k].sport] || []).push(k); });
    const d = await dbReady();
    for (const sp of Object.keys(bySport)) {
      let list;
      try { list = sp === sport && events.length ? events : await fetchSport(sp); } catch (e) { continue; }
      const idx = {}; list.forEach((g) => { idx[g.id] = g; });
      // games not on the current scoreboard: look them up by date
      for (const k of bySport[sp]) {
        const b = bets[k];
        let g = idx[b.eid];
        if (!g) {
          try {
            const day = new Date(b.at).toISOString().slice(0, 10).replace(/-/g, "");
            const r = await fetch("https://site.web.api.espn.com/apis/site/v2/sports/" + sp + "/scoreboard?dates=" + day);
            const dd = await r.json();
            (dd.events || []).forEach((e) => { const pg = parseGame(e, sp); if (pg) idx[pg.id] = pg; });
            g = idx[b.eid];
          } catch (e) {}
        }
        if (!g || g.state !== "post") continue;
        let status, payout = 0;
        if (g.draw) { status = "push"; payout = b.stake; }
        else if ((b.pick === "home" && g.home.winner) || (b.pick === "away" && g.away.winner)) { status = "won"; payout = Math.round(b.stake * b.dec * 100) / 100; }
        else status = "lost";
        const result = g.away.ab + " " + g.away.score + " - " + g.home.ab + " " + g.home.score;
        let won = false;
        if (String(k).charAt(0) === "l" && !d) {
          const lb = JSON.parse(localStorage.getItem("gg-sports-bets") || "{}");
          if (lb[k] && lb[k].status === "open") { Object.assign(lb[k], { status, payout, result, settledAt: Date.now() }); localStorage.setItem("gg-sports-bets", JSON.stringify(lb)); won = true; }
        } else if (d) {
          const base = d.db.ref("casinoplay/" + d.uid);
          if (b.cur === "xp") {
            const res = await base.transaction((v) => {
              if (!v || !v.bets || !v.bets[k] || v.bets[k].status !== "open") return; // already settled
              Object.assign(v.bets[k], { status, payout, result, settledAt: Date.now() });
              if (payout > 0) v.adj = (Number(v.adj) || 0) + payout;
              return v;
            });
            won = !!res.committed;
          } else {
            const res = await base.child("bets/" + k).transaction((v) => {
              if (!v || v.status !== "open") return;
              return Object.assign(v, { status, payout, result, settledAt: Date.now() });
            });
            won = !!res.committed;
            if (won && payout > 0) Casino.cashAdd(payout);
          }
        }
        if (won && status !== "lost") msg = (status === "won" ? "You won " : "Push — refunded ") + fmt(payout, b.cur) + " on " + b.team + ".";
      }
    }
  }

  async function loadBets() {
    const d = await dbReady();
    if (d) {
      const ref = d.db.ref("casinoplay/" + d.uid + "/bets");
      if (!loadBets.listening) {
        loadBets.listening = true;
        ref.on("value", (s) => { bets = s.val() || {}; if (Casino.room === "sports") render(); });
      } else bets = (await ref.get()).val() || {};
    } else bets = JSON.parse(localStorage.getItem("gg-sports-bets") || "{}");
  }

  // ---------- UI ----------
  function logo(t) { return t.logo ? '<img src="' + esc(t.logo) + '" alt="" width="26" height="26" loading="lazy" style="object-fit:contain">' : ""; }
  function gameCard(g) {
    const live = g.state === "in", fin = g.state === "post";
    const when = live ? '<span class="sb-live">● LIVE</span> ' + esc(g.detail) : fin ? "Final" + (g.detail && !/^final$/i.test(g.detail) ? " · " + esc(g.detail) : "") : esc(new Date(g.date).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) + " ET");
    const row = (t, side) => {
      const dec = side === "home" ? g.decHome : g.decAway, ml = side === "home" ? g.mlHome : g.mlAway;
      const won = fin && t.winner;
      return '<div class="sb-team' + (won ? " won" : "") + '">' + logo(t) + '<span class="sb-nm">' + esc(t.name) + '</span><b class="sb-sc">' + (g.state === "pre" ? "" : esc(t.score)) + "</b>"
        + (fin ? "" : '<button class="sb-pick' + (pick && pick.id === g.id && pick.side === side ? " on" : "") + '" data-g="' + esc(g.id) + '" data-s="' + side + '" type="button">' + dec.toFixed(2) + "x" + (ml ? " <small>" + esc(ml > 0 && ml[0] !== "+" && ml[0] !== "-" ? "+" + ml : ml) + "</small>" : " <small>even</small>") + "</button>")
        + "</div>";
    };
    const odds = (g.spread || g.ou !== "") ? '<div class="sb-odds">' + (g.spread ? "Spread " + esc(g.spread) : "") + (g.spread && g.ou !== "" ? " · " : "") + (g.ou !== "" ? "O/U " + esc(g.ou) : "") + "</div>" : "";
    const betting = pick && pick.id === g.id && !fin;
    const cur = Casino.currency();
    const form = betting ? '<div class="sb-form"><span>Bet on <b>' + esc((pick.side === "home" ? g.home : g.away).name) + "</b> with " + curName(cur) + '</span><input id="sb-stake" type="number" min="1" step="1" inputmode="numeric" placeholder="Stake"><button class="btn primary" id="sb-place" type="button">Place bet</button><button class="btn" id="sb-cancel" type="button">Cancel</button></div>' : "";
    return '<div class="sb-game"><div class="sb-when">' + when + "</div>" + row(g.away, "away") + row(g.home, "home") + odds + form + "</div>";
  }
  function betsHtml() {
    const ks = Object.keys(bets).sort((a, b) => (bets[b].at || 0) - (bets[a].at || 0));
    if (!ks.length) return '<p class="sb-empty">No bets yet. Pick a team to bet.</p>';
    return '<div class="sb-bets">' + ks.map((k) => {
      const b = bets[k];
      const st = b.status === "open" ? "Open" : b.status === "won" ? "Won +" + fmt(b.payout || 0, b.cur) : b.status === "push" ? "Push (refunded)" : "Lost";
      return '<div class="sb-bet ' + esc(b.status) + '"><div><b>' + esc(b.team) + "</b> to win · " + esc(b.label) + '<small>' + esc((SPORTS.find((s) => s[0] === b.sport) || [])[1] || b.sport) + (b.result ? " · " + esc(b.result) : "") + "</small></div>"
        + "<div>" + fmt(b.stake, b.cur) + " @ " + Number(b.dec).toFixed(2) + "x<small>" + esc(st) + "</small></div></div>";
    }).join("") + "</div>";
  }
  function render() {
    if (Casino.room !== "sports") return;
    const cur = Casino.currency();
    let body = "";
    if (view === "mybets") body = betsHtml();
    else {
      const grp = (st, title) => {
        const list = events.filter((g) => g.state === st);
        return list.length ? '<h3 class="sb-h">' + title + "</h3>" + list.map(gameCard).join("") : "";
      };
      body = loading && !events.length ? '<p class="sb-empty">Loading games…</p>' : (grp("in", "Live") + grp("pre", "Upcoming") + grp("post", "Final")) || '<p class="sb-empty">No games on the board right now. Try another sport.</p>';
    }
    const stakeKeep = document.getElementById("sb-stake") ? document.getElementById("sb-stake").value : "";
    app().innerHTML = casinoChrome()
      + '<div class="screen sb-screen"><div class="sb-head"><a class="back" href="#lobby">Casino lobby</a><h1>LIVE SPORTS BETTING</h1>'
      + '<div class="sb-bal">Playing with <b>' + (cur === "xp" ? "XP" : "Fake money") + "</b> · " + fmt(Casino.get(), cur) + "</div></div>"
      + '<div class="sb-tabs">' + SPORTS.map((s) => '<button type="button" data-sp="' + s[0] + '" class="' + (sport === s[0] && view === "games" ? "on" : "") + '">' + s[1] + "</button>").join("")
      + '<button type="button" data-view="mybets" class="sb-my' + (view === "mybets" ? " on" : "") + '">My Bets</button></div>'
      + (msg ? '<p class="sb-msg">' + esc(msg) + "</p>" : "")
      + '<p class="sb-note">Pick a team to win (moneyline). You can bet on upcoming and live games until they go final. Play money / XP only.</p>'
      + body + "</div>";
    const si = document.getElementById("sb-stake"); if (si && stakeKeep) si.value = stakeKeep;
  }
  async function refresh(settleToo) {
    if (Casino.room !== "sports") return;
    loading = true;
    try { events = await fetchSport(sport); } catch (e) { msg = "Could not load scores. Retrying…"; }
    loading = false;
    await loadBets();
    if (settleToo !== false) await settle();
    render();
  }
  function start() {
    Casino.room = "sports";
    Casino.leaveCheck = function () { stop(); return true; };
    msg = ""; pick = null;
    render();
    refresh();
    clearInterval(timer);
    timer = setInterval(() => { if (Casino.room === "sports" && !document.hidden) refresh(); }, 30000);
  }
  function stop() { clearInterval(timer); timer = null; Casino.leaveCheck = null; }

  document.addEventListener("click", (e) => {
    if (Casino.room !== "sports") return;
    const t = e.target.closest && e.target.closest("button");
    if (!t) return;
    if (t.dataset.sp) { sport = t.dataset.sp; view = "games"; events = []; pick = null; msg = ""; render(); refresh(); return; }
    if (t.dataset.view === "mybets") { view = "mybets"; render(); settle().then(render); return; }
    if (t.classList.contains("sb-pick")) { pick = { id: t.dataset.g, side: t.dataset.s }; msg = ""; render(); const s = document.getElementById("sb-stake"); if (s) s.focus(); return; }
    if (t.id === "sb-cancel") { pick = null; render(); return; }
    if (t.id === "sb-place" && pick) { const g = events.find((x) => x.id === pick.id); if (g) { t.disabled = true; placeBet(g, pick.side); } }
  });
  window.SportsBet = { start, stop, settle };
})();
