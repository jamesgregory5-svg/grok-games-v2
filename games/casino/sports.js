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
    const r = await fetch("https://site.web.api.espn.com/apis/site/v2/sports/" + sp + "/scoreboard?_t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("ESPN " + r.status);
    const d = await r.json();
    return (d.events || []).map((e) => parseGame(e, sp)).filter(Boolean);
  }


  // ---------- player bets (props) ----------
  const PROP_DEC = 1.9;
  const PROP_STATS = {
    fb: [["pass", "Pass yds", 224.5], ["rush", "Rush yds", 49.5], ["rec", "Rec yds", 44.5]],
    bk: [["pts", "Points", 12.5], ["reb", "Rebounds", 4.5], ["ast", "Assists", 2.5]],
    hk: [["goals", "Goals", 0.5], ["pts", "Points", 0.5]],
    bb: [["hits", "Hits", 0.5], ["tb", "Total bases", 1.5]],
    sc: [["goal", "Anytime scorer", 0.5]]
  };
  function kindOf(sp) { return sp.indexOf("football") >= 0 ? "fb" : sp.indexOf("basketball") >= 0 ? "bk" : sp.indexOf("hockey") >= 0 ? "hk" : sp.indexOf("baseball") >= 0 ? "bb" : "sc"; }
  const half = (v) => Math.floor(v) + 0.5;
  const propsOpen = {}, propsData = {}, propsLoading = {};
  let propPick = null; // {gid, aid, stat, side}
  const summaries = {};
  async function summary(sp, eid) {
    const k = sp + "/" + eid;
    if (summaries[k] && Date.now() - summaries[k].t < 25000) return summaries[k].d;
    const r = await fetch("https://site.api.espn.com/apis/site/v2/sports/" + sp + "/summary?event=" + encodeURIComponent(eid) + "&_t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("ESPN " + r.status);
    const d = await r.json(); summaries[k] = { t: Date.now(), d }; return d;
  }
  const num = (x) => { const n = parseFloat(String(x == null ? "" : x).replace(/,/g, "")); return isFinite(n) ? n : null; };
  // Read one stat for an athlete from a box score. Returns null if the player has no line (DNP).
  function boxStat(d, kind, aid, stat) {
    const teams = (d.boxscore && d.boxscore.players) || [];
    let found = null, played = false;
    const scan = (fn) => { teams.forEach((t) => (t.statistics || []).forEach((cat) => (cat.athletes || []).forEach((a) => { if (String(a.athlete && a.athlete.id) === String(aid)) fn(cat, a); }))); };
    if (kind === "fb") {
      const cat = { pass: "passing", rush: "rushing", rec: "receiving" }[stat];
      scan((c, a) => { played = true; if (c.name === cat) { const i = (c.labels || c.names || []).indexOf("YDS"); found = i >= 0 ? num(a.stats[i]) : null; } });
      if (played && found == null) found = 0;
    } else if (kind === "bk") {
      const lab = { pts: "PTS", reb: "REB", ast: "AST" }[stat];
      scan((c, a) => { const i = (c.labels || []).indexOf(lab); if (i >= 0) { played = true; found = num(a.stats[i]); } if (a.didNotPlay) played = false; });
    } else if (kind === "hk") {
      scan((c, a) => { const L = c.labels || []; const g = L.indexOf("G"), as = L.indexOf("A"); if (g >= 0) { played = true; const gv = num(a.stats[g]) || 0; found = stat === "goals" ? gv : gv + (as >= 0 ? num(a.stats[as]) || 0 : 0); } });
    } else if (kind === "bb") {
      scan((c, a) => { const L = c.labels || []; if (c.type !== "batting" && L.indexOf("AB") < 0) return; const h = L.indexOf("H"), ab = L.indexOf("AB"), slg = L.indexOf("SLG"); if (h < 0) return; played = true;
        const hv = num(a.stats[h]) || 0; if (stat === "hits") found = hv; else { const tb = slg >= 0 && ab >= 0 ? Math.round((num(a.stats[slg]) || 0) * (num(a.stats[ab]) || 0)) : null; found = tb; } });
    } else if (kind === "sc") {
      (d.rosters || []).forEach((r) => (r.roster || []).forEach((a) => { if (String(a.athlete && a.athlete.id) === String(aid)) {
        const st = {}; (a.stats || []).forEach((x) => { st[x.name] = num(x.value != null ? x.value : x.displayValue); });
        played = !!(a.starter || a.subbedIn || (st.appearances || 0) > 0);
        found = st.totalGoals || 0; } }));
    }
    return { played: played && found != null, value: found };
  }
  // Build prop candidates for a game.
  async function loadProps(g) {
    const kind = kindOf(g.sport), stats = PROP_STATS[kind];
    propsLoading[g.id] = true; render();
    try {
      const d = await summary(g.sport, g.id);
      const players = {}; // aid -> {aid, name, team, pos, lines:{stat:line}, avg:{}}
      const add = (a, team, pos) => { const id = String(a.id); if (!players[id]) players[id] = { aid: id, name: a.displayName || a.fullName || "Player", team, pos: pos || "", avg: {} }; return players[id]; };
      // season averages from leaders
      (d.leaders || []).forEach((L) => {
        const tab = L.team && L.team.abbreviation || "";
        (L.leaders || []).forEach((l) => (l.leaders || []).forEach((x) => {
          const p = add(x.athlete, tab, x.athlete.position && x.athlete.position.abbreviation);
          const v = num(x.value != null ? x.value : x.displayValue);
          if (kind === "bk") { const m = { pointsPerGame: "pts", reboundsPerGame: "reb", assistsPerGame: "ast" }[l.name]; if (m && v != null) p.avg[m] = v; }
          if (kind === "hk") { const m = { goals: "goals", points: "pts" }[l.name]; if (m && v != null) p.avg[m] = v / 30; }
        }));
      });
      // players in the box score (live/final) 
      ((d.boxscore && d.boxscore.players) || []).forEach((t) => {
        const tab = t.team && t.team.abbreviation || "";
        (t.statistics || []).forEach((c) => (c.athletes || []).forEach((a) => {
          if (!a.athlete) return;
          if (kind === "bb" && c.type && c.type !== "batting") return;
          if (kind === "hk" && c.name === "goalies") return;
          const p = add(a.athlete, tab, a.athlete.position && a.athlete.position.abbreviation);
          if (kind === "fb") { const m = { passing: "pass", rushing: "rush", receiving: "rec" }[c.name]; if (m) p.cat = m; }
        }));
      });
      // soccer: match rosters
      if (kind === "sc") (d.rosters || []).forEach((r) => (r.roster || []).forEach((a) => { if (a.athlete) { const p = add(a.athlete, r.team && r.team.abbreviation, a.position && a.position.abbreviation); p.starter = !!a.starter; } }));
      // upcoming games without box/roster: team rosters
      if (g.state === "pre" || Object.keys(players).length < 8 || kind === "bb") {
        for (const side of ["away", "home"]) {
          const tid = g[side].id; if (!tid) continue;
          try {
            const rr = await fetch("https://site.web.api.espn.com/apis/site/v2/sports/" + g.sport + "/teams/" + tid + "/roster");
            const rd = await rr.json();
            (rd.athletes || []).forEach((grp) => {
              const items = grp.items || [grp];
              items.forEach((a) => { if (!a || !a.id) return; const pos = (a.position && a.position.abbreviation) || ""; if (kind === "bb" && /^(SP|RP|P)$/.test(pos)) return; if (kind === "hk" && pos === "G") return; if (kind === "sc" && pos === "G") return; add(a, g[side].ab, pos); });
            });
          } catch (e) {}
        }
      }
      const list = Object.values(players).map((p) => {
        p.lines = {};
        const role = kind === "fb" ? (p.cat === "pass" || /^(QB)$/.test(p.pos) ? "QB" : p.cat === "rush" || /^(RB|FB|HB)$/.test(p.pos) ? "RB" : p.cat === "rec" || /^(WR|TE)$/.test(p.pos) ? "WR" : "") : "";
        p.role = role;
        stats.forEach(([k, , def]) => {
          let line = def;
          if (p.avg[k] != null && p.avg[k] > 0) line = half(p.avg[k]);
          else if (kind === "fb") {
            const D = { QB: { pass: 224.5, rush: 14.5, rec: 0.5 }, RB: { pass: 0.5, rush: 54.5, rec: 14.5 }, WR: { pass: 0.5, rush: 4.5, rec: 44.5 } }[role];
            line = D ? D[k] : def;
          }
          else if (kind === "hk" && k === "pts" && /^(D)$/.test(p.pos)) line = 0.5;
          p.lines[k] = line;
        });
        // headline stat for sorting
        p.rank = kind === "fb" ? (p.cat ? 3 : 1) + (p.role === "QB" ? 0.5 : 0) + (p.avg ? 0 : 0) : Object.keys(p.avg).length ? 2 : 0;
        if (kind === "sc" && p.starter) p.rank += 1;
        if (kind === "bk" && p.avg.pts) p.rank += p.avg.pts / 100;
        return p;
      }).filter((p) => !(kind === "fb" && (/^team$/i.test(p.name.trim()) || !p.role)));
      list.sort((a, b) => b.rank - a.rank || a.team.localeCompare(b.team) || a.name.localeCompare(b.name));
      propsData[g.id] = { kind, list: list.slice(0, 24) };
    } catch (e) { propsData[g.id] = { kind, list: [], err: true }; }
    propsLoading[g.id] = false; render();
  }
  function propsHtml(g) {
    if (g.state === "post") return "";
    const open = !!propsOpen[g.id];
    let h = '<button type="button" class="sb-props-toggle" data-props="' + esc(g.id) + '">' + (open ? "▾" : "▸") + " Player bets</button>";
    if (!open) return h;
    const pd = propsData[g.id];
    if (propsLoading[g.id] || !pd) return h + '<div class="sb-props"><small>Loading players…</small></div>';
    if (!pd.list.length) return h + '<div class="sb-props"><small>' + (pd.err ? "Could not load players." : "No player data for this game yet.") + "</small></div>";
    const stats = PROP_STATS[pd.kind], cur = Casino.currency();
    h += '<div class="sb-props">' + pd.list.map((p) => '<div class="sb-prop"><div class="sb-prop-n"><b>' + esc(p.name) + "</b> <small>" + esc(p.team) + (p.pos ? " · " + esc(p.pos) : "") + "</small></div>"
      + stats.map(([k, label]) => {
        if (pd.kind === "sc") {
          const on = (sd) => propPick && propPick.gid === g.id && propPick.aid === p.aid && propPick.side === sd ? " on" : "";
          return '<span class="sb-prop-s"><small>' + label + '</small><button type="button" class="sb-pp' + on("yes") + '" data-pg="' + esc(g.id) + '" data-pa="' + esc(p.aid) + '" data-pk="goal" data-ps="yes">Yes 1.9x</button><button type="button" class="sb-pp' + on("no") + '" data-pg="' + esc(g.id) + '" data-pa="' + esc(p.aid) + '" data-pk="goal" data-ps="no">No 1.9x</button></span>';
        }
        const on = (sd) => propPick && propPick.gid === g.id && propPick.aid === p.aid && propPick.stat === k && propPick.side === sd ? " on" : "";
        return '<span class="sb-prop-s"><small>' + label + " " + p.lines[k] + '</small><button type="button" class="sb-pp' + on("over") + '" data-pg="' + esc(g.id) + '" data-pa="' + esc(p.aid) + '" data-pk="' + k + '" data-ps="over">O 1.9x</button><button type="button" class="sb-pp' + on("under") + '" data-pg="' + esc(g.id) + '" data-pa="' + esc(p.aid) + '" data-pk="' + k + '" data-ps="under">U 1.9x</button></span>';
      }).join("") + "</div>").join("");
    if (propPick && propPick.gid === g.id) {
      const p = pd.list.find((x) => x.aid === propPick.aid);
      const label = (stats.find((x) => x[0] === propPick.stat) || [])[1] || "";
      h += '<div class="sb-form"><span>' + esc(p ? p.name : "") + " · " + esc(propPick.side === "yes" || propPick.side === "no" ? (propPick.side === "yes" ? "Scores" : "Doesn't score") : propPick.side.toUpperCase() + " " + (p ? p.lines[propPick.stat] : "") + " " + esc(label)) + " with " + curName(cur) + '</span><input id="sb-stake" type="number" min="1" step="1" inputmode="numeric" placeholder="Stake"><button class="btn primary" id="sb-prop-place" type="button">Place bet</button><button class="btn" id="sb-prop-cancel" type="button">Cancel</button></div>';
    }
    return h + "</div>";
  }
  async function placeProp(g) {
    const pp = propPick; if (!pp) return;
    const pd = propsData[g.id], p = pd && pd.list.find((x) => x.aid === pp.aid); if (!p) return;
    const stakeEl = document.getElementById("sb-stake");
    const stake = Math.floor(Number(stakeEl && stakeEl.value));
    const cur = Casino.currency();
    if (g.state === "post") { msg = "That game is final."; return render(); }
    if (!(stake >= MIN_STAKE)) { msg = "Enter a stake of at least " + MIN_STAKE + "."; return render(); }
    const bal = cur === "xp" ? Casino.xpBalance() : Casino.cashBalance();
    if (stake > bal) { msg = "You only have " + fmt(bal, cur) + "."; return render(); }
    const label = (PROP_STATS[pd.kind].find((x) => x[0] === pp.stat) || [])[1] || pp.stat;
    const bet = { type: "prop", sport: g.sport, eid: g.id, pick: pp.side, aid: p.aid, player: p.name, stat: pp.stat, statLabel: label, line: pd.kind === "sc" ? 0.5 : p.lines[pp.stat],
      team: p.name, label: g.away.ab + " @ " + g.home.ab, stake, dec: PROP_DEC, cur, status: "open", at: Date.now(), gdate: g.date || "" };
    try {
      await saveBet(bet, cur, stake);
      msg = "Player bet placed: " + p.name + " " + (pp.side === "yes" ? "to score" : pp.side === "no" ? "not to score" : pp.side + " " + bet.line + " " + label) + ", " + fmt(stake, cur) + " at 1.90x.";
      propPick = null;
    } catch (e) { msg = "Could not place the bet. " + (e && e.message || ""); }
    render();
  }

  // ---------- storage (RTDB casinoplay/<uid>) ----------
  async function dbReady() {
    const w = window.CasinoWallet;
    return w && w.ready ? w.ready() : null;
  }

  async function saveBet(bet, cur, stake) {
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
      try { if (window.CasinoWallet && CasinoWallet.syncSeason) await CasinoWallet.syncSeason(); } catch (e) {}
    } else {
      Casino.cashAdd(-stake);
      const d = await dbReady();
      if (d) await d.db.ref("casinoplay/" + d.uid + "/bets").push(bet);
      else { // offline/local fallback
        const lb = JSON.parse(localStorage.getItem("gg-sports-bets") || "{}");
        lb["l" + Date.now()] = bet; localStorage.setItem("gg-sports-bets", JSON.stringify(lb));
      }
    }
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
      await saveBet(bet, cur, stake);
      msg = "Bet placed: " + team.name + " to win, " + fmt(stake, cur) + " at " + dec.toFixed(2) + "x.";
      pick = null;
    } catch (e) { msg = "Could not place the bet. " + (e && e.message || ""); }
    render();
  }

  // v2.4.42: build a game record from the ESPN event summary (works for games from any past date)
  function gameFromSummary(d, sp, eid) {
    const c = d && d.header && d.header.competitions && d.header.competitions[0];
    if (!c) return null;
    const st = c.status || {};
    const team = (ha) => {
      const t = (c.competitors || []).find((x) => x.homeAway === ha) || {};
      const tm = t.team || {};
      return { ab: tm.abbreviation || tm.shortDisplayName || "?", score: t.score != null ? String(t.score) : "", winner: !!t.winner };
    };
    const g = { id: String(eid), sport: sp, state: (st.type && st.type.completed) ? "post" : ((st.type && st.type.state) || "pre"), home: team("home"), away: team("away") };
    g.draw = g.state === "post" && !g.home.winner && !g.away.winner;
    return g;
  }
  const sumGames = {};
  async function lookupSummary(sp, eid) {
    const k = sp + "/" + eid;
    if (sumGames[k] && sumGames[k].state === "post") return sumGames[k];
    const d = await summary(sp, eid);
    const g = gameFromSummary(d, sp, eid);
    if (g) sumGames[k] = g;
    return g;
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
      try { list = sp === sport && events.length ? events : await fetchSport(sp); } catch (e) { list = []; } // v2.4.43: still settle via summary if the scoreboard fails
      const idx = {}; list.forEach((g) => { idx[g.id] = g; });
      // games not on the current scoreboard: look them up by date
      for (const k of bySport[sp]) {
        const b = bets[k];
        let g = idx[b.eid];
        if (!g || g.state !== "post") {
          // v2.4.42: not on today board (past days) -> ask ESPN for this event directly
          try { const sg = await lookupSummary(sp, b.eid); if (sg) g = sg; } catch (e) {}
        }
        if (!g) {
          try {
            const day = new Date(b.at).toISOString().slice(0, 10).replace(/-/g, "");
            const r = await fetch("https://site.web.api.espn.com/apis/site/v2/sports/" + sp + "/scoreboard?dates=" + day + "&_t=" + Date.now(), { cache: "no-store" });
            const dd = await r.json();
            (dd.events || []).forEach((e) => { const pg = parseGame(e, sp); if (pg) idx[pg.id] = pg; });
            g = idx[b.eid];
          } catch (e) {}
        }
        if (!g || g.state !== "post") continue;
        let status, payout = 0, propResult = null;
        if (b.type === "prop") {
          let d2 = null;
          try { d2 = await summary(sp, b.eid); } catch (e) { continue; }
          const bs = boxStat(d2, kindOf(sp), b.aid, b.stat);
          if (!bs.played) { status = "push"; payout = b.stake; propResult = "Didn't play — refunded"; }
          else if (b.pick === "yes" || b.pick === "no") { const scored = bs.value >= 1; status = (b.pick === "yes") === scored ? "won" : "lost"; propResult = scored ? "Scored" : "No goal"; if (status === "won") payout = Math.round(b.stake * b.dec); }
          else if (bs.value === b.line) { status = "push"; payout = b.stake; propResult = bs.value + " " + (b.statLabel || ""); }
          else { status = (bs.value > b.line) === (b.pick === "over") ? "won" : "lost"; propResult = bs.value + " " + (b.statLabel || ""); if (status === "won") payout = Math.round(b.stake * b.dec); }
        }
        else if (g.draw) { status = "push"; payout = b.stake; }
        else if ((b.pick === "home" && g.home.winner) || (b.pick === "away" && g.away.winner)) { status = "won"; payout = Math.round(b.stake * b.dec); }
        else status = "lost";
        const result = (propResult ? propResult + " · " : "") + g.away.ab + " " + g.away.score + " - " + g.home.ab + " " + g.home.score;
        let won = false;
        if (String(k).charAt(0) === "l" && !d) {
          const lb = JSON.parse(localStorage.getItem("gg-sports-bets") || "{}");
          if (lb[k] && lb[k].status === "open") { Object.assign(lb[k], { status, payout, result, settledAt: Date.now() }); localStorage.setItem("gg-sports-bets", JSON.stringify(lb)); won = true; }
        } else if (d) {
          const base = d.db.ref("casinoplay/" + d.uid);
          if (b.cur === "xp") {
            // v2.4.43: settle the bet itself (claim once), then credit the payout
            const res = await base.child("bets/" + k).transaction((v) => {
              if (!v || v.status !== "open") return;
              return Object.assign(v, { status, payout, result, settledAt: Date.now() });
            });
            won = !!res.committed && res.snapshot && res.snapshot.val() && res.snapshot.val().status === status;
            if (won && payout > 0) await base.child("adj").transaction((v) => (Number(v) || 0) + payout);
            try { if (won && window.CasinoWallet && CasinoWallet.syncSeason) await CasinoWallet.syncSeason(); } catch (e) {}
          } else {
            const res = await base.child("bets/" + k).transaction((v) => {
              if (!v || v.status !== "open") return;
              return Object.assign(v, { status, payout, result, settledAt: Date.now() });
            });
            won = !!res.committed;
            if (won && payout > 0) Casino.cashAdd(payout);
          }
        }
        if (won && status === "won" && payout > b.stake) { try { if (window.GrokAuth && GrokAuth.reportGame) GrokAuth.reportGame("casino", payout - b.stake); } catch (e) {} }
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
        // v2.4.43: wait for the first snapshot so settle sees the open bets, then settle whenever bets change
        await new Promise((done) => { let first = true; ref.on("value", (s) => {
          bets = s.val() || {};
          if (first) { first = false; done(); return; }
          if (Casino.room === "sports") { render(); clearTimeout(loadBets.t); loadBets.t = setTimeout(() => { if (Casino.room === "sports") settle().then(render); }, 400); }
        }, () => done()); });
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
    return '<div class="sb-game"><div class="sb-when">' + when + "</div>" + row(g.away, "away") + row(g.home, "home") + odds + form + propsHtml(g) + "</div>";
  }
  function betsHtml() {
    const ks = Object.keys(bets).sort((a, b) => (bets[b].at || 0) - (bets[a].at || 0));
    if (!ks.length) return '<p class="sb-empty">No bets yet. Pick a team to bet.</p>';
    return '<div class="sb-bets">' + ks.map((k) => {
      const b = bets[k];
      const st = b.status === "open" ? "Open" : b.status === "won" ? "Won +" + fmt(b.payout || 0, b.cur) : b.status === "push" ? "Push (refunded)" : "Lost";
      const what = b.type === "prop" ? "</b> " + esc(b.pick === "yes" ? "to score" : b.pick === "no" ? "not to score" : b.pick + " " + b.line + " " + (b.statLabel || "")) + " · " + esc(b.label) : "</b> to win · " + esc(b.label);
      return '<div class="sb-bet ' + esc(b.status) + '"><div>' + (b.type === "prop" ? '<span class="sb-tag">PLAYER</span> ' : "") + "<b>" + esc(b.type === "prop" ? (b.player || b.team) : b.team) + what + '<small>' + esc((SPORTS.find((s) => s[0] === b.sport) || [])[1] || b.sport) + (b.result ? " · " + esc(b.result) : "") + "</small></div>"
        + "<div>" + fmt(b.stake, b.cur) + " @ " + Number(b.dec).toFixed(2) + "x<small>" + esc(st) + "</small></div></div>";
    }).join("") + "</div>";
  }
  let lastUpd = 0;
  function updText() { if (!lastUpd) return ""; const s = Math.round((Date.now() - lastUpd) / 1000); return s < 10 ? "Updated just now" : s < 60 ? "Updated " + s + "s ago" : "Updated " + Math.round(s / 60) + "m ago"; }
  setInterval(() => { const e = document.getElementById("sb-upd"); if (e && Casino.room === "sports") e.textContent = updText(); }, 5000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && window.Casino && Casino.room === "sports") refresh(); });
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
      + '<button type="button" data-view="mybets" class="sb-my' + (view === "mybets" ? " on" : "") + '">My Bets</button>'
      + '<button type="button" id="sb-refresh" class="sb-my">Refresh</button><span class="sb-upd" id="sb-upd" style="align-self:center;font-size:12px;opacity:.8;margin-left:6px">' + updText() + "</span></div>"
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
    lastUpd = Date.now();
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
    if (t.dataset.props) { const id = t.dataset.props; propsOpen[id] = !propsOpen[id]; propPick = null; const g = events.find((x) => x.id === id); if (propsOpen[id] && g && !propsData[id]) loadProps(g); else render(); return; }
    if (t.classList.contains("sb-pp")) { propPick = { gid: t.dataset.pg, aid: t.dataset.pa, stat: t.dataset.pk, side: t.dataset.ps }; pick = null; msg = ""; render(); const s = document.getElementById("sb-stake"); if (s) s.focus(); return; }
    if (t.id === "sb-prop-cancel") { propPick = null; render(); return; }
    if (t.id === "sb-prop-place" && propPick) { const g = events.find((x) => x.id === propPick.gid); if (g) { t.disabled = true; placeProp(g); } return; }
    if (t.id === "sb-refresh") { t.disabled = true; loadBets().then(() => refresh()); return; }
    if (t.dataset.sp) { sport = t.dataset.sp; view = "games"; events = []; pick = null; propPick = null; msg = ""; render(); refresh(); return; }
    if (t.dataset.view === "mybets") { view = "mybets"; render(); loadBets().then(settle).then(render); return; }
    if (t.classList.contains("sb-pick")) { propPick = null; pick = { id: t.dataset.g, side: t.dataset.s }; msg = ""; render(); const s = document.getElementById("sb-stake"); if (s) s.focus(); return; }
    if (t.id === "sb-cancel") { pick = null; render(); return; }
    if (t.id === "sb-place" && pick) { const g = events.find((x) => x.id === pick.id); if (g) { t.disabled = true; placeBet(g, pick.side); } }
  });
  window.SportsBet = { start, stop, settle };
})();
