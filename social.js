/* Grok Games social helpers: profiles, avatars, friends, blocks, status.
   Needs auth.js loaded first. Everything here runs on the online site only. */
(function (global) {
  "use strict";
  var COLORS = [
    "#111111", "#e11d48", "#f97316", "#eab308", "#16a34a", "#0d9488",
    "#0284c7", "#2563eb", "#7c3aed", "#c026d3", "#db2777", "#78716c"
  ];
  // Season pass track: 20 tiers, 250 XP each. Cosmetic only.
  var TIER_XP = 250;
  var REWARDS = [
    { tier: 1, type: "title", v: "Rookie" }, { tier: 2, type: "color", v: "#22d3ee", label: "Cyan avatar" },
    { tier: 3, type: "frame", v: "silver", label: "Silver frame" }, { tier: 4, type: "title", v: "Regular" },
    { tier: 5, type: "color", v: "#84cc16", label: "Lime avatar" }, { tier: 6, type: "frame", v: "neon", label: "Neon frame" },
    { tier: 7, type: "title", v: "Grinder" }, { tier: 8, type: "color", v: "#fb7185", label: "Coral avatar" },
    { tier: 9, type: "title", v: "Sharpshooter" }, { tier: 10, type: "frame", v: "gold", label: "Gold frame" },
    { tier: 11, type: "color", v: "#f59e0b", label: "Amber avatar" }, { tier: 12, type: "title", v: "Duel King" },
    { tier: 13, type: "color", v: "#34d399", label: "Mint avatar" }, { tier: 14, type: "frame", v: "fire", label: "Fire frame" },
    { tier: 15, type: "title", v: "Ace" }, { tier: 16, type: "color", v: "#4f46e5", label: "Indigo avatar" },
    { tier: 17, type: "title", v: "Hustler" }, { tier: 18, type: "frame", v: "rainbow", label: "Rainbow frame" },
    { tier: 19, type: "color", v: "#1e293b", label: "Midnight avatar" }, { tier: 20, type: "title", v: "Legend", frame: "legend", label: "Legend title + frame" }
  ];
  var db = null, me = null, myName = "";
  var profCache = {}, profWaiters = {};
  var blocked = {}, blockSubs = [], blockUnsub = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function hashColor(key) {
    var h = 0, s = String(key || "");
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return COLORS[Math.abs(h) % COLORS.length];
  }
  function colorOf(uid) {
    var p = profCache[uid];
    return (p && p.color) || hashColor(uid);
  }
  function pairId(a, b) { return a < b ? a + "_" + b : b + "_" + a; }

  // Status from the hub's online list: "game" | "online" | "away" | "offline".
  var STATUS_LABEL = { game: "In a game", online: "Online", away: "Away", offline: "Offline" };
  var STATUS_COLOR = { game: "#7c3aed", online: "#16a34a", away: "#eab308", offline: "#c7c7c7" };
  function statusFor(onlineRow) {
    if (!onlineRow) return { st: "offline", text: "Offline" };
    var st = onlineRow.st || "online";
    var pages = (onlineRow.pages || []).filter(function (p) { return p !== "Hub" && p !== "Messages" && p !== "Friends"; });
    var text = STATUS_LABEL[st];
    if (st === "game" && pages.length) text = "In " + pages.join(", ");
    return { st: st, text: text };
  }

  // Avatar bubble. size in px. dot = status key to show a dot.
  function avatarHtml(uid, name, size, dot) {
    size = size || 40;
    var p = profCache[uid] || {};
    var initial = esc(String(name || p.name || "?").charAt(0).toUpperCase() || "?");
    var frame = p.frame ? ' data-frame="' + esc(p.frame) + '"' : "";
    var html = '<span class="gg-av"' + frame + ' style="width:' + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.4) +
      "px;background:" + esc(colorOf(uid)) + '">' + initial;
    if (dot) html += '<i class="gg-st" style="background:' + (STATUS_COLOR[dot] || STATUS_COLOR.offline) + '"></i>';
    return html + "</span>";
  }
  function ensureStyle() {
    if (document.getElementById("gg-social-style")) return;
    var css = document.createElement("style");
    css.id = "gg-social-style";
    css.textContent =
      ".gg-av{position:relative;flex:none;border-radius:50%;color:#fff;display:inline-grid;place-items:center;font-weight:650;line-height:1;}" +
      ".gg-av .gg-st{position:absolute;right:-1px;bottom:-1px;width:30%;height:30%;min-width:9px;min-height:9px;border-radius:50%;border:2px solid #12051f;box-sizing:border-box;}" +
      ".gg-av[data-frame=gold]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #d4a017;}" +
      ".gg-av[data-frame=silver]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #9ca3af;}" +
      ".gg-av[data-frame=neon]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #22d3ee;}" +
      ".gg-av[data-frame=fire]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #f97316,0 0 10px 3px rgba(249,115,22,.55);}" +
      ".gg-av[data-frame=rainbow]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #e11d48,0 0 0 6px #f59e0b,0 0 0 8px #2563eb;}" +
      ".gg-av[data-frame=legend]{box-shadow:0 0 0 2px #111,0 0 0 4px #d4a017,0 0 14px 4px rgba(212,160,23,.6);}" +
      ".gg-av[data-frame=neon]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #22d3ee,0 0 10px 3px rgba(34,211,238,.6);}";
    document.head.appendChild(css);
  }

  function loadProfiles(uids) {
    if (!db) return Promise.resolve();
    var want = (uids || []).filter(function (u) { return u && !(u in profCache); });
    if (!want.length) return Promise.resolve();
    return Promise.all(want.map(function (u) {
      if (profWaiters[u]) return profWaiters[u];
      profWaiters[u] = db.collection("profiles").doc(u).get().then(function (s) {
        profCache[u] = s.exists ? s.data() : null;
      }).catch(function () { profCache[u] = null; });
      return profWaiters[u];
    }));
  }
  function getProfile(uid) {
    return loadProfiles([uid]).then(function () { return profCache[uid]; });
  }

  function saveProfile(patch) {
    var cur = profCache[me] || {};
    var data = {
      name: myName,
      color: patch.color || cur.color || hashColor(me),
      bio: patch.bio != null ? String(patch.bio).slice(0, 80) : (cur.bio || ""),
      updatedAt: Date.now()
    };
    data.title = String(patch.title != null ? patch.title : (cur.title || "")).slice(0, 24);
    data.frame = String(patch.frame != null ? patch.frame : (cur.frame || "")).slice(0, 16);
    return db.collection("profiles").doc(me).set(data).then(function () {
      profCache[me] = data;
      return data;
    });
  }

  // ---- Blocks ----
  function watchBlocks() {
    if (blockUnsub || !db || !me) return;
    blockUnsub = db.collection("blocks").doc(me).collection("list").onSnapshot(function (snap) {
      blocked = {};
      snap.forEach(function (d) { blocked[d.id] = (d.data() || {}).name || "Player"; });
      blockSubs.forEach(function (cb) { try { cb(blocked); } catch (e) {} });
    }, function () {});
  }
  function onBlocks(cb) {
    blockSubs.push(cb);
    watchBlocks();
    try { cb(blocked); } catch (e) {}
    return function () { blockSubs = blockSubs.filter(function (f) { return f !== cb; }); };
  }
  function block(uid, name) {
    var b = db.batch();
    b.set(db.collection("blocks").doc(me).collection("list").doc(uid), { name: String(name || "Player").slice(0, 24), at: Date.now() });
    return b.commit().then(function () {
      blocked[uid] = name || "Player";
      // Also drop any friendship and pending requests both ways.
      var fid = pairId(me, uid);
      return Promise.all([
        db.collection("friendships").doc(fid).delete().catch(function () {}),
        db.collection("friendReqs").doc(me + "_" + uid).delete().catch(function () {}),
        db.collection("friendReqs").doc(uid + "_" + me).delete().catch(function () {})
      ]);
    });
  }
  function unblock(uid) {
    return db.collection("blocks").doc(me).collection("list").doc(uid).delete().then(function () { delete blocked[uid]; });
  }

  // ---- Friends ----
  function sendRequest(uid, name) {
    var id = me + "_" + uid;
    return db.collection("friendReqs").doc(uid + "_" + me).get().then(function (s) {
      if (s.exists) return accept(uid, name);   // they already asked me: just accept
      return db.collection("friendReqs").doc(id).get().then(function (mine) {
        if (mine.exists) return "sent";
        return db.collection("friendReqs").doc(id).set({
          from: me, to: uid, fromName: myName, toName: String(name || "Player").slice(0, 24), at: Date.now()
        }).then(function () { return "sent"; });
      });
    });
  }
  function accept(uid, name) {
    var fid = pairId(me, uid);
    var names = {}; names[me] = myName; names[uid] = String(name || "Player").slice(0, 24);
    var b = db.batch();
    b.set(db.collection("friendships").doc(fid), { members: fid.split("_"), names: names, since: Date.now() });
    b.delete(db.collection("friendReqs").doc(uid + "_" + me));
    return b.commit().then(function () {
      db.collection("friendReqs").doc(me + "_" + uid).delete().catch(function () {});
      return "friends";
    });
  }
  function decline(uid) { return db.collection("friendReqs").doc(uid + "_" + me).delete(); }
  function cancel(uid) { return db.collection("friendReqs").doc(me + "_" + uid).delete(); }
  function unfriend(uid) { return db.collection("friendships").doc(pairId(me, uid)).delete(); }

  // cb({friends:[{uid,name,since}], incoming:[{uid,name,at}], outgoing:[...]})
  function watchFriends(cb) {
    var state = { friends: [], incoming: [], outgoing: [] };
    var emit = function () { cb(state); };
    var u1 = db.collection("friendships").where("members", "array-contains", me).onSnapshot(function (snap) {
      state.friends = snap.docs.map(function (d) {
        var f = d.data(), o = f.members[0] === me ? f.members[1] : f.members[0];
        return { uid: o, name: (f.names && f.names[o]) || "Player", since: f.since || 0 };
      }).sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
      loadProfiles(state.friends.map(function (f) { return f.uid; })).then(emit);
      emit();
    }, function () { emit(); });
    var u2 = db.collection("friendReqs").where("to", "==", me).onSnapshot(function (snap) {
      state.incoming = snap.docs.map(function (d) { var r = d.data(); return { uid: r.from, name: r.fromName || "Player", at: r.at || 0 }; });
      emit();
    }, function () { emit(); });
    var u3 = db.collection("friendReqs").where("from", "==", me).onSnapshot(function (snap) {
      state.outgoing = snap.docs.map(function (d) { var r = d.data(); return { uid: r.to, name: r.toName || "Player", at: r.at || 0 }; });
      emit();
    }, function () { emit(); });
    return function () { [u1, u2, u3].forEach(function (u) { try { u(); } catch (e) {} }); };
  }

  // Players by name prefix (from usernames). cb rows [{uid,name}]
  function searchPlayers(term, max) {
    var t = String(term || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    var ref = db.collection("usernames");
    var FP = firebase.firestore.FieldPath.documentId();
    var q = t ? ref.orderBy(FP).startAt(t).endAt(t + "\uf8ff").limit(max || 30) : ref.orderBy(FP).limit(max || 50);
    return q.get().then(function (snap) {
      return snap.docs.map(function (d) { return { name: d.id, uid: (d.data() || {}).uid }; })
        .filter(function (p) { return p.uid && p.uid !== me; });
    });
  }

  var readyP = null;
  function init() {
    if (readyP) return readyP;
    readyP = GrokAuth.whenReady().then(function () {
      if (!GrokAuth.usesOnlineAccounts || !GrokAuth.usesOnlineAccounts() || !GrokAuth.currentUid()) return false;
      db = GrokAuth.firestore() || firebase.firestore();
      me = GrokAuth.currentUid();
      myName = GrokAuth.currentUser() || "Player";
      ensureStyle();
      return db.collection("users").doc(me).get().then(function (s) {
        var d = s.exists ? s.data() : null;
        if (d && d.username) myName = d.username;
      }).catch(function () {}).then(function () {
        return loadProfiles([me]);
      }).then(function () {
        // Make sure everyone has a profile card (name + default color).
        var p = profCache[me];
        if (!p || p.name !== myName) return saveProfile({}).catch(function () {});
      }).then(function () { watchBlocks(); return true; });
    });
    return readyP;
  }

  global.GGSocial = {
    COLORS: COLORS,
    REWARDS: REWARDS,
    TIER_XP: TIER_XP,
    unlocked: function (top) { return REWARDS.filter(function (r) { return r.tier * TIER_XP <= (top || 0); }); },
    report: function (uid, name, reason, details, context) {
      var day = GrokAuth.etDay();
      return db.collection("reports").doc(me + "_" + uid + "_" + day).set({
        from: me, fromName: myName, target: uid, targetName: String(name || "Player").slice(0, 24),
        reason: reason, details: String(details || "").slice(0, 300), context: String(context || "").slice(0, 80),
        at: Date.now(), day: day, status: "open"
      });
    },
    init: init,
    me: function () { return me; },
    myName: function () { return myName; },
    db: function () { return db; },
    esc: esc,
    pairId: pairId,
    avatarHtml: avatarHtml,
    colorOf: colorOf,
    statusFor: statusFor,
    STATUS_COLOR: STATUS_COLOR,
    loadProfiles: loadProfiles,
    getProfile: getProfile,
    cachedProfile: function (uid) { return profCache[uid]; },
    knows: function (uid) { return uid in profCache; },
    saveProfile: saveProfile,
    onBlocks: onBlocks,
    isBlocked: function (uid) { return !!blocked[uid]; },
    block: block,
    unblock: unblock,
    sendRequest: sendRequest,
    accept: accept,
    decline: decline,
    cancel: cancel,
    unfriend: unfriend,
    watchFriends: watchFriends,
    searchPlayers: searchPlayers
  };
})(window);
