/* Display-only leaderboard for Slither.io, Hole.io and Deeeep.io. */
(function () {
  "use strict";
  var css = ''
    + 'html body #lb.gg-smooth-lb{width:224px;max-width:calc(100vw - 20px);font-variant-numeric:tabular-nums lining-nums;font-feature-settings:"tnum" 1;}'
    + 'html body #lb.gg-smooth-lb #lbl{display:flex;flex-direction:column;gap:1px;text-align:left;}'
    + 'html body #lb.gg-smooth-lb #lbl>.row{display:grid;grid-template-columns:2.9em minmax(0,1fr) 3.8em;align-items:center;column-gap:5px;flex-wrap:nowrap;justify-content:stretch;margin:0;padding:0;border:0;line-height:18px;height:18px;white-space:nowrap;font-variant-numeric:tabular-nums lining-nums;font-feature-settings:"tnum" 1;letter-spacing:0;animation:none;transition:none;}'
    + 'html body #lb.gg-smooth-lb #lbl>.row.sep{height:25px;margin-top:3px;padding-top:3px;border-top:1px solid rgba(var(--ggt-accent-rgb,79,195,247),.65);}'
    + 'html body #lb.gg-smooth-lb #lbl>.row>*{min-width:0;margin:0;padding:0;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
    + 'html body #lb.gg-smooth-lb #lbl>.row>.r{width:auto;text-align:left;font-weight:600;}'
    + 'html body #lb.gg-smooth-lb #lbl>.row>b{text-align:left;font-weight:600;}'
    + 'html body #lb.gg-smooth-lb #lbl>.row.me>b{font-weight:800;}'
    + 'html body #lb.gg-smooth-lb #lbl>.row>.gg-lb-score{text-align:right;font-size:inherit;font-weight:600;}'
    + 'html body #lb.gg-smooth-lb #lbl>.row>.r,html body #lb.gg-smooth-lb #lbl>.row>.gg-lb-score{font-variant-numeric:tabular-nums lining-nums;font-feature-settings:"tnum" 1;}';
  if (/\/games\/holeio\//.test(location.pathname)) css += 'html body #lb.gg-smooth-lb{width:240px;}';
  var style = document.createElement("style");
  style.id = "gg-smooth-leaderboard-css";
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  function text(el, value) {
    value = String(value == null ? "" : value);
    if (el.textContent !== value) el.textContent = value;
  }
  function compareKeys(a, b) { return a < b ? -1 : a > b ? 1 : 0; }

  var extraNames = ["Ace", "Aero", "Amber", "Apollo", "Arrow", "Ash", "Atlas", "Aurora", "Axel", "Azure", "Bailey", "Bandit", "Bear", "Blaze", "Blitz", "Blue", "Boomer", "Bravo", "Breeze", "Bruno", "Buzz", "Cactus", "Captain", "Cedar", "Champ", "Chase", "Chili", "Cinder", "Clover", "Cobalt", "Cocoa", "Comet", "Cookie", "Copper", "Cosmo", "Crimson", "Crystal", "Cyclone", "Dagger", "Dandy", "Dante", "Delta", "Dexter", "Diesel", "Dingo", "Domino", "Drake", "Drift", "Duke", "Echo", "Ember", "Falcon", "Felix", "Fern", "Fizz", "Flash", "Flint", "Frost", "Fury", "Galaxy", "Gem", "Ghost", "Ginger", "Glitch", "Goldie", "Griffin", "Gust", "Halo", "Hank", "Harley", "Havoc", "Hazel", "Hex", "Honey", "Hugo", "Indigo", "Iris", "Ivy", "Jackal", "Jade", "Jazz", "Jet", "Jinx", "Joker", "Jules", "Juno", "Kai", "Karma", "Kestrel", "King", "Kiwi", "Knox", "Koda", "Lava", "Legend", "Leo", "Lightning", "Lime", "Loki", "Lucky", "Luna", "Lynx", "Mako", "Maple", "Max", "Mercury", "Meteor", "Milo", "Mint", "Mirage", "Mocha", "Moose", "Moss", "Ninja", "Nitro", "Nova", "Onyx", "Orbit", "Oscar", "Otter", "Opal", "Panda", "Panther", "Peach", "Pepper", "Phoenix", "Pico", "Pine", "Pluto", "Poppy", "Prism", "Puma", "Quark", "Quinn", "Radar", "Ranger", "Raven", "Rex", "Ripple", "Rocket", "Rocky", "Rogue", "Rook", "Ruby", "Rumble", "Rusty", "Sage", "Salsa", "Scout", "Shadow", "Shark", "Silver", "Skye", "Slate", "Solar", "Sonic", "Sparrow", "Spike", "Splash", "Star", "Steel", "Storm", "Striker", "Sunny", "Swift", "Tango", "Tank", "Taz", "Thor", "Thunder", "Tiger", "Titan", "Toast", "Torch", "Tornado", "Turbo", "Vega", "Venom", "Violet", "Volt", "Vortex", "Waffle", "Willow", "Wolf", "Xena", "Yeti", "Yuki", "Zane", "Zen", "Zephyr", "Zero", "Zeus", "Ziggy", "Zorro"];
  function distinctName(base, taken) {
    if (!taken(base.toLowerCase())) return base;
    for (var i = 0; i < extraNames.length; i++) {
      if (!taken(extraNames[i].toLowerCase())) return extraNames[i];
    }
    var n = 2;
    while (taken((base + " " + n).toLowerCase())) n++;
    return base + " " + n;
  }
  function nameBots(list, me) {
    var used = new Set();
    list.forEach(function (e) {
      if (e && !e.bot) used.add(String(e.name == null ? "" : e.name).toLowerCase());
    });
    // Keep every original name that is unique or the first occurrence.
    var reserved = new Set(list.filter(function (e) { return e && e.bot; }).map(function (e) { return String(e.name).toLowerCase(); }));
    list.forEach(function (e) {
      if (!e || !e.bot) return;
      var base = String(e.name == null ? "Bot" : e.name);
      var name = base;
      if (used.has(base.toLowerCase())) {
        name = distinctName(base, function (n) { return used.has(n) || reserved.has(n); });
      }
      e.name = name;
      used.add(name.toLowerCase());
    });
  }

  function create(opts) {
    var root = document.getElementById("lbl");
    var panel = document.getElementById("lb");
    if (panel) panel.classList.add("gg-smooth-lb");
    var session = null, states = new Map(), order = [], rows = new Map();
    var labels = new Map(), usedLabels = new Set();
    var heldRank = 0, worseAt = null, raf = 0, lastFrame = 0, objectIds = new WeakMap(), nextObject = 1;
    var initial = true;

    function keyOf(e, me) {
      if (e === me) return "@me";
      var type = e.bot ? "b:" : "p:";
      if (e.id !== undefined && e.id !== null && e.id !== "") return type + String(e.id);
      if (!objectIds.has(e)) objectIds.set(e, nextObject++);
      return type + "obj" + objectIds.get(e);
    }
    function clear() {
      states.clear(); order = []; rows.clear(); labels.clear(); usedLabels.clear();
      heldRank = 0; worseAt = null; initial = true;
      if (root) root.textContent = "";
      if (raf) cancelAnimationFrame(raf);
      raf = 0; lastFrame = 0;
    }
    function format(n) { return opts.round ? Math.round(n) : Math.floor(n); }
    function formatScore(e, n) { return opts.format ? opts.format(n) : format(n); }

    function assignLabels(all, me) {
      var list = all.slice().filter(Boolean);
      // Humans keep their own names. Bots receive stable, distinct labels.
      var humanNames = new Set();
      list.forEach(function (e) { if (!e.bot) humanNames.add(String(e.name == null ? "" : e.name).toLowerCase()); });

      var originalNames = new Set(list.map(function (e) { return String(e.name == null ? "" : e.name).toLowerCase(); }));
      list.sort(function (a, b) {
        if (!!a.bot !== !!b.bot) return a.bot ? 1 : -1;
        return keyOf(a, me).localeCompare(keyOf(b, me), undefined, { numeric: true });
      });
      list.forEach(function (e) {
        if (!e.bot) return;
        var k = keyOf(e, me), base = String(e.name == null ? "" : e.name);
        var old = labels.get(k);
        if (old && old.base === base && !humanNames.has(old.label.toLowerCase())) return;
        if (old) usedLabels.delete(old.label.toLowerCase());
        var label = base;
        if (usedLabels.has(base.toLowerCase()) || humanNames.has(base.toLowerCase())) {
          label = distinctName(base, function (n) {
            return usedLabels.has(n) || humanNames.has(n) || originalNames.has(n);
          });
        }
        labels.set(k, { base: base, label: label });
        usedLabels.add(label.toLowerCase());
      });
    }

    function updateScore(st, e, now) {
      var raw = Number(opts.score(e));
      if (!isFinite(raw)) raw = st ? st.raw : 0;
      var rankRaw = opts.rankScore ? Number(opts.rankScore(e)) : raw;
      if (!isFinite(rankRaw)) rankRaw = raw;
      var life = e.lbLife || 0;
      var dead = !!e.dead;

      if (!st) {
        return { value: raw, rankValue: rankRaw, raw: raw, shown: formatScore(e, raw), downAt: null, decreasing: false, life: life, dead: dead, missing: false };
      }
      var reset = st.life !== life || st.missing || (st.dead && !dead) || (dead && !st.dead && raw !== st.raw);
      st.life = life; st.dead = dead; st.missing = false; st.raw = raw;
      if (reset) {
        st.value = raw; st.rankValue = rankRaw; st.shown = formatScore(e, raw);
        st.downAt = null; st.decreasing = false;
        return st;
      }

      if (rankRaw >= st.rankValue) {
        st.value = raw; st.rankValue = rankRaw;
        st.downAt = null; st.decreasing = false;
      } else if (st.decreasing) {
        st.value = raw; st.rankValue = rankRaw;
      } else {
        // Ignore brief dips from stale snapshots or alternating updates.
        // A sustained loss (for example, boosting) is still shown.
        if (st.downAt === null) st.downAt = now;
        if (now - st.downAt >= 1500) {
          st.value = raw; st.rankValue = rankRaw;
          st.decreasing = true; st.downAt = null;
        }
      }
      return st;
    }

    function rankOf(st) {
      if (opts.rankScore) return st.rankValue;
      return formatScore(st.e, st.value);
    }

    function update(list, me, all) {
      if (!root || !me) return;
      if (session !== me) { clear(); session = me; }
      var now = performance.now();
      assignLabels(all || list, me);

      var current = new Map();
      list.forEach(function (e) {
        if (!e) return;
        var k = keyOf(e, me);
        if (current.has(k)) {
          var prev = current.get(k);
          if (prev.e !== e && Number(opts.score(e)) > Number(opts.score(prev.e))) {
            prev.e = e;
          }
          return;
        }
        var st = updateScore(states.get(k), e, now);
        st.e = e; st.key = k; st.isMe = e === me;
        states.set(k, st); current.set(k, st);
      });
      states.forEach(function (st, k) {
        if (!current.has(k)) {
          states.delete(k);
          if (rows.has(k)) {
            var row = rows.get(k);
            if (row.el.parentNode) row.el.parentNode.removeChild(row.el);
            rows.delete(k);
          }
        }
      });

      function natural(a, b) {
        var d = rankOf(b) - rankOf(a);
        return d || compareKeys(a.key, b.key);
      }

      var next;
      if (initial) {
        next = Array.from(current.values()).sort(natural);
        if (current.size) initial = false;
      } else {
        next = [];
        order.forEach(function (k) { if (current.has(k)) next.push(current.get(k)); });
        var present = new Set(order);
        Array.from(current.values()).filter(function (st) { return !present.has(st.key); }).sort(natural).forEach(function (st) {
          var at = 0;
          while (at < next.length && rankOf(next[at]) >= rankOf(st)) at++;
          next.splice(at, 0, st);
        });

        // Keep close competitors in place unless the overtake is clear or sustained.
        for (var i = 1; i < next.length; i++) {
          var item = next[i], j = i;
          while (j > 0) {
            var upper = next[j - 1];
            var diff = rankOf(item) - rankOf(upper);
            if (diff <= 0) break;
            var pair = upper.key + "\u0001" + item.key;
            if (!item.pending) item.pending = new Map();
            if (!item.pending.has(pair)) item.pending.set(pair, now);
            var margin = Math.max(3, Math.abs(rankOf(upper)) * 0.01);
            var waited = now - item.pending.get(pair);
            if (!item.isMe && diff < margin && waited < 1000) break;
            next[j] = upper;
            j--;
          }
          next[j] = item;
        }
        next.forEach(function (st) {
          if (!st.pending) return;
          st.pending.forEach(function (_, pair) {
            var upperKey = pair.slice(0, pair.indexOf("\u0001"));
            var upper = current.get(upperKey);
            if (!upper || rankOf(st) <= rankOf(upper)) st.pending.delete(pair);
          });
        });
      }
      order = next.map(function (st) { return st.key; });

      var display = next.slice();
      var mi = -1;
      for (var m = 0; m < display.length; m++) if (display[m].isMe) { mi = m; break; }
      var rank = mi + 1;
      if (rank > 0) {
        if (!heldRank || rank <= heldRank) {
          heldRank = rank; worseAt = null;
        } else {
          if (worseAt === null) worseAt = now;
          if (now - worseAt >= 1500) { heldRank = rank; worseAt = null; }
        }
        heldRank = Math.min(heldRank, display.length);
        if (heldRank !== rank) {
          var mine = display.splice(mi, 1)[0];
          display.splice(heldRank - 1, 0, mine);
        }
        rank = heldRank;
      } else {
        heldRank = 0; worseAt = null;
      }

      var visible = display.slice(0, 5).map(function (st, i) { return { st: st, rank: i + 1, sep: false }; });
      if (rank > 5 && (opts.showDeadMe || !me.dead)) {
        visible.push({ st: current.get("@me"), rank: rank, sep: true });
      }
      render(visible);
      startAnimation();
      return rank;
    }

    function render(visible) {
      var desired = [];
      visible.forEach(function (v) {
        if (!v.st) return;
        var st = v.st, row = rows.get(st.key);
        if (!row) {
          var el = document.createElement("div");
          var r = document.createElement("span"); r.className = "r";
          var name = document.createElement("b");
          var score = document.createElement(opts.smallScore ? "small" : "span");
          score.className = "gg-lb-score";
          el.appendChild(r); el.appendChild(name); el.appendChild(score);
          row = { el: el, r: r, name: name, score: score, st: st };
          rows.set(st.key, row);
        }
        row.st = st;
        var cls = "row" + (st.isMe ? " me" : "") + (v.sep ? " sep" : "");
        if (row.el.className !== cls) row.el.className = cls;
        text(row.r, opts.dotRanks ? v.rank + "." : "#" + v.rank);
        var label = st.e.bot && labels.get(st.key) ? labels.get(st.key).label : st.e.name;
        text(row.name, label);
        if (row.name.title !== String(label == null ? "" : label)) row.name.title = String(label == null ? "" : label);
        text(row.score, Math.round(st.shown));
        desired.push(row.el);
      });

      var changed = root.children.length !== desired.length;
      if (!changed) for (var i = 0; i < desired.length; i++) if (root.children[i] !== desired[i]) { changed = true; break; }
      if (!changed) return;

      var before = new Map();
      Array.prototype.forEach.call(root.children, function (el) { before.set(el, el.getBoundingClientRect().top); });
      var keep = new Set(desired);
      rows.forEach(function (row, k) {
        if (!keep.has(row.el)) {
          if (row.el.parentNode) row.el.parentNode.removeChild(row.el);
          rows.delete(k);
        }
      });
      Array.prototype.slice.call(root.children).forEach(function (el) { if (!keep.has(el)) root.removeChild(el); });
      desired.forEach(function (el, i) {
        if (root.children[i] !== el) root.insertBefore(el, root.children[i] || null);
      });

      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      desired.forEach(function (el) {
        if (el._ggLbAnim) { el._ggLbAnim.cancel(); el._ggLbAnim = null; }
      });
      if (reduced) return;
      var after = desired.map(function (el) { return el.getBoundingClientRect().top; });
      desired.forEach(function (el, i) {
        if (!before.has(el) || !el.animate) return;
        var dy = before.get(el) - after[i];
        if (Math.abs(dy) < 1) return;
        el._ggLbAnim = el.animate(
          [{ transform: "translateY(" + dy + "px)" }, { transform: "translateY(0)" }],
          { duration: 240, easing: "ease-out" }
        );
      });
    }

    function startAnimation() {
      if (raf) return;
      var moving = false;
      states.forEach(function (st) {
        if (!st.missing && st.shown !== formatScore(st.e, st.value)) moving = true;
      });
      if (!moving) return;
      lastFrame = performance.now();
      raf = requestAnimationFrame(animate);
    }
    function animate(now) {
      raf = 0;
      var dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;
      var moving = false;
      states.forEach(function (st, k) {
        if (st.missing) return;
        var target = formatScore(st.e, st.value);
        var diff = target - st.shown;
        if (diff !== 0) {
          var amount = Math.max(Math.abs(diff) * (1 - Math.exp(-dt / 0.16)), 8 * dt);
          if (Math.abs(diff) <= amount || Math.abs(diff) < 0.05) st.shown = target;
          else st.shown += diff > 0 ? amount : -amount;
          if (st.shown !== target) moving = true;
        }
        var row = rows.get(k);
        if (row) text(row.score, Math.round(st.shown));
      });
      if (moving) raf = requestAnimationFrame(animate);
    }

    return { update: update };
  }
  window.GrokSmoothLeaderboard = { create: create, nameBots: nameBots };
})();
