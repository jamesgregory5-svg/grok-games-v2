/* Daily challenges, login streak and tier celebrations. */
(function () {
  "use strict";
  var challenges = [
    { id: "wins", title: "Win 2 games", detail: "Win in Chess, Pong, Live Uno, City Sim, Hill.io, Impostor, or Roast Battles.", target: 2, xp: 75 },
    { id: "games", title: "Play 3 different games", detail: "Spend at least 30 seconds in each game.", target: 3, xp: 75 },
    { id: "time", title: "Play one game for 2 minutes", detail: "Keep the same game open and visible.", target: 1, xp: 50 }
  ];
  var rewards = ["", "Rookie title", "Cyan avatar", "Silver frame", "Regular title", "Lime avatar", "Neon frame", "Grinder title", "Coral avatar", "Sharpshooter title", "Gold frame", "Amber avatar", "Duel King title", "Mint avatar", "Fire frame", "Ace title", "Indigo avatar", "Hustler title", "Rainbow frame", "Midnight avatar", "Legend title + frame"];
  function rewardName(tier) {
    var list = window.GGSocial && window.GGSocial.REWARDS;
    if (list) {
      for (var i = 0; i < list.length; i++) if (list[i].tier === tier) return list[i].label || (list[i].type === "title" ? list[i].v + " title" : list[i].v);
    }
    return rewards[tier] || ("Tier " + tier);
  }
  function loginReward(n) { return 100 + 25 * (Math.min(7, Math.max(1, Number(n) || 1)) - 1); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dayNow() {
    var GA = window.GrokAuth;
    if (GA && GA.etDay) return GA.etDay();
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-");
    return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  }
  function value(d, id) {
    if (!d) return 0;
    return id === "wins" ? Number(d.wins) || 0 : id === "games" ? (d.games || []).length : d.time ? 1 : 0;
  }
  function update(previous, event, day) {
    var d = previous && previous.day === day ? JSON.parse(JSON.stringify(previous)) : { day: day, wins: 0, games: [], time: false, claimed: {}, seen: [] };
    var before = JSON.stringify(d), earned = 0, completed = [];
    if (event.type === "win") {
      var key = event.unique ? String(event.game) + ":" + String(event.unique) : "";
      if (d.wins < 2 && (!key || d.seen.indexOf(key) < 0)) {
        d.wins++;
        if (key) d.seen.push(key);
      }
    } else if (event.type === "play" && event.game) {
      if (d.games.length < 3 && d.games.indexOf(event.game) < 0) d.games.push(event.game);
      if (event.long) d.time = true;
    }
    challenges.forEach(function (c) {
      if (!d.claimed[c.id] && value(d, c.id) >= c.target) {
        d.claimed[c.id] = true; earned += c.xp;
        completed.push({ title: c.title, xp: c.xp });
      }
    });
    if (!d.claimed.bonus && challenges.every(function (c) { return d.claimed[c.id]; })) {
      d.claimed.bonus = true; earned += 100;
      completed.push({ title: "All daily challenges complete", xp: 100 });
    }
    var changed = before !== JSON.stringify(d);
    return { daily: changed || (previous && previous.day === day) ? d : (previous || null), changed: changed, xp: earned, completed: completed };
  }

  // Free bonus Season XP on top of XP earned from games. Nothing is spent or bet.
  // One roll per XP award from a game, at most one roll every 12 seconds.
  var luckyTable = [
    { kind: "jackpot", chance: 0.02, label: "JACKPOT!" },
    { kind: "bonus", chance: 0.10, label: "Surprise bonus" },
    { kind: "small", chance: 0.55, label: "Lucky drop" }
  ];
  var smallAmounts = [10, 15, 20, 25];
  var LUCKY_COOLDOWN = 12000;
  function luckyAmount(kind, r2) {
    if (kind === "jackpot") return 1000;
    if (kind === "bonus") return 100;
    return smallAmounts[Math.min(smallAmounts.length - 1, Math.floor((r2 == null ? Math.random() : r2) * smallAmounts.length))];
  }
  function luckyFromRoll(r, r2) {
    var acc = 0;
    for (var i = 0; i < luckyTable.length; i++) {
      acc += luckyTable[i].chance;
      if (r < acc) { var t = luckyTable[i]; return { kind: t.kind, label: t.label, xp: luckyAmount(t.kind, r2) }; }
    }
    return null;
  }
  function luckyKey() {
    var uid = "";
    try { uid = window.GrokAuth && GrokAuth.currentUid ? GrokAuth.currentUid() || "" : ""; } catch (e) {}
    return "gg-lucky-" + uid;
  }
  function luckyState() {
    try { var s = JSON.parse(localStorage.getItem(luckyKey())); if (s && typeof s === "object") { s.recent = s.recent || []; s.today = s.today || {}; return s; } } catch (e) {}
    return { recent: [], today: {}, last: 0 };
  }
  function saveLucky(s) { try { localStorage.setItem(luckyKey(), JSON.stringify(s)); } catch (e) {} }
  function rollLucky(force) {
    var s = luckyState(), now = Date.now();
    if (!force && s.last && now - s.last < LUCKY_COOLDOWN) return null;
    var hit = force ? { kind: force, label: (luckyTable.filter(function (t) { return t.kind === force; })[0] || {}).label || force, xp: luckyAmount(force, force === "small" ? 0.3 : null) } : luckyFromRoll(Math.random());
    s.last = now;
    saveLucky(s);
    return hit;
  }
  function recordLucky(hit) {
    if (!hit) return;
    var s = luckyState(), day = dayNow();
    if (s.today.day !== day) s.today = { day: day, count: 0, xp: 0 };
    s.today.count = (s.today.count || 0) + 1; s.today.xp = (s.today.xp || 0) + hit.xp;
    s.recent.unshift({ kind: hit.kind, label: hit.label, xp: hit.xp, at: Date.now() });
    s.recent = s.recent.slice(0, 5);
    saveLucky(s);
    try { window.dispatchEvent(new Event("gg-lucky-change")); } catch (e) {}
  }
  function showLucky(hit) {
    if (!hit) return;
    recordLucky(hit);
    if (hit.kind === "jackpot") notify("jackpot", "JACKPOT! +" + hit.xp.toLocaleString() + " XP", "Rare jackpot! " + hit.xp.toLocaleString() + " bonus Season XP added.");
    else if (hit.kind === "bonus") notify("bonus", "Surprise bonus · +" + hit.xp + " XP", "Bonus Season XP added on top of what you earned.");
    else notify("small", "Lucky drop · +" + hit.xp + " XP", "A small XP win, added on top of what you earned.");
  }

  var css = document.createElement("style");
  css.textContent = [
    "#gg-progress-notices{position:fixed;top:76px;left:50%;transform:translateX(-50%);z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none;width:min(460px,calc(100% - 24px));font-family:Arial,Helvetica,sans-serif}",
    "#gg-progress-notices .ggpn{box-sizing:border-box;width:100%;padding:14px 20px;border:1px solid #6ee7a8;border-radius:16px;background:linear-gradient(135deg,#102c2b,#101827);color:#fff;box-shadow:0 12px 40px #0009;text-align:center;animation:ggpnIn .35s ease-out}",
    "#gg-progress-notices .ggpn strong{display:block;font-size:17px;margin:0 0 4px;color:#a7f3d0}",
    "#gg-progress-notices .ggpn span{display:block;font-size:14px;line-height:1.4;color:#fff}",
    "#gg-progress-notices .ggpn.level{padding:24px;border:2px solid #fcd34d;background:radial-gradient(circle at 50% 0,#6d4b12,#211638 65%,#111827);box-shadow:0 0 0 6px #fcd34d22,0 0 70px #fbbf2488;animation:ggpnLevel .65s ease-out}",
    "#gg-progress-notices .ggpn.level .icon{font-size:34px;margin-bottom:4px}",
    "#gg-progress-notices .ggpn.level strong{font-size:28px;color:#fde68a;margin-bottom:8px}",
    "#gg-progress-notices .ggpn.level span{font-size:16px}",
    "@keyframes ggpnIn{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}",
    "@keyframes ggpnLevel{0%{opacity:0;transform:scale(.8)}65%{opacity:1;transform:scale(1.04)}100%{opacity:1;transform:scale(1)}}",
    "@media(prefers-reduced-motion:reduce){#gg-progress-notices .ggpn{animation:none}}",
    "body.cd #cd-daily{box-sizing:border-box;width:min(1440px,100%);margin:0 auto;padding:4px 32px 16px;display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:14px;color:#f1f5f9;font-family:inherit}",
    "body.cd #cd-daily *{box-sizing:border-box}",
    "body.cd #cd-daily .ddp{background:linear-gradient(145deg,#17132b,#0e1020);border:1px solid #ffffff20;border-radius:16px;padding:14px 16px;min-width:0}",
    "body.cd #cd-daily .ddhead{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}",
    "body.cd #cd-daily h3{margin:0;padding:0;font-size:17px;color:#fff;letter-spacing:0;text-transform:none}",
    "body.cd #cd-daily .ddhead>span{font-size:12px;color:#c4b5fd}",
    "body.cd #cd-daily .ddlist{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}",
    "body.cd #cd-daily .ddtask{padding:10px;background:#ffffff08;border:1px solid #ffffff12;border-radius:10px}",
    "body.cd #cd-daily .ddtask.done{border-color:#6ee7a866;background:#10b98114}",
    "body.cd #cd-daily .ddtask b{display:block;font-size:13px;line-height:1.3;margin-bottom:8px;color:#fff}",
    "body.cd #cd-daily .ddtask small{display:block;color:#b8b5c9;font-size:11px;line-height:1.35;margin-top:6px}",
    "body.cd #cd-daily .ddmeta{display:flex;justify-content:space-between;gap:4px;font-size:12px;color:#d4d4e5;margin-bottom:5px}",
    "body.cd #cd-daily .ddmeta strong{color:#fde68a}",
    "body.cd #cd-daily .ddbar{height:6px;background:#ffffff18;border-radius:99px;overflow:hidden}",
    "body.cd #cd-daily .ddbar i{display:block;height:100%;background:linear-gradient(90deg,#8b5cf6,#38bdf8);border-radius:99px}",
    "body.cd #cd-daily .done .ddbar i{background:#6ee7a8}",
    "body.cd #cd-daily p{margin:9px 0 0;font-size:12px;line-height:1.4;color:#c4c0d5}",
    "body.cd #cd-daily .ddbonus{color:#fde68a;font-weight:700}",
    "body.cd #cd-daily .dddays{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}",
    "body.cd #cd-daily .ddday{text-align:center;padding:9px 1px;border-radius:9px;background:#ffffff08;border:1px solid #ffffff12;font-size:11px;color:#c4c0d5}",
    "body.cd #cd-daily .ddday b{display:block;font-size:14px;margin:5px 0 3px;color:#fff}",
    "body.cd #cd-daily .ddday small{display:block;font-size:10px;min-height:12px}",
    "body.cd #cd-daily .ddday.past{background:#10b98118;border-color:#6ee7a844}",
    "body.cd #cd-daily .ddday.today{background:#713f12;border-color:#fcd34d;color:#fff;box-shadow:0 0 12px #fbbf2422}",
    "body.cd #cd-daily .ddday.next{border-color:#a78bfa}",
    "#gg-progress-notices .ggpn.small{border-color:#6ee7a8;background:linear-gradient(135deg,#0f2f24,#101827)}",
    "#gg-progress-notices .ggpn.small strong{color:#a7f3d0}",
    "#gg-progress-notices .ggpn.bonus{padding:18px 22px;border:2px solid #fbbf24;background:radial-gradient(circle at 50% 0,#5b3a0c,#2a1a3d 70%,#111827);box-shadow:0 0 0 5px #fbbf2422,0 0 50px #f59e0b77;animation:ggpnLevel .55s ease-out}",
    "#gg-progress-notices .ggpn.bonus strong{font-size:22px;color:#fde68a}",
    "#gg-progress-notices .ggpn.jackpot{padding:26px 22px;border:3px solid #fde047;background:radial-gradient(circle at 50% 0,#7c2d12,#4a1d5c 55%,#111827);box-shadow:0 0 0 8px #fde04733,0 0 90px #facc15aa;animation:ggpnJackpot .8s ease-out}",
    "#gg-progress-notices .ggpn.jackpot strong{font-size:34px;letter-spacing:1px;color:#fef08a;text-shadow:0 0 18px #facc15}",
    "#gg-progress-notices .ggpn.jackpot span{font-size:16px}",
    "#gg-progress-notices .ggpn .coins{font-size:30px;margin-bottom:4px}",
    "#gg-progress-notices .ggpn.jackpot .coins{font-size:40px}",
    "@keyframes ggpnJackpot{0%{opacity:0;transform:scale(.5) rotate(-3deg)}55%{opacity:1;transform:scale(1.1) rotate(1deg)}100%{opacity:1;transform:scale(1)}}",
    "body.cd #cd-daily .lucky{grid-column:1/-1;background:linear-gradient(135deg,#1d1233,#101827 60%,#1a1408)}",
    "body.cd #cd-daily .lkcards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}",
    "body.cd #cd-daily .lkcard{padding:10px 12px;border-radius:12px;background:#ffffff08;border:1px solid #ffffff14}",
    "body.cd #cd-daily .lkcard small{display:block;font-size:11px;color:#c4b5fd;margin-top:2px}",
    "body.cd #cd-daily .lkcard b{display:block;font-size:14px;color:#fff;margin-bottom:4px}",
    "body.cd #cd-daily .lkcard strong{display:block;font-size:20px;color:#fde68a}",
    "body.cd #cd-daily .lkcard.bonus{border-color:#fbbf2466}",
    "body.cd #cd-daily .lkcard.jackpot{border-color:#fde047;background:linear-gradient(135deg,#713f1244,#ffffff08);box-shadow:0 0 18px #facc1522}",
    "body.cd #cd-daily .lkcard.jackpot strong{color:#fef08a}",
    "body.cd #cd-daily .lkrecent{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}",
    "body.cd #cd-daily .lkrecent span.lklabel{font-size:12px;color:#c4c0d5}",
    "body.cd #cd-daily .lkchip{font-size:12px;padding:3px 9px;border-radius:99px;background:#ffffff0d;border:1px solid #ffffff1c;color:#e5e7eb}",
    "body.cd #cd-daily .lkchip.bonus{border-color:#fbbf2488;color:#fde68a}",
    "body.cd #cd-daily .lkchip.jackpot{border-color:#fde047;color:#fef08a;font-weight:700}",
    "@media(max-width:1000px){body.cd #cd-daily{grid-template-columns:1fr;padding-left:12px;padding-right:12px}}",
    "@media(max-width:700px){body.cd #cd-daily .lkcards{grid-template-columns:1fr}}",
    "@media(max-width:600px){body.cd #cd-daily .ddlist{grid-template-columns:1fr}}"
  ].join("\n");
  (document.head || document.documentElement).appendChild(css);

  function notify(kind, title, text) {
    try {
      if (window.top !== window && window.top.GGProgress) { window.top.GGProgress.notify(kind, title, text); return; }
    } catch (e) {}
    if (!document.body) { document.addEventListener("DOMContentLoaded", function () { notify(kind, title, text); }, { once: true }); return; }
    var box = document.getElementById("gg-progress-notices");
    if (!box) {
      box = document.createElement("div"); box.id = "gg-progress-notices";
      box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite");
      document.body.appendChild(box);
    }
    var el = document.createElement("div");     var big = kind === "level" || kind === "bonus" || kind === "jackpot";
    el.className = "ggpn " + (big || kind === "small" ? kind : "");
    el.innerHTML = (kind === "level" ? '<div class="icon" aria-hidden="true">⭐</div>' : kind === "jackpot" ? '<div class="coins" aria-hidden="true">🎰💰</div>' : kind === "bonus" ? '<div class="coins" aria-hidden="true">✨</div>' : "") + "<strong>" + esc(title) + "</strong><span>" + esc(text) + "</span>";
    if (big) box.insertBefore(el, box.firstChild); else box.appendChild(el);
    while (box.children.length > 3) box.lastChild.remove();
    setTimeout(function () { el.remove(); }, kind === "jackpot" ? 6500 : kind === "level" || kind === "bonus" ? 4500 : 3500);
  }
  function celebrate(previous, next, completed) {
    if (next) {
      var oldXp = previous && previous.season === next.season ? Math.max(0, Number(previous.xp) || 0) : 0;
      var oldTier = Math.min(180, Math.floor(oldXp / 250));
      var newTier = Math.min(180, Math.floor(Math.max(0, Number(next.xp) || 0) / 250));
      if (newTier > oldTier) notify("level", "Tier " + newTier + " reached!", "Season Pass reward: " + rewardName(newTier));
    }
    (completed || []).forEach(function (c) { notify("challenge", "Challenge complete · +" + c.xp + " XP", c.title); });
  }
  function luckyPanel(signedIn) {
    var cards = [
      { kind: "small", icon: "🍀", name: "Lucky drop", odds: "Often · about 55 in 100", amount: "+10 to +25 XP" },
      { kind: "bonus", icon: "✨", name: "Surprise bonus", odds: "Sometimes · about 10 in 100", amount: "+100 XP" },
      { kind: "jackpot", icon: "🎰", name: "Jackpot", odds: "Rare · about 2 in 100", amount: "+1,000 XP" }
    ];
    var html = '<section class="ddp lucky" aria-label="Lucky XP rewards"><div class="ddhead"><h3>🎰 Lucky XP rewards</h3><span>Free bonus Season XP · nothing to bet</span></div><div class="lkcards">' +
      cards.map(function (c) {
        return '<div class="lkcard ' + c.kind + '"><b>' + c.icon + " " + c.name + '</b><strong>' + c.amount + '</strong><small>' + c.odds + ' times you earn XP from a game</small></div>';
      }).join("") + '</div>';
    if (!signedIn) return html + '<p>Sign in and play games to get lucky XP rewards. They are added automatically on top of the XP you earn.</p></section>';
    var s = luckyState(), day = dayNow(), today = s.today && s.today.day === day ? s.today : { count: 0, xp: 0 };
    html += '<div class="lkrecent"><span class="lklabel">Today: <b style="color:#fde68a">' + (today.count || 0) + '</b> lucky reward' + (today.count === 1 ? "" : "s") + ' · <b style="color:#fde68a">+' + (today.xp || 0).toLocaleString() + ' XP</b></span>';
    if (s.recent.length) {
      html += '<span class="lklabel">Recent:</span>' + s.recent.map(function (w) { return '<span class="lkchip ' + esc(w.kind) + '">' + esc(w.label) + " +" + Number(w.xp).toLocaleString() + " XP</span>"; }).join("");
    }
    html += '</div><p>Every time a game gives you XP, you get one free roll: often a small win, sometimes a surprise bonus, and rarely the jackpot. At most one roll every 12 seconds. Rewards are added automatically, and you never spend XP to roll.</p></section>';
    return html;
  }
  function render(el, p, signedIn) {
    if (!el) return;
    var html;
    if (!signedIn || !p) {
      html = '<section class="ddp"><div class="ddhead"><h3>Daily challenges</h3></div><p>' + (signedIn ? "Loading your daily challenges…" : "Sign in to complete daily challenges and earn bonus XP.") + '</p></section>' +
        '<section class="ddp"><div class="ddhead"><h3>Login streak</h3></div><p>' + (signedIn ? "Loading your login streak…" : "Sign in each day to earn 100 to 250 XP.") + '</p></section>';
    } else {
      var today = dayNow(), d = p.daily && p.daily.day === today ? p.daily : null;
      var done = challenges.filter(function (c) { return d && d.claimed && d.claimed[c.id]; }).length;
      var logged = p.day === today;
      var streak = logged ? Math.max(1, Number(p.n) || 1) : 0;
      var shown = Math.min(7, streak);
      html = '<section class="ddp" aria-label="Daily challenges"><div class="ddhead"><h3>Daily challenges</h3><span>' + done + ' of 3 complete · Resets at midnight ET</span></div><div class="ddlist">' +
        challenges.map(function (c) {
          var v = Math.min(c.target, value(d, c.id)), ok = !!(d && d.claimed && d.claimed[c.id]);
          return '<div class="ddtask' + (ok ? " done" : "") + '"><b>' + esc(c.title) + '</b><div class="ddmeta"><span>' + (ok ? "✓ Complete" : v + " / " + c.target) + '</span><strong>+' + c.xp + ' XP</strong></div>' +
            '<div class="ddbar" role="progressbar" aria-label="' + esc(c.title) + '" aria-valuemin="0" aria-valuemax="' + c.target + '" aria-valuenow="' + v + '"><i style="width:' + (v / c.target * 100) + '%"></i></div><small>' + esc(c.detail) + '</small></div>';
        }).join("") + '</div><p class="ddbonus">' + (d && d.claimed && d.claimed.bonus ? "✓ All challenges finished. You earned the extra 100 XP bonus." : "Finish all 3 for an extra 100 XP. Rewards are added automatically.") + '</p></section>';
      html += '<section class="ddp" aria-label="Login streak"><div class="ddhead"><h3>🔥 ' + streak + '-day login streak</h3><span>Best: ' + (Number(p.best) || streak) + ' days</span></div><div class="dddays">';
      for (var i = 1; i <= 7; i++) {
        var cls = i < shown ? "past" : i === shown ? "today" : i === shown + 1 ? "next" : "";
        var label = i < shown ? "✓" : i === shown ? "Today" : i === shown + 1 ? (logged ? "Tomorrow" : "Next") : "";
        html += '<div class="ddday ' + cls + '">' + (i === 7 ? "Day 7+" : "Day " + i) + '<b>' + loginReward(i) + '</b><small>' + label + '</small></div>';
      }
      html += '</div><p>' + (logged ? "Today's login: <b style='color:#fde68a'>" + loginReward(streak) + " XP</b>. Tomorrow: <b style='color:#fde68a'>" + loginReward(streak + 1) + " XP</b>. " : "") +
        'Each day in a row adds 25 XP, up to 250 XP. Miss a day and your streak starts again at 100 XP.</p></section>';
    }
    html += luckyPanel(signedIn);
    if (el.__progressHtml !== html) { el.innerHTML = html; el.__progressHtml = html; }
  }
  window.GGProgress = { rollLucky: rollLucky, showLucky: showLucky, luckyFromRoll: luckyFromRoll, luckyState: luckyState, challenges: challenges, loginReward: loginReward, update: update, notify: notify, celebrate: celebrate, render: render, rewards: rewards };
  var pending = window.GGProgressPending || [];
  window.GGProgressPending = [];
  pending.forEach(function (p) { celebrate(p[0], p[1], p[2]); });
  window.dispatchEvent(new Event("gg-progress-ready"));
})();
