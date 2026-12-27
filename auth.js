/**
 * Grok Games auth.
 *
 * On the live HTTPS site, each person creates a unique name and a password
 * on the first visit, then signs in with that name and password. After a
 * correct sign-in, a persistent session token (not the password) is stored
 * in localStorage so the launcher and every game stay signed in, including
 * after the browser is closed. The account stays linked to this device.
 * Account passwords are sent only to Firebase Authentication and are never
 * written to Firestore or this file. Activity (last seen, games opened,
 * feed searches, and pasted links) is stored on that account and is visible
 * to the site owner. Online sessions also report live presence (account name
 * and the current game or page) so the owner can see who is online and send
 * that person an alert.
 *
 * The downloaded zip on file:// uses the same online accounts and presence
 * as the live site: the first visit shows sign-in, later visits restore the
 * session and write online/{uid}/{sid} as soon as the hub opens. If Firebase
 * cannot run from file://, the zip opens the live site instead.
 *
 * Backend contract:
 *   hasDeviceLock() -> boolean
 *   linkedUsername() -> string|null
 *   createAccount(username, password, profile) -> Promise<account>
 *     must reject with { code: "DEVICE_LOCKED", message: "This device is already linked to another account." }
 *     if this device is already bound to an account
 *   signIn(username, password) -> Promise<account>
 *     must reject with { code: "DEVICE_LOCKED" } and the same message when the
 *     username is not the one linked to this device
 *     must reject with { code: "BAD_PASSWORD" } on a wrong password
 */
(function (global) {
  "use strict";

  // v2 so pre-v1.11.3 per-user unlocks and hashes no longer count.
  var UNLOCK_KEY = "gg.unlock.v3";
  var SESSION_KEY = "gg.session";
  var DEVICE_KEY = "gg.deviceId";
  var LINKED_KEY = "gg.linkedUser";
  var LOCK_MESSAGE = "This device is already linked to another account.";
  var ACCOUNT_LOCK_MESSAGE = "That account is already in use on another device.";
  var EMAIL_DOMAIN = "users.grok-games-hub.web.app";
  var ADMIN_UID = "Mv5DlgpDkKdNcAo2ET19icf67ho1";
  var FB_VERSION = "11.6.0";
  var ACTIVITY_NOTICE =
    "Activity on this site — including games you open, feed searches, and pasted links — is visible to the site owner. Other signed-in players can see your name and which game or page you are on while you are online, and the owner can send you an alert.";

  function fail(code, message) {
    var err = new Error(message);
    err.code = code;
    return err;
  }

  function normalizeUsername(raw) {
    return String(raw || "").trim();
  }

  function usernameLower(raw) {
    return normalizeUsername(raw).toLowerCase();
  }

  function validateUsername(raw) {
    var u = normalizeUsername(raw);
    if (!/^[A-Za-z][A-Za-z0-9_]{2,19}$/.test(u)) {
      var msg = "Use 3–20 letters, numbers, or underscores, starting with a letter. Spaces aren't allowed.";
      if (/\s/.test(u)) {
        msg = "Names can't have spaces. Use 3–20 letters, numbers, or underscores, starting with a letter.";
      }
      return Promise.reject(fail("VALIDATION", msg));
    }
    return Promise.resolve(u);
  }

  function accountEmail(username) {
    return usernameLower(username) + "@" + EMAIL_DOMAIN;
  }

  function titleCaseName(s) {
    s = String(s || "").trim();
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function displayNameFrom(first, lastI) {
    var f = titleCaseName(first);
    var l = String(lastI || "").trim().toUpperCase();
    return f && l ? (f + " " + l + ".") : "";
  }

  function validateFirstName(raw) {
    var s = String(raw || "").trim();
    if (!/^[A-Za-z][A-Za-z'-]{0,23}$/.test(s)) {
      return Promise.reject(fail("VALIDATION", "Enter a first name (letters only)."));
    }
    return Promise.resolve(titleCaseName(s));
  }

  function validateLastInitial(raw) {
    var s = String(raw || "").trim();
    if (!/^[A-Za-z]$/.test(s)) {
      return Promise.reject(fail("VALIDATION", "Last initial must be one letter."));
    }
    return Promise.resolve(s.toUpperCase());
  }

  function validateBirthday(raw) {
    var s = String(raw || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      return Promise.reject(fail("VALIDATION", "Enter your birthday."));
    }
    var parts = s.split("-");
    var y = +parts[0], m = +parts[1], d = +parts[2];
    var dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
      return Promise.reject(fail("VALIDATION", "Enter a valid birthday."));
    }
    if (y < 1900) return Promise.reject(fail("VALIDATION", "Enter a valid birthday."));
    var now = new Date();
    var today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    if (s >= today) return Promise.reject(fail("VALIDATION", "Birthday must be in the past."));
    return Promise.resolve(s);
  }

  function validateProfile(profile) {
    profile = profile || {};
    return validateFirstName(profile.firstName).then(function (first) {
      return validateLastInitial(profile.lastInitial).then(function (lastI) {
        return validateBirthday(profile.birthday).then(function (bday) {
          return {
            firstName: first,
            lastInitial: lastI,
            birthday: bday,
            displayName: displayNameFrom(first, lastI)
          };
        });
      });
    });
  }

  function profileFromData(data) {
    if (!data || !data.firstName || !data.lastInitial || !data.birthday || !data.displayName) return null;
    return {
      firstName: data.firstName,
      lastInitial: data.lastInitial,
      birthday: data.birthday,
      displayName: data.displayName
    };
  }

  function getDeviceId() {
    try {
      var id = localStorage.getItem(DEVICE_KEY);
      if (id && id.length >= 8) return id;
      id = "";
      if (global.crypto && crypto.randomUUID) id = crypto.randomUUID();
      else {
        id = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
          var r = (Math.random() * 16) | 0;
          return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
        });
      }
      localStorage.setItem(DEVICE_KEY, id);
      return id;
    } catch (e) {
      return "unknown";
    }
  }

  function getLinkedUsername() {
    try {
      return localStorage.getItem(LINKED_KEY) || null;
    } catch (e) {
      return null;
    }
  }

  function setLinkedUsername(username) {
    try {
      if (!username) localStorage.removeItem(LINKED_KEY);
      else localStorage.setItem(LINKED_KEY, usernameLower(username));
    } catch (e) {}
  }

  var LocalBackend = {
    name: "local",

    hasDeviceLock: function () {
      return true;
    },

    linkedUsername: function () {
      return "player";
    },

    createAccount: function () {
      return Promise.reject(fail("UNAVAILABLE", "Create an account on the online site."));
    },

    signIn: function () {
      return Promise.reject(fail("UNAVAILABLE", "Sign in on the online site."));
    }
  };

  var backend = LocalBackend;
  var fbApp = null;
  var fbAuth = null;
  var fbDb = null;
  var fbRtdb = null;
  var fbUser = null;
  var fbReady = false;
  var readyResolve;
  var readyPromise = new Promise(function (resolve) { readyResolve = resolve; });

  function onlineMode() {
    return location.protocol === "https:" || location.protocol === "file:";
  }

  function scriptBase() {
    var scripts = document.getElementsByTagName("script");
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].src || "";
      if (src && /auth\.js(\?.*)?$/.test(src)) {
        try { return new URL(".", src).href; } catch (e) {}
      }
    }
    return "";
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("Could not load " + src)); };
      document.head.appendChild(s);
    });
  }

  function currentPath() {
    try {
      return (location.pathname || "/") + (location.search || "");
    } catch (e) {
      return "/";
    }
  }

  function gameIdFromPath(path) {
    var m = String(path || "").match(/\/games\/([^/]+)/);
    return m ? m[1] : null;
  }

  function mapAuthError(err) {
    var code = (err && err.code) || "";
    var msg = (err && err.message) || "Something went wrong.";
    if (code === "DEVICE_LOCKED" || code === "ACCOUNT_LOCKED" || code === "VALIDATION" || code === "BAD_PASSWORD" || code === "TAKEN" || code === "BLOCKED") {
      return err;
    }
    if (code === "auth/wrong-password" || code === "auth/user-not-found" || code === "auth/invalid-credential" || code === "auth/invalid-login-credentials") {
      return fail("BAD_PASSWORD", "Incorrect name or password.");
    }
    if (code === "auth/email-already-in-use") return fail("TAKEN", "That name is already taken.");
    if (code === "auth/weak-password") return fail("VALIDATION", "Choose a password of at least 6 characters.");
    if (code === "auth/too-many-requests") return fail("RATE", "Too many tries. Wait a moment and try again.");
    if (code === "auth/network-request-failed") return fail("NETWORK", "Could not reach the sign-in service. Check your connection.");
    if (/CONFIGURATION_NOT_FOUND/i.test(msg) || code === "auth/configuration-not-found") {
      return fail("UNAVAILABLE", "Online accounts are not available yet. Try again in a little while.");
    }
    return fail(code || "AUTH", msg);
  }

  function FirebaseBackend() {}
  FirebaseBackend.prototype.name = "firebase";
  FirebaseBackend.prototype.hasDeviceLock = function () { return true; };
  FirebaseBackend.prototype.linkedUsername = function () { return getLinkedUsername(); };

  FirebaseBackend.prototype.createAccount = function (username, password, profile) {
    var self = this;
    var uname;
    var prof;
    var device = getDeviceId();
    var linked = getLinkedUsername();
    return validateUsername(username).then(function (u) {
      uname = u;
      if (usernameLower(uname) === "james") {
        return Promise.reject(fail("TAKEN", "That name is reserved."));
      }
      if (linked && usernameLower(linked) !== usernameLower(uname)) {
        return Promise.reject(fail("DEVICE_LOCKED", LOCK_MESSAGE));
      }
      if (!password || password.length < 6) {
        return Promise.reject(fail("VALIDATION", "Choose a password of at least 6 characters."));
      }
      return validateProfile(profile);
    }).then(function (p) {
      prof = p;
      return fbAuth.createUserWithEmailAndPassword(accountEmail(uname), password);
    }).then(function (cred) {
      fbUser = cred.user;
      var now = Date.now();
      var lower = usernameLower(uname);
      var userRef = fbDb.collection("users").doc(fbUser.uid);
      var nameRef = fbDb.collection("usernames").doc(lower);
      return nameRef.get().then(function (snap) {
        if (snap.exists) {
          return fbUser.delete().then(function () {
            return Promise.reject(fail("TAKEN", "That name is already taken."));
          });
        }
        var batch = fbDb.batch();
        batch.set(nameRef, { uid: fbUser.uid });
        batch.set(userRef, {
          username: uname,
          usernameLower: lower,
          firstName: prof.firstName,
          lastInitial: prof.lastInitial,
          birthday: prof.birthday,
          displayName: prof.displayName,
          createdAt: now,
          lastSeen: now,
          lastPath: currentPath(),
          deviceId: device
        });
        return batch.commit();
      }).then(function () {
        setLinkedUsername(uname);
        profileNeeded = false;
        return {
          username: uname,
          uid: fbUser.uid,
          at: now,
          firstName: prof.firstName,
          lastInitial: prof.lastInitial,
          displayName: prof.displayName
        };
      });
    }).catch(function (err) {
      if (fbUser && err && err.code === "TAKEN") return Promise.reject(err);
      return Promise.reject(mapAuthError(err));
    });
  };

  FirebaseBackend.prototype.completeProfile = function (profile) {
    if (!fbUser || !fbDb) {
      return Promise.reject(fail("AUTH", "Sign in first, then finish your account."));
    }
    var uid = fbUser.uid;
    return validateProfile(profile).then(function (prof) {
      var ref = fbDb.collection("users").doc(uid);
      return fbDb.runTransaction(function (tx) {
        return tx.get(ref).then(function (snap) {
          var data = snap.data() || {};
          if (data.blocked) {
            throw fail("BLOCKED", "This account has been blocked by the site owner.");
          }
          if (profileFromData(data)) {
            return data;
          }
          tx.update(ref, {
            firstName: prof.firstName,
            lastInitial: prof.lastInitial,
            birthday: prof.birthday,
            displayName: prof.displayName,
            lastSeen: Date.now(),
            lastPath: currentPath()
          });
          data.firstName = prof.firstName;
          data.lastInitial = prof.lastInitial;
          data.birthday = prof.birthday;
          data.displayName = prof.displayName;
          return data;
        });
      }).then(function (data) {
        profileNeeded = false;
        return {
          username: data.username || getLinkedUsername() || "player",
          uid: uid,
          at: Date.now(),
          firstName: data.firstName,
          lastInitial: data.lastInitial,
          displayName: data.displayName
        };
      });
    });
  };

  var signInBusy = false;
  FirebaseBackend.prototype.signIn = function (username, password) {
    var uname;
    signInBusy = true;
    var device = getDeviceId();
    var linked = getLinkedUsername();
    return validateUsername(username).then(function (u) {
      uname = u;
      // a correct username + password always signs in here (this device is re-linked below)
      if (!password) return Promise.reject(fail("VALIDATION", "Enter the password."));
      return fbAuth.signInWithEmailAndPassword(accountEmail(uname), password);
    }).then(function (cred) {
      fbUser = cred.user;
      var isAdm = fbUser.uid === ADMIN_UID;
      var ref = fbDb.collection("users").doc(fbUser.uid);
      return fbDb.runTransaction(function (tx) {
        return tx.get(ref).then(function (snap) {
          if (!snap.exists) {
            if (usernameLower(uname) === "james" && !isAdm) {
              throw fail("TAKEN", "That name is reserved.");
            }
            var now = Date.now();
            var data = {
              username: uname,
              usernameLower: usernameLower(uname),
              createdAt: now,
              lastSeen: now,
              lastPath: currentPath(),
              deviceId: isAdm ? "" : device
            };
            tx.set(ref, data);
            return data;
          }
          var data = snap.data() || {};
          if (data.blocked) {
            throw fail("BLOCKED", "This account has been blocked by the site owner.");
          }
          // signing in on a new device takes the account over; the old device sees the
          // new deviceId (startBlockedWatch) and signs itself out
          var patch = { lastSeen: Date.now(), lastPath: currentPath() };
          if (!isAdm && data.deviceId !== device) patch.deviceId = device;
          tx.update(ref, patch);
          data.lastSeen = patch.lastSeen;
          data.lastPath = patch.lastPath;
          if (patch.deviceId) data.deviceId = patch.deviceId;
          return data;
        });
      });
    }).then(function (data) {
      signInBusy = false;
      var finalName = data.username || uname;
      if (!isAdminUser()) setLinkedUsername(finalName);
      startBlockedWatch();
      var prof = profileFromData(data);
      profileNeeded = !prof;
      var out = { username: finalName, uid: fbUser.uid, at: Date.now(), profileComplete: !!prof };
      if (prof) {
        out.firstName = prof.firstName;
        out.lastInitial = prof.lastInitial;
        out.displayName = prof.displayName;
      }
      return out;
    }).catch(function (err) {
      signInBusy = false;
      if (fbAuth && fbAuth.currentUser && (err.code === "ACCOUNT_LOCKED" || err.code === "DEVICE_LOCKED" || err.code === "BLOCKED")) {
        return fbAuth.signOut().then(function () {
          fbUser = null;
          if (err.code === "BLOCKED") accountBlocked = true;
          return Promise.reject(err);
        });
      }
      return Promise.reject(mapAuthError(err));
    });
  };

  var accountBlocked = false;
  var blockedUnsub = null;
  var profileNeeded = false;

  function isAdminUser() {
    return !!(fbUser && fbUser.uid === ADMIN_UID);
  }

  function stopBlockedWatch() {
    if (blockedUnsub) {
      try { blockedUnsub(); } catch (e) {}
      blockedUnsub = null;
    }
  }

  function applyBlocked() {
    accountBlocked = true;
    var cleared = stopPresence();
    stopBlockedWatch();
    clearUnlock();
    var go = function () {
      if (typeof GrokAuth.onBlocked === "function") {
        try { GrokAuth.onBlocked(); } catch (e) {}
      } else if (onlineMode()) {
        var url = launcherUrl() + (launcherUrl().indexOf("?") >= 0 ? "&" : "?") + "blocked=1";
        try { location.replace(url); } catch (e) { location.href = url; }
      }
    };
    Promise.resolve(cleared).then(function () {
      fbUser = null;
      if (fbAuth) {
        return fbAuth.signOut().catch(function () {});
      }
    }).then(go);
  }

  // another device signed in to this account: sign out here with a gentle notice
  function applyTakenOver() {
    if (applyTakenOver._busy) return;
    applyTakenOver._busy = true;
    var cleared = stopPresence();
    stopBlockedWatch();
    clearUnlock();
    Promise.resolve(cleared).then(function () {
      fbUser = null;
      if (fbAuth) return fbAuth.signOut().catch(function () {});
    }).then(function () {
      if (!onlineMode()) return;
      var url = launcherUrl() + (launcherUrl().indexOf("?") >= 0 ? "&" : "?") + "elsewhere=1";
      try { location.replace(url); } catch (e) { location.href = url; }
    });
  }
  function startBlockedWatch() {
    stopBlockedWatch();
    if (!fbUser || !fbDb) return;
    blockedUnsub = fbDb.collection("users").doc(fbUser.uid).onSnapshot(function (snap) {
      var data = snap.exists ? (snap.data() || {}) : {};
      if (data.blocked) { applyBlocked(); return; }
      // (ignored while this device's own sign-in is still writing its deviceId)
      if (!signInBusy && !snap.metadata.hasPendingWrites && data.deviceId && !isAdminUser() && data.deviceId !== getDeviceId()) applyTakenOver();
    }, function () {});
  }

  function getSession() {
    try {
      var raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(session) {
    if (!session) sessionStorage.removeItem(SESSION_KEY);
    else sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function getUnlock() {
    try {
      var raw = localStorage.getItem(UNLOCK_KEY);
      var u = raw ? JSON.parse(raw) : null;
      if (u && u.ok) return u;
    } catch (e) {}
    return null;
  }

  function setUnlock(session) {
    if (!session) localStorage.removeItem(UNLOCK_KEY);
    else localStorage.setItem(UNLOCK_KEY, JSON.stringify(session));
  }

  function persistUnlock(account) {
    var display = account.displayName || displayNameFrom(account.firstName, account.lastInitial) || "";
    var complete = !!(account.firstName && account.lastInitial && display && account.profileComplete !== false);
    if (account.profileComplete === true) complete = true;
    if (account.profileComplete === false) complete = false;
    var session = {
      ok: complete,
      profile: complete,
      username: account.username || "player",
      displayName: display || account.username || "player",
      at: Date.now()
    };
    if (account.firstName) session.firstName = account.firstName;
    if (account.lastInitial) session.lastInitial = account.lastInitial;
    if (account.uid) session.uid = account.uid;
    setUnlock(session);
    setSession(session);
    return account;
  }

  function clearUnlock() {
    setUnlock(null);
    setSession(null);
  }

  // The sign-in gate lives only on the hub (site entry). Game pages reuse the Firebase
  // session (same origin, LOCAL persistence) and never show or force the gate when one exists.
  var sdkDown = false;
  function onHubPage() {
    try {
      var a = new URL(launcherUrl(), location.href).pathname.replace(/index\.html$/, "");
      var b = location.pathname.replace(/index\.html$/, "");
      return a === b;
    } catch (e) { return true; }
  }
  function gateUrl() {
    var url = launcherUrl();
    if (location.protocol === "file:") return url;
    try {
      var back = location.pathname + location.search + location.hash;
      return url + (url.indexOf("?") >= 0 ? "&" : "?") + "return=" + encodeURIComponent(back);
    } catch (e) { return url; }
  }
  // keep a game-page session alive from the Firebase user when the profile read fails or is slow
  function keepGameSession(user) {
    var u = getUnlock();
    if (u && u.uid && u.uid !== user.uid) u = null;
    persistUnlock({
      username: (u && u.username) || getLinkedUsername() || String(user.email || "player").split("@")[0],
      uid: user.uid,
      firstName: u && u.firstName,
      lastInitial: u && u.lastInitial,
      displayName: (u && u.displayName) || getLinkedUsername() || "player",
      profileComplete: true,
      at: Date.now()
    });
  }
  function launcherUrl() {
    var scripts = document.getElementsByTagName("script");
    for (var i = 0; i < scripts.length; i++) {
      var s = scripts[i];
      var src = s.src || "";
      if (src && /auth\.js(\?.*)?$/.test(src)) {
        try { return new URL("index.html", src).href; } catch (e) {}
      }
    }
    return "../../index.html";
  }

  function sanitizeActivity(payload) {
    var out = {};
    var type = payload && payload.type;
    if (type !== "game" && type !== "search" && type !== "paste" && type !== "page") return null;
    out.type = type;
    out.at = typeof payload.at === "number" ? payload.at : Date.now();
    function clip(val, n) {
      var s = String(val || "").trim();
      if (!s) return "";
      return s.length > n ? s.slice(0, n) : s;
    }
    if (payload.game) out.game = clip(payload.game, 80);
    if (payload.title) out.title = clip(payload.title, 200);
    if (payload.query) out.query = clip(payload.query, 500);
    if (payload.url) out.url = clip(payload.url, 500);
    if (payload.path) out.path = clip(payload.path, 200);
    return out;
  }

  function writeActivity(payload) {
    if (!fbUser || !fbDb) return Promise.resolve();
    var data = sanitizeActivity(payload);
    if (!data) return Promise.resolve();
    return fbDb.collection("users").doc(fbUser.uid).collection("activity").add(data).catch(function () {});
  }

  function touchLastSeen(extraActivity) {
    if (!fbUser || !fbDb) return Promise.resolve();
    var path = currentPath();
    var patch = { lastSeen: Date.now(), lastPath: path };
    var p = fbDb.collection("users").doc(fbUser.uid).update(patch).catch(function () {});
    var game = gameIdFromPath(path);
    var act = extraActivity;
    if (!act && game) act = { type: "game", game: game, title: game, path: path, at: Date.now() };
    return p.then(function () { return act ? writeActivity(act) : null; });
  }


  var PAGE_TITLES = {
    "tour-sim": "Tour Sim",
    "city-sim": "City Sim",
    "feed": "Link Player",
    "messages": "Messages",
    "friends": "Friends",
    "leaderboard": "Leaderboard",
    "pass": "Season Pass",
    "spectate": "Spectating",
    "casino": "Grok Casino",
    "grok-blast": "Grok Blast",
    "grok-snake": "Grok Snake",
    "2048": "2048",
    "g2048": "2048",
    "grok-asylum": "Grok Asylum",
    "mlb-gm": "MLB GM Mode"
  };

  function pageLabel(path) {
    var game = gameIdFromPath(path);
    if (game) return PAGE_TITLES[game] || game;
    return "Hub";
  }

  var presenceState = {
    started: false,
    sid: null,
    connUnsub: null,
    beat: null,
    meRef: null,
    alertRef: null,
    shownAlerts: null
  };

  function newSessionId() {
    var id = "";
    try {
      if (global.crypto && crypto.randomUUID) id = crypto.randomUUID().replace(/-/g, "");
    } catch (e) {}
    if (!id || id.length < 8) {
      id = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    }
    return id.slice(0, 20);
  }

  function presenceName() {
    var u = getUnlock();
    var name = (u && (u.displayName || u.username)) || getLinkedUsername() || "player";
    name = String(name).trim();
    if (!name) name = "player";
    return name.length > 24 ? name.slice(0, 24) : name;
  }

  var HUB_PAGES = { "Hub": 1, "Messages": 1, "Friends": 1, "Leaderboard": 1, "Season Pass": 1, "Spectating": 1 };
  // online = on the hub / Messages / Friends; game = in a game; away = tab hidden.
  function presenceStatus(page) {
    try { if (document.hidden) return "away"; } catch (e) {}
    return HUB_PAGES[page] ? "online" : "game";
  }

  function writePresence() {
    if (!presenceState.meRef) return;
    var path = currentPath();
    var page = pageLabel(path);
    presenceState.meRef.set({
      name: presenceName(),
      at: firebase.database.ServerValue.TIMESTAMP,
      page: page,
      path: String(path || "/").slice(0, 200)
    }).catch(function () {});
    if (presenceState.pubRef) {
      var pub = { name: presenceName(), page: page, st: presenceStatus(page), at: firebase.database.ServerValue.TIMESTAMP };
      if (presenceState.watch) pub.w = presenceState.watch;
      presenceState.pubRef.set(pub).catch(function () {});
    }
  }

  function ensureAlertStyle() {
    if (document.getElementById("gg-owner-alert-style")) return;
    var css = document.createElement("style");
    css.id = "gg-owner-alert-style";
    css.textContent =
      "#gg-owner-alert{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;" +
      "background:rgba(8,2,18,.72);font-family:'Avenir Next','Century Gothic','Segoe UI',Montserrat,system-ui,sans-serif;padding:16px;backdrop-filter:blur(3px);}" +
      "#gg-owner-alert .gg-box{width:min(420px,100%);background:rgba(15,18,21,.97);color:#f4f6f8;border:2px solid #4FC3F7;border-radius:3px;padding:22px 20px 18px;" +
      "box-shadow:0 0 18px #4FC3F7,0 0 48px rgba(79,195,247,.4),inset 0 0 18px rgba(79,195,247,.18);}" +
      "#gg-owner-alert h2{margin:0 0 6px;font-size:18px;letter-spacing:.08em;text-transform:uppercase;color:#f4f6f8;text-shadow:0 0 10px #4FC3F7;}" +
      "#gg-owner-alert p{margin:0 0 16px;font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;}" +
      "#gg-owner-alert .gg-sub{margin:0 0 10px;color:#c9a4dc;font-size:12px;font-weight:600;}" +
      "#gg-owner-alert button{height:42px;padding:0 16px;border:2px solid #4FC3F7;border-radius:3px;background:rgba(79,195,247,.2);color:#E1F5FE;" +
      "font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;width:100%;box-shadow:0 0 10px rgba(79,195,247,.55),inset 0 0 8px rgba(79,195,247,.25);}" +
      "#gg-owner-alert button:hover{background:rgba(79,195,247,.38);}" +
      "#gg-owner-alert .gg-actions{display:flex;gap:8px;}" +
      "#gg-owner-alert .gg-actions button{width:auto;flex:1;}" +
      "#gg-owner-alert .gg-actions button.gg-alt{background:rgba(79,195,247,.08);color:#B3E5FC;border-color:rgba(79,195,247,.6);box-shadow:none;}" +
      "#gg-owner-alert .gg-actions button.gg-alt:hover{background:rgba(79,195,247,.22);box-shadow:0 0 10px rgba(79,195,247,.55);}";
    document.head.appendChild(css);
  }

  function hideOwnerAlert() {
    var el = document.getElementById("gg-owner-alert");
    if (el && el.parentNode) el.parentNode.removeChild(el);
    presenceState.currentAlertId = null;
  }

  function gamesPageUrl(game, query) {
    var path = String((location && location.pathname) || "/");
    var root;
    var m = path.match(/^(.*?\/)games\/[^/]+(?:\/|$)/);
    if (m) root = m[1];
    else {
      root = path.replace(/[^/]+$/, "");
      if (!root) root = "/";
    }
    return root + "games/" + game + "/index.html" + (query ? "?" + query : "");
  }

  function onMessagesPage() {
    return /\/games\/messages(?:\/|$)/.test(String((location && location.pathname) || ""));
  }

  function onCitySimPage() {
    return /\/games\/city-sim(?:\/|$)/.test(String((location && location.pathname) || ""));
  }

  function onTourSimPage() {
    return /\/games\/tour-sim(?:\/|$)/.test(String((location && location.pathname) || ""));
  }

  function showOwnerAlert(item) {
    if (!item) return;
    var mount = function () {
      if (!document.body) {
        setTimeout(mount, 50);
        return;
      }
      if (document.getElementById("gg-owner-alert")) return;
      if (item.kind === "message" && window.__msgOpenCid && window.__msgOpenCid === item.cid) {
        markNoticeDone(item.id);
        flushAlertQueue();
        return;
      }
      ensureAlertStyle();
      var wrap = document.createElement("div");
      wrap.id = "gg-owner-alert";
      wrap.setAttribute("role", "alertdialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.setAttribute("data-alert-id", item.id || "");
      var html;
      if (item.kind === "message") {
        html =
          '<div class="gg-box">' +
            '<div class="gg-sub">New message</div>' +
            "<h2>" + escapeAlertHtml(item.fromName || "Someone") + "</h2>" +
            "<p>" + escapeAlertHtml(item.preview || "") + "</p>" +
            '<div class="gg-actions">' +
              '<button type="button" data-act="open">Open</button>' +
              '<button type="button" class="gg-alt" data-act="dismiss">Dismiss</button>' +
            "</div>" +
          "</div>";
      } else if (item.kind === "friend") {
        html =
          '<div class="gg-box">' +
            '<div class="gg-sub">Friend request</div>' +
            "<h2>" + escapeAlertHtml(item.fromName || "Someone") + "</h2>" +
            "<p>" + escapeAlertHtml((item.fromName || "Someone") + " wants to be friends.") + "</p>" +
            '<div class="gg-actions">' +
              '<button type="button" data-act="faccept">Accept</button>' +
              '<button type="button" class="gg-alt" data-act="flater">Later</button>' +
            "</div>" +
          "</div>";
      } else if (item.kind === "invite") {
        var gameName = item.game === "tour-sim" ? "Tour Sim" : item.game === "pong" ? "Pong 1v1" : item.game === "casino" ? "Grok Casino" : item.game === "tankio" ? "Tank.io" : item.game === "hillio" ? "Hill.io" : "City Sim";
        var detail = item.game === "pong"
          ? (item.fromName || "Someone") + " invited you to a Pong 1v1 match."
          : item.game === "tour-sim"
          ? (item.fromName || "Someone") + " invited you to a Tour Sim room."
          : item.game === "city-ffa"
          ? (item.fromName || "Someone") + (item.ffaKind === "tvt"
            ? " invited you to a City Sim 2v2."
            : " invited you to a City Sim free-for-all (up to 6 players).")
          : item.game === "casino"
          ? (item.fromName || "Someone") + " invited you to a Casino Hold'em table."
          : item.game === "tankio"
          ? (item.fromName || "Someone") + " invited you to their Tank.io party."
          : item.game === "hillio"
          ? (item.fromName || "Someone") + " invited you to a Hill.io online match."
          : (item.fromName || "Someone") + " challenges you to a best-of-" + (item.bestOf || 3) + " City Sim duel.";
        html =
          '<div class="gg-box">' +
            '<div class="gg-sub">' + escapeAlertHtml(gameName) + "</div>" +
            "<h2>Play together?</h2>" +
            "<p>" + escapeAlertHtml(detail) + "</p>" +
            '<div class="gg-actions">' +
              '<button type="button" data-act="join">Join</button>' +
              '<button type="button" class="gg-alt" data-act="decline">Decline</button>' +
            "</div>" +
          "</div>";
      } else {
        var data = item.data || {};
        var from = data.from ? String(data.from) : "the site owner";
        var message = data.text ? String(data.text) : "";
        html =
          '<div class="gg-box">' +
            '<div class="gg-sub">Message from ' + escapeAlertHtml(from) + "</div>" +
            "<h2>Alert</h2>" +
            "<p>" + escapeAlertHtml(message) + "</p>" +
            '<button type="button" data-act="ok">OK</button>' +
          "</div>";
      }
      wrap.innerHTML = html;
      wrap.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest && ev.target.closest("button[data-act]");
        if (!btn) return;
        var act = btn.getAttribute("data-act");
        hideOwnerAlert();
        markNoticeDone(item.id);
        if (act === "ok") {
          if (item.ref) item.ref.remove().catch(function () {});
        } else if (act === "open") {
          openMessageNotice(item);
        } else if (act === "join") {
          answerInviteNotice(item, true);
        } else if (act === "decline") {
          answerInviteNotice(item, false);
        } else if (act === "faccept") {
          answerFriendNotice(item, true);
        }
        flushAlertQueue();
      });
      presenceState.currentAlertId = item.id;
      document.body.appendChild(wrap);
      try {
        var first = wrap.querySelector("button");
        if (first) first.focus();
      } catch (e) {}
    };
    mount();
  }

  function markNoticeDone(id) {
    if (id && presenceState.shownAlerts) presenceState.shownAlerts[id] = "done";
  }

  function openMessageNotice(item) {
    if (!item || !item.cid) return;
    if (typeof window.__msgOpenChat === "function") {
      try { window.__msgOpenChat(item.cid); return; } catch (e) {}
    }
    if (onMessagesPage()) {
      try { location.replace(gamesPageUrl("messages", "c=" + encodeURIComponent(item.cid))); return; } catch (e) {}
    }
    location.href = gamesPageUrl("messages", "c=" + encodeURIComponent(item.cid));
  }

  function answerInviteNotice(item, yes) {
    if (!item) return;
    var after = function () {
      if (!yes) return;
      if (item.game === "city-sim") {
        if (typeof window.__ggJoinCityInvite === "function") {
          try { window.__ggJoinCityInvite(item); return; } catch (e) {}
        }
        location.href = gamesPageUrl("city-sim", "join=" + encodeURIComponent(item.mid || ""));
        return;
      }
      if (item.game === "city-ffa") {
        if (typeof window.__ggJoinCityFfa === "function") {
          try { window.__ggJoinCityFfa(item); return; } catch (e) {}
        }
        var fu = gamesPageUrl("city-sim", "ffa=" + encodeURIComponent(item.mid || ""));
        try { window.top.location.href = fu; } catch (e) { location.href = fu; }
        return;
      }
      if (item.game === "tankio") {
        if (typeof window.__ggJoinTankio === "function") {
          try { window.__ggJoinTankio(item); return; } catch (e) {}
        }
        location.href = gamesPageUrl("tankio", "pt=" + encodeURIComponent(item.pid || item.from || "") + "&from=" + encodeURIComponent(item.from || ""));
        return;
      }
      if (item.game === "hillio") {
        if (typeof window.__ggJoinHillio === "function") {
          try { window.__ggJoinHillio(item); return; } catch (e) {}
        }
        location.href = gamesPageUrl("hillio", "rid=" + encodeURIComponent(item.mid || "") + "&from=" + encodeURIComponent(item.from || ""));
        return;
      }
      if (item.game === "casino") {
        if (typeof window.__ggJoinCasino === "function") {
          try { window.__ggJoinCasino(item); return; } catch (e) {}
        }
        location.href = gamesPageUrl("casino", "join=" + encodeURIComponent(item.mid || "")) + "#holdem";
        return;
      }
      if (item.game === "pong") {
        if (typeof window.__ggJoinPong === "function") {
          try { window.__ggJoinPong(item); return; } catch (e) {}
        }
        location.href = gamesPageUrl("pong", "join=" + encodeURIComponent(item.mid || ""));
        return;
      }
      if (item.game === "tour-sim") {
        if (typeof window.__ggJoinTourInvite === "function") {
          try { window.__ggJoinTourInvite(item); return; } catch (e) {}
        }
        location.href = gamesPageUrl("tour-sim", "join=" + encodeURIComponent(item.code || ""));
      }
    };
    if (item.ref && yes !== undefined) {
      item.ref.update({ status: yes ? "accepted" : "declined" }).then(after).catch(function () {
        if (yes) after();
      });
    } else {
      after();
    }
  }

  function enqueueNotice(item) {
    if (!item || !item.id) return;
    if (item.kind === "message" && global.GrokSettings && global.GrokSettings.get().muteMessages) return;
    if (item.from && presenceState.blocked && presenceState.blocked[item.from]) return;
    if (presenceState.shownAlerts && presenceState.shownAlerts[item.id]) return;
    if (!presenceState.shownAlerts) presenceState.shownAlerts = {};
    if (!presenceState.alertQueue) presenceState.alertQueue = [];
    presenceState.shownAlerts[item.id] = true;
    presenceState.alertQueue.push(item);
    flushAlertQueue();
  }

  function dropNotice(id) {
    if (!id) return;
    if (presenceState.shownAlerts) presenceState.shownAlerts[id] = "done";
    if (presenceState.alertQueue) {
      presenceState.alertQueue = presenceState.alertQueue.filter(function (it) { return it.id !== id; });
    }
    if (presenceState.currentAlertId === id) {
      hideOwnerAlert();
      flushAlertQueue();
    }
  }

  function flushAlertQueue() {
    if (document.getElementById("gg-owner-alert")) return;
    var q = presenceState.alertQueue || [];
    while (q.length && presenceState.shownAlerts && presenceState.shownAlerts[q[0].id] === "done") q.shift();
    if (!q.length) return;
    var next = q.shift();
    if (next.kind === "message" && global.GrokSettings && global.GrokSettings.get().muteMessages) {
      markNoticeDone(next.id);
      flushAlertQueue();
      return;
    }
    if (next.kind === "message" && window.__msgOpenCid && window.__msgOpenCid === next.cid) {
      markNoticeDone(next.id);
      flushAlertQueue();
      return;
    }
    showOwnerAlert(next);
  }

  function escapeAlertHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function startInviteWatch(path, game, fields) {
    if (!fbRtdb || !fbUser) return function () {};
    var ref = fbRtdb.ref(path + fbUser.uid);
    var lastId = {};
    var apply = function (snap) {
      var from = snap.key;
      var v = snap.val() || {};
      var prev = lastId[from];
      if (!from || v.status !== "pending") {
        if (prev) dropNotice(prev);
        delete lastId[from];
        return;
      }
      var token = v.mid || v.code || "";
      var id = game + ":" + from + ":" + token;
      if (prev && prev !== id) dropNotice(prev);
      lastId[from] = id;
      var item = { kind: "invite", id: id, game: game, from: from, fromName: v.fromName || "Someone", ref: snap.ref };
      (fields || []).forEach(function (k) { if (k === "kind") item.ffaKind = v[k]; else item[k] = v[k]; }); // v2: keep item.kind = "invite" so FFA invites show the Join popup
      enqueueNotice(item);
    };
    var onAdd = ref.on("child_added", apply);
    var onCh = ref.on("child_changed", apply);
    var onRem = ref.on("child_removed", function (snap) {
      var prev = lastId[snap.key];
      if (prev) dropNotice(prev);
      delete lastId[snap.key];
    });
    return function () {
      try { ref.off("child_added", onAdd); } catch (e) {}
      try { ref.off("child_changed", onCh); } catch (e) {}
      try { ref.off("child_removed", onRem); } catch (e) {}
    };
  }

  function startMessageWatch() {
    if (!fbDb || !fbUser || !fbDb.collection) return function () {};
    var primed = false;
    var seen = {};
    var q = fbDb.collection("conversations").where("members", "array-contains", fbUser.uid);
    var unsub = q.onSnapshot(function (snap) {
      if (!primed) {
        snap.forEach(function (doc) {
          var c = doc.data() || {};
          seen[doc.id] = c.lastAt || 0;
        });
        primed = true;
        return;
      }
      snap.docChanges().forEach(function (ch) {
        if (ch.type === "removed") return;
        var c = ch.doc.data() || {};
        var cid = ch.doc.id;
        var at = c.lastAt || 0;
        if (c.lastFrom && c.lastFrom === fbUser.uid) {
          seen[cid] = at;
          return;
        }
        if (!c.lastFrom || at <= (seen[cid] || 0)) return;
        seen[cid] = at;
        if (global.GrokSettings && global.GrokSettings.get().muteMessages) return;
        if (window.__msgOpenCid && window.__msgOpenCid === cid) return;
        var names = c.names || {};
        var fromName = names[c.lastFrom] || "Someone";
        if (c.group && c.title) fromName += " in " + c.title;
        enqueueNotice({
          kind: "message",
          id: "msg:" + cid + ":" + at,
          cid: cid,
          from: c.lastFrom,
          fromName: fromName,
          preview: String(c.lastText || "").slice(0, 120)
        });
      });
    }, function () {});
    return function () { try { unsub(); } catch (e) {} };
  }

  // Your block list (to hide their notices) and new friend requests.
  function startSocialWatch() {
    if (!fbDb || !fbUser || !fbDb.collection) return function () {};
    presenceState.blocked = {};
    var u1 = fbDb.collection("blocks").doc(fbUser.uid).collection("list").onSnapshot(function (snap) {
      var b = {};
      snap.forEach(function (d) { b[d.id] = true; });
      presenceState.blocked = b;
    }, function () {});
    var primed = false, frIds = {};
    var u2 = fbDb.collection("friendReqs").where("to", "==", fbUser.uid).onSnapshot(function (snap) {
      snap.docChanges().forEach(function (ch) {
        var r = ch.doc.data() || {};
        if (ch.type === "removed") { dropNotice(frIds[ch.doc.id]); delete frIds[ch.doc.id]; return; }
        var id = "fr:" + ch.doc.id + ":" + (r.at || 0);
        frIds[ch.doc.id] = id;
        // On first load, only pop requests from the last 10 minutes.
        if (!primed && Date.now() - (r.at || 0) > 600000) return;
        enqueueNotice({ kind: "friend", id: id, from: r.from, fromName: r.fromName || "Someone", ref: ch.doc.ref });
      });
      primed = true;
    }, function () {});
    return function () { try { u1(); } catch (e) {} try { u2(); } catch (e) {} };
  }

  function answerFriendNotice(item, yes) {
    if (!item || !fbDb || !fbUser) return;
    var me = fbUser.uid, other = item.from;
    if (!other) return;
    if (!yes) { fbDb.collection("friendReqs").doc(other + "_" + me).delete().catch(function () {}); return; }
    var fid = me < other ? me + "_" + other : other + "_" + me;
    var names = {}; names[me] = presenceName(); names[other] = String(item.fromName || "Player").slice(0, 24);
    var b = fbDb.batch();
    b.set(fbDb.collection("friendships").doc(fid), { members: fid.split("_"), names: names, since: Date.now() });
    b.delete(fbDb.collection("friendReqs").doc(other + "_" + me));
    b.commit().catch(function () {});
  }

  function startAlertWatch() {
    if (!fbRtdb || !fbUser) return;
    stopAlertWatch();
    presenceState.shownAlerts = {};
    presenceState.alertQueue = [];
    presenceState.alertRef = fbRtdb.ref("alerts/" + fbUser.uid);
    var ref = presenceState.alertRef;
    var onAdd = ref.on("child_added", function (snap) {
      var id = snap.key;
      if (!id) return;
      enqueueNotice({ kind: "alert", id: id, data: snap.val() || {}, ref: snap.ref });
    });
    var onRem = ref.on("child_removed", function (snap) {
      dropNotice(snap.key);
    });
    var stopCity = startInviteWatch("citysim/invites/", "city-sim", ["mid", "bestOf"]);
    var stopTour = startInviteWatch("toursim/invites/", "tour-sim", ["code"]);
    var stopFfa = startInviteWatch("citysim/ffaInv/", "city-ffa", ["mid", "kind"]);
    var stopPong = startInviteWatch("pong/inv/", "pong", ["mid"]);
    var stopCasino = startInviteWatch("casino/inv/", "casino", ["mid"]);
    var stopTank = startInviteWatch("tankio/inv/", "tankio", ["pid"]);
    var stopHill = startInviteWatch("hillio/inv/", "hillio", ["mid"]);
    var stopMsg = startMessageWatch();
    var stopSocial = startSocialWatch();
    startAnnounceWatch();
    startPlayXp();
    if (!presenceState.loginXp) { presenceState.loginXp = true; awardXp(0); }
    presenceState.alertUnsub = function () {
      try { ref.off("child_added", onAdd); } catch (e) {}
      try { ref.off("child_removed", onRem); } catch (e) {}
      try { stopCity(); } catch (e) {}
      try { stopTour(); } catch (e) {}
      try { stopFfa(); } catch (e) {}
      try { stopPong(); } catch (e) {}
      try { stopHill(); } catch (e) {}
      try { stopCasino(); } catch (e) {}
      try { stopMsg(); } catch (e) {}
      try { stopSocial(); } catch (e) {}
      if (presenceState.annOff) { try { presenceState.annOff(); } catch (e) {} presenceState.annOff = null; }
      if (presenceState.playTimer) { clearInterval(presenceState.playTimer); presenceState.playTimer = null; }
      presenceState.loginXp = false;
    };
  }

  function stopAlertWatch() {
    if (presenceState.alertUnsub) {
      try { presenceState.alertUnsub(); } catch (e) {}
      presenceState.alertUnsub = null;
    }
    presenceState.alertRef = null;
    presenceState.shownAlerts = null;
    presenceState.alertQueue = null;
    hideOwnerAlert();
  }

  function startPresence() {
    if (!onlineMode() || !fbRtdb || !fbUser || !firebase || !firebase.database) return;
    if (presenceState.started && presenceState.meRef) {
      writePresence();
      return;
    }
    stopPresence(true);
    presenceState.started = true;
    presenceState.sid = newSessionId();
    presenceState.meRef = fbRtdb.ref("presence/" + fbUser.uid + "/" + presenceState.sid);
    presenceState.pubRef = fbRtdb.ref("online/" + fbUser.uid + "/" + presenceState.sid);
    var connected = fbRtdb.ref(".info/connected");
    var connHandler = connected.on("value", function (s) {
      if (s.val() === true && presenceState.meRef) {
        if (presenceState.pubRef) presenceState.pubRef.onDisconnect().remove().catch(function () {});
        presenceState.meRef.onDisconnect().remove().then(function () {
          writePresence();
        }).catch(function () { writePresence(); });
      }
    });
    presenceState.connUnsub = function () {
      try { connected.off("value", connHandler); } catch (e) {}
    };
    writePresence();
    if (presenceState.beat) clearInterval(presenceState.beat);
    presenceState.beat = setInterval(function () { writePresence(); }, 25000);
    if (!presenceState.visBound) {
      presenceState.visBound = true;
      try {
        window.addEventListener("pagehide", function () {
          try { if (presenceState.pubRef) presenceState.pubRef.remove(); } catch (e) {}
          try { if (presenceState.meRef) presenceState.meRef.remove(); } catch (e) {}
        });
      } catch (e) {}
      try {
        document.addEventListener("visibilitychange", function () {
          if (presenceState.started && presenceState.meRef) writePresence();
        });
      } catch (e) {}
    }
    startAlertWatch();
  }

  function stopPresence(keepAuth) {
    if (presenceState.beat) {
      clearInterval(presenceState.beat);
      presenceState.beat = null;
    }
    if (presenceState.connUnsub) {
      try { presenceState.connUnsub(); } catch (e) {}
      presenceState.connUnsub = null;
    }
    var removeP = Promise.resolve();
    if (presenceState.meRef) {
      try { presenceState.meRef.onDisconnect().cancel(); } catch (e) {}
      try { removeP = presenceState.meRef.remove().catch(function () {}); } catch (e) {}
    }
    if (presenceState.pubRef) {
      var pub = presenceState.pubRef;
      try { pub.onDisconnect().cancel(); } catch (e) {}
      try { removeP = Promise.all([removeP, pub.remove().catch(function () {})]); } catch (e) {}
    }
    presenceState.pubRef = null;
    presenceState.meRef = null;
    presenceState.sid = null;
    presenceState.started = false;
    if (!keepAuth) stopAlertWatch();
    return removeP;
  }

  function isUnlocked() {
    if (onlineMode()) {
      if (!fbUser && sdkDown && !onHubPage()) return !!(getUnlock() && getUnlock().ok);
      return !!(fbUser && getUnlock() && getUnlock().ok);
    }
    var u = getUnlock();
    return !!(u && u.ok);
  }

  // ---- Eastern-time dates: day number, season (YYYY-MM), week (Monday) ----
  var etFmt = null;
  function etParts(ms) {
    try {
      if (!etFmt) etFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });
      var p = etFmt.format(new Date(ms == null ? Date.now() : ms)).split("-");
      return { y: +p[0], m: +p[1], d: +p[2] };
    } catch (e) {
      var dt = new Date((ms == null ? Date.now() : ms) - 18000000);
      return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
    }
  }
  function etDay(ms) { var p = etParts(ms); return Math.round(Date.UTC(p.y, p.m - 1, p.d) / 86400000); }
  function etSeason(ms) { var p = etParts(ms); return p.y + "-" + (p.m < 10 ? "0" : "") + p.m; }
  function etWeek(ms) {
    var day = etDay(ms);
    var dow = (new Date(day * 86400000).getUTCDay() + 6) % 7; // Monday = 0
    var mon = new Date((day - dow) * 86400000);
    return mon.toISOString().slice(0, 10);
  }

  // ---- Season pass XP + daily streak (Firestore pass/{uid}) ----
  var LOGIN_XP = 100; // starting daily login reward; no daily XP limit
  function loginReward(n) { return 100 + 25 * (Math.min(7, Math.max(1, Number(n) || 1)) - 1); }
  function progressReady() {
    if (window.GGProgress) return Promise.resolve();
    return new Promise(function (resolve) {
      var done = false;
      function finish() { if (done) return; done = true; window.removeEventListener("gg-progress-ready", finish); resolve(); }
      window.addEventListener("gg-progress-ready", finish);
      setTimeout(finish, 5000);
    });
  }
  var passQueue = Promise.resolve();
  function awardXp(gain, challenge) {
    gain = Math.max(0, Math.floor(gain || 0));
    if (!fbDb || !fbUser || !fbDb.runTransaction) return Promise.resolve(null);
    var uid = fbUser.uid;
    // Lucky XP rewards: a free roll whenever a game gives XP or reports a win.
    var luckyEligible = gain > 0 || !!(challenge && challenge.type === "win");
    passQueue = passQueue.then(function () {
      var ref = fbDb.collection("pass").doc(uid);
      var uref = fbDb.collection("users").doc(uid);
      var previousPass = null, completedChallenges = [], lucky = null;
      return ((challenge || luckyEligible) ? progressReady() : Promise.resolve()).then(function () {
        if (luckyEligible && window.GGProgress && window.GGProgress.rollLucky) { try { lucky = window.GGProgress.rollLucky(); } catch (e) { lucky = null; } }
        return fbDb.runTransaction(function (tx) {
        return Promise.all([tx.get(ref), tx.get(uref)]).then(function (r) {
          var snap = r[0], u = r[1].exists ? r[1].data() : {};
          var name = u.username || presenceName();
          var d = etDay(), season = etSeason(), o = snap.exists ? snap.data() : null, n;
          var daily = o && o.daily ? o.daily : null, earned = gain, changedDaily = false;
          previousPass = o; completedChallenges = [];
          if (challenge && window.GGProgress) {
            var result = window.GGProgress.update(daily, challenge, d);
            daily = result.daily; changedDaily = result.changed;
            earned += result.xp; completedChallenges = result.completed;
          }
          if (lucky && lucky.xp > 0) earned += lucky.xp;
          if (!o) {
            var dx = (loginReward(1) + earned);
            n = { name: name, season: season, day: d, days: 1, n: 1, best: 1, dayXp: dx, xp: dx, top: dx, updatedAt: Date.now() };
          } else if (d > o.day) {
            var same = season <= o.season;
            var streak = d === o.day + 1 ? o.n + 1 : 1;
            var dx2 = (loginReward(streak) + earned);
            var xp = same ? o.xp + dx2 : dx2;
            n = { name: name, season: same ? o.season : season, day: d, days: same ? o.days + 1 : 1, n: streak,
                  best: Math.max(o.best, streak), dayXp: dx2, xp: xp, top: Math.max(o.top, xp), updatedAt: Date.now() };
          } else {
            var dx3 = (o.dayXp + earned);
            if (dx3 === o.dayXp && o.name === name && !changedDaily) return o;
            var xp3 = o.xp + (dx3 - o.dayXp);
            n = { name: name, season: o.season, day: o.day, days: o.days, n: o.n, best: o.best, dayXp: dx3, xp: xp3, top: Math.max(o.top, xp3), updatedAt: Date.now() };
          }
          if (daily) n.daily = daily;
          tx.set(ref, n);
          return n;
        });
      }); }).then(function (n) {
        presenceState.pass = n;
        (presenceState.passSubs || []).forEach(function (cb) { try { cb(n); } catch (e) {} });
        try {
          if (lucky && n && window.GGProgress && window.GGProgress.showLucky) window.GGProgress.showLucky(lucky);
        } catch (e) {}
        try {
          if (window.GGProgress) window.GGProgress.celebrate(previousPass, n, completedChallenges);
          else {
            window.GGProgressPending = window.GGProgressPending || [];
            window.GGProgressPending.push([previousPass, n, completedChallenges]);
          }
        } catch (e) {}
        return n;
      });
    }).catch(function (e) { try { console.warn("pass", e && e.message); } catch (x) {} return null; });
    return passQueue;
  }
  function startChallengeTracking() {
    var gid = gameIdFromPath(currentPath());
    if (!gid || ["feed", "messages", "friends", "leaderboard", "pass", "spectate", "boss"].indexOf(gid) >= 0) return;
    if (gid === "g2048") gid = "2048";
    try {
      if (fbUser && window.self === window.top) {
        var recentKey = "gg-recent-games-" + fbUser.uid;
        var recent = JSON.parse(localStorage.getItem(recentKey) || "[]");
        if (!Array.isArray(recent)) recent = [];
        recent = recent.filter(function (id) { return id !== gid; });
        recent.unshift(gid);
        localStorage.setItem(recentKey, JSON.stringify(recent.slice(0, 10)));
      }
    } catch (e) {}
    var shown = 0, last = Date.now(), day = etDay(), shortDone = false, longDone = false;
    setInterval(function () {
      var now = Date.now(), today = etDay();
      if (today !== day) { day = today; shown = 0; shortDone = false; longDone = false; last = now; }
      if (!document.hidden) shown += Math.max(0, now - last);
      last = now;
      if (!fbUser || !fbDb) return;
      if (shown >= 120000 && !longDone) {
        longDone = true; shortDone = true;
        awardXp(0, { type: "play", game: gid, long: true }).then(function (n) { if (!n) longDone = false; });
      } else if (shown >= 30000 && !shortDone) {
        shortDone = true;
        awardXp(0, { type: "play", game: gid, long: false }).then(function (n) { if (!n) shortDone = false; });
      }
    }, 5000);
  }

  // 25 XP once per game per day after two minutes on a game page.
  function startPlayXp() {
    if (presenceState.playTimer) return;
    startChallengeTracking();
    var page = pageLabel(currentPath());
    if (HUB_PAGES[page]) return;
    var shown = 0, last = Date.now();
    presenceState.playTimer = setInterval(function () {
      var now = Date.now();
      if (!document.hidden) shown += now - last;
      last = now;
      if (shown < 120000) return;
      clearInterval(presenceState.playTimer);
      var key = "gg-xp-" + etDay() + "-" + page;
      try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch (e) {}
      awardXp(25);
    }, 5000);
  }

  // ---- Weekly and all-time leaderboards (RTDB lb/w/<week>/<game>, lb/a/<game>) ----
  var LB_LOW = { tour18: 1, tour9: 1 };
  var lbPend = {}, lbTimer = {};
  function lbWrite(path, game, s, inc) {
    var ref = fbRtdb.ref(path + "/" + game + "/" + fbUser.uid);
    return ref.once("value").then(function (snap) {
      var v = snap.val();
      var next;
      if (inc) next = (v && v.s ? v.s : 0) + 1;
      else if (v && typeof v.s === "number" && (LB_LOW[game] ? s >= v.s : s <= v.s)) return;
      else next = s;
      return ref.set({ name: presenceName(), s: next, at: firebase.database.ServerValue.TIMESTAMP });
    }).catch(function () {});
  }
  function reportScore(game, s) {
    if (!fbRtdb || !fbUser) return;
    if (game === "duel" || game === "ffa" || game === "tvt") awardXp(0, { type: "win", game: "city-sim", unique: null });
    if (game === "duel") { lbWrite("lb/w/" + etWeek(), "duel", 1, true); return; }
    if (game === "ffa") { lbWrite("lb/w/" + etWeek(), "ffa", 1, true).then(function () { return lbWrite("lb/a", "ffa", 1, true); }); return; }
    if (game === "tvt") { lbWrite("lb/w/" + etWeek(), "tvt", 1, true).then(function () { return lbWrite("lb/a", "tvt", 1, true); }); return; }
    s = Math.round(+s || 0);
    var low = !!LB_LOW[game];
    if (lbPend[game] == null || (low ? s < lbPend[game] : s > lbPend[game])) lbPend[game] = s;
    clearTimeout(lbTimer[game]);
    lbTimer[game] = setTimeout(function () {
      var v = lbPend[game];
      lbPend[game] = null;
      lbWrite("lb/w/" + etWeek(), game, v, false).then(function () { return lbWrite("lb/a", game, v, false); });
    }, 2500);
  }

  // ---- Additional game leaderboards ----
  var EXTRA_LB = {
    "slitherio": {
      "kind": "high",
      "max": 1000000
    },
    "tankio": {
      "kind": "high",
      "max": 100000000
    },
    "deeeepio": {
      "kind": "high",
      "max": 10000000
    },
    "holeio": {
      "kind": "high",
      "max": 10000000
    },
    "pong": {
      "kind": "win",
      "max": 100000
    },
    "chess": {
      "kind": "win",
      "max": 100000
    },
    "uno": {
      "kind": "win",
      "max": 100000
    },
    "impostor": {
      "kind": "win",
      "max": 100000
    },
    "hillio": {
      "kind": "win",
      "max": 100000
    },
    "roast": {
      "kind": "win",
      "max": 100000
    },
    "casino": {
      "kind": "high",
      "max": 1000000000
    },
    "asylumsurv": {
      "kind": "high",
      "max": 1000000
    },
    "asylumtimed": {
      "kind": "low",
      "max": 1000000
    },
    "plague": {
      "kind": "low",
      "max": 100000
    },
    "mlb": {
      "kind": "high",
      "max": 1000
    }
  };
  var extraSeen = {}, extraQueue = Promise.resolve(), extraMemory = {};
  function extraWrite(path, game, value, uid, db) {
    var cfg = EXTRA_LB[game];
    var name = presenceName();
    return db.ref(path + "/" + game + "/" + uid).transaction(function (v) {
      var next;
      if (cfg.kind === "win") next = (v && typeof v.s === "number" ? v.s : 0) + 1;
      else if (v && typeof v.s === "number" && (cfg.kind === "low" ? value >= v.s : value <= v.s)) return;
      else next = value;
      if (next > cfg.max) return;
      return { name: name, s: next, at: firebase.database.ServerValue.TIMESTAMP };
    }).then(function () { return true; }, function () { return false; });
  }
  function extraReport(game, value, opts) {
    opts = opts || {};
    var cfg = EXTRA_LB[game];
    if (!cfg) return Promise.resolve();
    var n = cfg.kind === "win" ? 1 : Number(value);
    if (!isFinite(n) || n <= 0) return Promise.resolve();
    n = Math.min(cfg.max, Math.max(1, Math.round(n)));
    var week = etWeek();
    var initialUid = fbUser && fbUser.uid;
    var task = extraQueue.then(function () { return readyPromise; }).then(function () {
      if (!fbRtdb || !fbUser || accountBlocked) return;
      var uid = fbUser.uid, db = fbRtdb;
      if (initialUid && initialUid !== uid) return;
      if (opts.unique) {
        var dk = "gg-lb-seen-" + uid + "-" + game;
        var seen = extraMemory[dk];
        if (!seen) {
          try { seen = JSON.parse(localStorage.getItem(dk) || "[]"); } catch (e) { seen = []; }
          if (!Array.isArray(seen)) seen = [];
        }
        var id = String(opts.unique);
        if (seen.indexOf(id) >= 0) return;
        seen.push(id);
        seen = seen.slice(-100);
        extraMemory[dk] = seen;
        try { localStorage.setItem(dk, JSON.stringify(seen)); } catch (e) {}
      }
      var jobs = [];
      var paths = [];
      if (!opts.allOnly) paths.push("lb/w/" + week);
      paths.push("lb/a");
      paths.forEach(function (path) {
        var ck = uid + "/" + path + "/" + game;
        var prev = extraSeen[ck];
        if (cfg.kind !== "win" && prev != null && (cfg.kind === "low" ? n >= prev : n <= prev)) return;
        if (cfg.kind !== "win") extraSeen[ck] = n;
        jobs.push(extraWrite(path, game, n, uid, db).then(function (ok) {
          if (!ok && extraSeen[ck] === n) delete extraSeen[ck];
          return ok;
        }));
      });
      return Promise.all(jobs);
    }).catch(function () {});
    // Wins must stay ordered; best scores can also share the queue safely.
    extraQueue = task;
    return task;
  }

  var savedImport = null;
  function importSavedLeaderboards() {
    if (savedImport) return savedImport;
    savedImport = readyPromise.then(function () {
      if (!fbRtdb || !fbUser || accountBlocked) return;
      var flag = "gg-lb-imported-v1";
      try { if (localStorage.getItem(flag)) return; } catch (e) {}
      var items = [];
      try {
        var surv = parseFloat(localStorage.getItem("gg-asylum-best-survival") || "0");
        if (surv > 0) items.push(["asylumsurv", surv]);
        var timed = parseFloat(localStorage.getItem("gg-asylum-best-timed") || "0");
        if (timed > 0) items.push(["asylumtimed", timed]);
      } catch (e) {}
      try {
        var pl = JSON.parse(localStorage.getItem("plague_lb") || "{}"), best = 0;
        Object.keys(pl || {}).forEach(function (d) {
          (Array.isArray(pl[d]) ? pl[d] : []).forEach(function (r) {
            var days = Number(r && r.days);
            if (days > 0 && (!best || days < best)) best = days;
          });
        });
        if (best > 0) items.push(["plague", best]);
      } catch (e) {}
      try {
        var m = JSON.parse(localStorage.getItem("gg-mlb-gm-save") || "null");
        var st = m && m.standings && m.standings[String(m.userTeam)];
        if (st && Number(st.w) > 0) items.push(["mlb", Number(st.w)]);
      } catch (e) {}
      return Promise.all(items.map(function (it) { return extraReport(it[0], it[1], { allOnly: true }); })).then(function (results) {
        var failed = results.some(function (r) { return !r || r.some(function (ok) { return !ok; }); });
        if (!failed) { try { localStorage.setItem(flag, "1"); } catch (e) {} }
      });
    }).catch(function () {});
    return savedImport;
  }

  readyPromise.then(function () {
    try {
      if (fbUser && fbRtdb && !localStorage.getItem("gg-lb-imported-v1")) importSavedLeaderboards();
    } catch (e) {}
  });

  // ---- Owner announcement banner (RTDB announce) ----
  function startAnnounceWatch() {
    if (!fbRtdb || !fbUser || presenceState.annOff) return;
    var ref = fbRtdb.ref("announce");
    var h = ref.on("value", function (snap) { showAnnounce(snap.val()); }, function () {});
    presenceState.annOff = function () { try { ref.off("value", h); } catch (e) {} };
  }
  function showAnnounce(a) {
    var old = document.getElementById("gg-announce");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!a || !a.text || !a.id) return;
    try { if (localStorage.getItem("gg-ann-dismissed") === a.id) return; } catch (e) {}
    var mount = function () {
      if (!document.body) return setTimeout(mount, 50);
      if (document.getElementById("gg-announce")) return;
      var bc = a.tone === "warn" ? "#ff5a7a" : a.tone === "event" ? "#4FC3F7" : "#4FC3F7";
      var bg = "rgba(15,18,21,.97)";
      var el = document.createElement("div");
      el.id = "gg-announce";
      el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483645;max-width:min(720px,calc(100% - 20px));" +
        "background:" + bg + ";color:#f4f6f8;border:1.5px solid " + bc + ";border-radius:3px;padding:10px 12px 10px 16px;display:flex;align-items:center;gap:12px;" +
        "font:600 14px/1.35 'Avenir Next','Century Gothic','Segoe UI',Montserrat,system-ui,sans-serif;box-shadow:0 0 14px " + bc + ",inset 0 0 12px rgba(79,195,247,.15);";
      el.innerHTML = '<span style="flex:1;min-width:0;overflow-wrap:anywhere"><b style="opacity:.75;font-size:11px;letter-spacing:.06em;text-transform:uppercase;display:block">Announcement' +
        (a.from ? " · " + escapeAlertHtml(a.from) : "") + "</b>" + escapeAlertHtml(a.text) + "</span>" +
        '<button type="button" aria-label="Dismiss" style="border:1px solid rgba(79,195,247,.6);background:rgba(79,195,247,.12);color:#B3E5FC;border-radius:8px;width:30px;height:30px;font-size:16px;cursor:pointer;flex:none">×</button>';
      el.querySelector("button").addEventListener("click", function () {
        try { localStorage.setItem("gg-ann-dismissed", a.id); } catch (e) {}
        if (el.parentNode) el.parentNode.removeChild(el);
      });
      document.body.appendChild(el);
    };
    mount();
  }

  var GrokAuth = {
    setBackend: function (b) { backend = b; },
    getBackend: function () { return backend; },
    activityNotice: ACTIVITY_NOTICE,
    whenReady: function () { return readyPromise; },
    usesOnlineAccounts: function () { return onlineMode() && backend && backend.name === "firebase"; },

    hasAccount: function () { return true; },

    isSignedIn: function () {
      var u = getUnlock();
      return isUnlocked() && !accountBlocked && !!(u && u.profile) && !profileNeeded;
    },

    needsProfile: function () {
      return !!profileNeeded && !!fbUser && !accountBlocked;
    },

    isBlocked: function () {
      return !!accountBlocked;
    },

    onBlocked: null,

    currentUser: function () {
      var u = getUnlock();
      if (!u || !u.ok) return null;
      return u.displayName || u.username || null;
    },

    currentUsername: function () {
      var u = getUnlock();
      if (u && u.username) return u.username;
      if (fbUser && fbUser.email) return String(fbUser.email).split("@")[0];
      return getLinkedUsername() || null;
    },

    changeUsername: function (newUsername, password) {
      if (!fbUser || !fbDb || !fbAuth) {
        return Promise.reject(fail("UNAVAILABLE", "Sign in on the online site to change your username."));
      }
      var uname = "";
      var newLower = "";
      var uid = fbUser.uid;
      var oldLower = "";
      var userData = null;
      return validateUsername(newUsername).then(function (u) {
        uname = u;
        newLower = usernameLower(uname);
        if (newLower === "james" && !isAdminUser()) {
          return Promise.reject(fail("TAKEN", "That name is reserved."));
        }
        return fbDb.collection("users").doc(uid).get();
      }).then(function (snap) {
        userData = snap.exists ? (snap.data() || {}) : {};
        oldLower = usernameLower(userData.usernameLower || userData.username || (fbUser.email ? String(fbUser.email).split("@")[0] : ""));
        if (userData.username === uname && oldLower === newLower) {
          return Promise.reject(fail("VALIDATION", "That is already your current username."));
        }
        if (newLower === oldLower) {
          return null;
        }
        if (!password) {
          return Promise.reject(fail("VALIDATION", "Enter your current password to change your username."));
        }
        return fbDb.collection("usernames").doc(newLower).get().then(function (ns) {
          if (ns.exists && (ns.data() || {}).uid !== uid) {
            return Promise.reject(fail("TAKEN", "That username is already taken."));
          }
          var curEmail = fbUser.email || accountEmail(oldLower);
          var cred = firebase.auth.EmailAuthProvider.credential(curEmail, password);
          return fbUser.reauthenticateWithCredential(cred).then(function () {
            return fbUser.updateEmail(accountEmail(uname));
          });
        });
      }).then(function () {
        var batch = fbDb.batch();
        var userRef = fbDb.collection("users").doc(uid);
        batch.update(userRef, {
          username: uname,
          usernameLower: newLower,
          lastSeen: Date.now()
        });
        if (newLower !== oldLower) {
          batch.set(fbDb.collection("usernames").doc(newLower), { uid: uid });
          if (oldLower) batch.delete(fbDb.collection("usernames").doc(oldLower));
        }
        return batch.commit();
      }).then(function () {
        var passRef = fbDb.collection("pass").doc(uid);
        return passRef.get().then(function (ps) {
          if (ps.exists) {
            return passRef.update({ name: uname, updatedAt: Date.now() }).catch(function () {});
          }
        }).catch(function () {});
      }).then(function () {
        if (!isAdminUser()) setLinkedUsername(uname);
        var u = getUnlock() || {};
        persistUnlock({
          username: uname,
          uid: uid,
          firstName: userData.firstName || u.firstName,
          lastInitial: userData.lastInitial || u.lastInitial,
          displayName: userData.displayName || u.displayName || uname,
          profileComplete: true,
          at: Date.now()
        });
        return { username: uname };
      }).catch(function (err) {
        if (err && (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential" || err.code === "auth/invalid-login-credentials")) {
          return Promise.reject(fail("BAD_PASSWORD", "Incorrect password."));
        }
        if (err && err.code === "auth/email-already-in-use") {
          return Promise.reject(fail("TAKEN", "That username is already taken."));
        }
        if (err && err.code === "auth/operation-not-allowed") {
          return Promise.reject(fail("UNAVAILABLE", "Login email changes are restricted by Firebase settings right now."));
        }
        return Promise.reject(mapAuthError(err));
      });
    },

    // Live list of signed-in players (name + page only). cb(list); returns unsubscribe.
    watchOnline: function (cb) {
      if (!fbRtdb || !fbUser) return function () {};
      var ref = fbRtdb.ref("online");
      var STALE_MS = 120000; // ignore sessions whose heartbeat is older than 2 minutes
      var offset = 0, last = null, offRef = null, offH = null;
      try {
        offRef = fbRtdb.ref(".info/serverTimeOffset");
        offH = offRef.on("value", function (s) { offset = Number(s.val()) || 0; });
      } catch (e) {}
      function build() {
        var val = last || {};
        var now = Date.now() + offset;
        var byUid = {};
        Object.keys(val).forEach(function (uid) {
          var sessions = val[uid] || {};
          var pages = [], name = null, rank = 0, w = null, alive = false;
          var RANK = { away: 1, online: 2, game: 3 };
          Object.keys(sessions).forEach(function (sid) {
            var s = sessions[sid];
            if (!s || typeof s !== "object") return;
            if (!(typeof s.at === "number" && now - s.at <= STALE_MS)) return; // no heartbeat or stale = ghost
            alive = true;
            if (s.name) name = s.name;
            if (s.w) w = s.w;
            var r = RANK[s.st || "online"] || 2;
            if (r > rank) rank = r;
            if (s.page && s.st !== "away" && pages.indexOf(s.page) < 0) pages.push(s.page);
          });
          if (!alive || !name) return;
          var st = rank === 3 ? "game" : rank === 1 ? "away" : "online";
          byUid[uid] = { uid: uid, name: name, pages: pages, st: st, w: w, me: uid === fbUser.uid };
        });
        var out = Object.keys(byUid).map(function (k) { return byUid[k]; });
        out.sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
        return out;
      }
      var h = ref.on("value", function (snap) { last = snap.val() || {}; cb(build()); }, function () { cb(null); });
      var tick = setInterval(function () { if (last) cb(build()); }, 30000);
      return function () {
        try { ref.off("value", h); } catch (e) {}
        try { if (offRef) offRef.off("value", offH); } catch (e) {}
        clearInterval(tick);
      };
    },

    currentUid: function () {
      return fbUser ? fbUser.uid : null;
    },

    // Season pass XP (no daily limit). Returns the pass doc.
    awardXp: function (n) { return awardXp(n); },
    passInfo: function () { return presenceState.pass || null; },
    onPass: function (cb) {
      if (!presenceState.passSubs) presenceState.passSubs = [];
      presenceState.passSubs.push(cb);
      if (presenceState.pass) { try { cb(presenceState.pass); } catch (e) {} }
      return function () { presenceState.passSubs = (presenceState.passSubs || []).filter(function (f) { return f !== cb; }); };
    },
    // Leaderboards: game = snake | g2048 | blast | duel | tour18 | tour9.
    reportScore: function (game, s) { try { reportScore(game, s); } catch (e) {} },
    reportGame: function (game, s) { try { if (EXTRA_LB[game] && EXTRA_LB[game].kind !== "win") return extraReport(game, s); } catch (e) {} },
    reportWin: function (game, unique) { try { if (EXTRA_LB[game] && EXTRA_LB[game].kind === "win") {
        awardXp(0, { type: "win", game: game, unique: unique || null });
        return extraReport(game, 1, { unique: unique || null });
      } } catch (e) {} },
    importSavedLeaderboards: function () { try { return importSavedLeaderboards(); } catch (e) { return Promise.resolve(); } },
    etDay: etDay, etSeason: etSeason, etWeek: etWeek,
    // Live match others can watch: "cs:<matchId>" or "ts:<roomCode>", or null.
    __showAnnounce: function (a) { showAnnounce(a); },
    setWatch: function (w) {
      presenceState.watch = w && /^(cs|ts):[A-Za-z0-9_-]{1,36}$/.test(w) ? w : null;
      if (presenceState.started) writePresence();
    },

    // Same Firestore instance as sign-in (for Tour Sim online multiplayer, etc.).
    firestore: function () {
      return fbDb || null;
    },

    linkedUsername: function () { return backend.linkedUsername(); },

    createAccount: function (username, password, profile) {
      return backend.createAccount(username, password, profile).then(persistUnlock).then(function (account) {
        touchLastSeen({ type: "page", path: currentPath(), at: Date.now() });
        startBlockedWatch();
        startPresence();
        return account;
      });
    },

    signIn: function (username, password) {
      return backend.signIn(username, password).then(function (account) {
        if (account && account.profileComplete) {
          persistUnlock(account);
          touchLastSeen({ type: "page", path: currentPath(), at: Date.now() });
          startPresence();
        } else {
          profileNeeded = true;
        }
        return account;
      });
    },

    completeProfile: function (profile) {
      var run = backend.completeProfile
        ? backend.completeProfile(profile)
        : Promise.reject(fail("UNAVAILABLE", "Finish your account on the online site."));
      return run.then(persistUnlock).then(function (account) {
        profileNeeded = false;
        touchLastSeen({ type: "page", path: currentPath(), at: Date.now() });
        startBlockedWatch();
        startPresence();
        return account;
      });
    },

    signOut: function () {
      var done = stopPresence();
      stopBlockedWatch();
      accountBlocked = false;
      profileNeeded = false;
      clearUnlock();
      return Promise.resolve(done).then(function () {
        if (fbAuth) {
          return fbAuth.signOut().then(function () { fbUser = null; });
        }
        setSession(null);
      });
    },

    logActivity: function (payload) {
      if (!onlineMode() || !fbUser) return Promise.resolve();
      return writeActivity(payload);
    },

    requireSession: function () {
      // Chrome treats each file:// path as its own origin, so a game page
      // cannot read the launcher sign-in. Still start presence if this
      // origin has a Firebase session, but never bounce a local game back
      // to the launcher for a missing session.
      if (location.protocol === "file:") {
        var self = this;
        var go = function () {
          if (accountBlocked) return;
          if (self.isSignedIn()) {
            touchLastSeen();
            startBlockedWatch();
            startPresence();
          }
        };
        if (fbReady) go();
        else readyPromise.then(go);
        return true;
      }
      if (!onlineMode()) {
        if (this.isSignedIn()) return true;
        var url = launcherUrl();
        try { location.replace(url); } catch (e) { location.href = url; }
        return false;
      }
      if (fbReady) {
        if (accountBlocked) {
          var blockedUrl = launcherUrl() + (launcherUrl().indexOf("?") >= 0 ? "&" : "?") + "blocked=1";
          try { location.replace(blockedUrl); } catch (e) { location.href = blockedUrl; }
          return false;
        }
        if (this.isSignedIn()) {
          touchLastSeen();
          startBlockedWatch();
          startPresence();
          return true;
        }
        try { location.replace(gateUrl()); } catch (e) { location.href = gateUrl(); }
        return false;
      }
      try { document.documentElement.style.visibility = "hidden"; } catch (e) {}
      var self = this;
      readyPromise.then(function () {
        try { document.documentElement.style.visibility = ""; } catch (e) {}
        if (accountBlocked) {
          var blockedUrl = launcherUrl() + (launcherUrl().indexOf("?") >= 0 ? "&" : "?") + "blocked=1";
          try { location.replace(blockedUrl); } catch (e) { location.href = blockedUrl; }
        } else if (self.isSignedIn()) {
          touchLastSeen();
          startBlockedWatch();
          startPresence();
        } else {
          try { location.replace(gateUrl()); } catch (e) { location.href = gateUrl(); }
        }
      });
      return false;
    }
  };

  function markReady() {
    fbReady = true;
    readyResolve();
  }

  function startFirebase() {
    if (!onlineMode()) {
      backend = LocalBackend;
      markReady();
      return;
    }
    var base = scriptBase();
    var cfgUrl = base ? new URL("firebase-config.js", base).href : "firebase-config.js";
    var gstatic = "https://www.gstatic.com/firebasejs/" + FB_VERSION + "/";
    loadScript(cfgUrl).then(function () {
      var cfg = global.GG_FIREBASE_CONFIG;
      if (!cfg || !cfg.apiKey) throw new Error("Missing Firebase config");
      return loadScript(gstatic + "firebase-app-compat.js").then(function () {
        return loadScript(gstatic + "firebase-auth-compat.js");
      }).then(function () {
        return loadScript(gstatic + "firebase-firestore-compat.js");
      }).then(function () {
        return loadScript(gstatic + "firebase-database-compat.js").catch(function () {});
      }).then(function () { return cfg; });
    }).then(function (cfg) {
      if (!global.firebase) throw new Error("Firebase SDK failed to load");
      if (!cfg.databaseURL) cfg.databaseURL = "https://grok-games-hub-default-rtdb.firebaseio.com";
      fbApp = firebase.apps && firebase.apps.length ? firebase.apps[0] : firebase.initializeApp(cfg);
      fbAuth = firebase.auth();
      fbDb = firebase.firestore();
      try { fbRtdb = firebase.database ? firebase.database() : null; } catch (e) { fbRtdb = null; }
      backend = new FirebaseBackend();
      return new Promise(function (resolve) {
        fbAuth.onAuthStateChanged(function (user) {
          fbUser = user || null;
          try {
            var savedTheme = JSON.parse(localStorage.getItem("gg.shopTheme.v1") || "null");
            if (savedTheme && (!fbUser || savedTheme.uid !== fbUser.uid)) localStorage.removeItem("gg.shopTheme.v1");
            if (global.GrokSettings) global.GrokSettings.refreshTheme();
            if (global.GGTheme) global.GGTheme.setUser(fbUser ? fbUser.uid : null);
          } catch (e) {}
          if (!fbUser) {
            profileNeeded = false;
            if (getUnlock() && getUnlock().ok) {
              // Stale local unlock, or a dropped session.
              clearUnlock();
            }
            resolve();
            return;
          }
          var hub = onHubPage();
          var cachedU = getUnlock();
          var settled = false;
          var userNow = fbUser;
          var fallback = function () {
            if (settled) return;
            settled = true;
            if (!hub || (cachedU && cachedU.uid === userNow.uid && cachedU.profile)) {
              profileNeeded = false;
              keepGameSession(userNow);
              startBlockedWatch();
              startPresence();
            } else {
              profileNeeded = true;
              clearUnlock();
            }
            resolve();
          };
          var slow = setTimeout(fallback, 8000);
          fbDb.collection("users").doc(fbUser.uid).get().then(function (snap) {
            clearTimeout(slow);
            if (settled) return;
            settled = true;
            var data = snap.data() || {};
            if (data.blocked) {
              accountBlocked = true;
              profileNeeded = false;
              clearUnlock();
              resolve();
              return;
            }
            var prof = profileFromData(data);
            if (prof) {
              profileNeeded = false;
              persistUnlock({
                username: data.username || getLinkedUsername() || "player",
                uid: fbUser.uid,
                firstName: prof.firstName,
                lastInitial: prof.lastInitial,
                displayName: prof.displayName,
                profileComplete: true,
                at: Date.now()
              });
              startBlockedWatch();
              startPresence();
            } else if (!hub) {
              // finishing the profile is asked for on the hub; never gate a game page
              profileNeeded = false;
              keepGameSession(userNow);
              startBlockedWatch();
              startPresence();
            } else {
              // Existing session without the new-style profile must finish sign-up.
              profileNeeded = true;
              clearUnlock();
            }
            resolve();
          }).catch(function () {
            clearTimeout(slow);
            fallback();
          });
        });
      });
    }).then(markReady).catch(function (err) {
      console.warn("GrokAuth: online accounts unavailable", err && err.message ? err.message : err);
      if (location.protocol === "file:") {
        var hosted = "https://grok-games-v2.web.app/";
        try { location.replace(hosted); } catch (e) { location.href = hosted; }
        return;
      }
      backend = LocalBackend;
      sdkDown = true;
      // On the hub, do not keep an old unlock as a signed-in HTTPS session without Firebase.
      // A game page keeps playing on the cached session instead of bouncing to the gate.
      if (onHubPage() && getUnlock() && getUnlock().ok && !fbUser) clearUnlock();
      markReady();
    });
  }

  global.GrokAuth = GrokAuth;

  // ---------- GrokSettings (sound/music volume, theme color, mute message notifications) ----------
  (function initSettings() {
    var SETTINGS_KEY = "gg.settings.v1";
    var SHOP_THEME_KEY = "gg.shopTheme.v1";
    var DEFAULT_COLOR = "#dc2646";
    var DEFAULTS = { sfxVolume: 100, musicVolume: 100, themeColor: DEFAULT_COLOR, muteMessages: false };
    var listeners = [];
    var audioNodes = [];
    var mediaEls = typeof Set === "function" ? new Set() : null;
    var mediaBaseVol = typeof WeakMap === "function" ? new WeakMap() : null;
    var ctxBuses = typeof WeakMap === "function" ? new WeakMap() : null;

    function clamp(n, lo, hi) {
      n = Number(n);
      if (isNaN(n)) return hi;
      return Math.max(lo, Math.min(hi, Math.round(n)));
    }
    function validHex(c) {
      return typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c.trim()) ? c.trim().toLowerCase() : DEFAULT_COLOR;
    }
    function load() {
      try {
        var raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return { sfxVolume: DEFAULTS.sfxVolume, musicVolume: DEFAULTS.musicVolume, themeColor: DEFAULTS.themeColor, muteMessages: DEFAULTS.muteMessages };
        var p = JSON.parse(raw) || {};
        return {
          sfxVolume: clamp(p.sfxVolume !== undefined ? p.sfxVolume : DEFAULTS.sfxVolume, 0, 100),
          musicVolume: clamp(p.musicVolume !== undefined ? p.musicVolume : DEFAULTS.musicVolume, 0, 100),
          themeColor: DEFAULT_COLOR,
          muteMessages: !!p.muteMessages
        };
      } catch (e) {
        return { sfxVolume: DEFAULTS.sfxVolume, musicVolume: DEFAULTS.musicVolume, themeColor: DEFAULTS.themeColor, muteMessages: DEFAULTS.muteMessages };
      }
    }
    var state = load();

    // Only the XP Shop can select a theme color. Ignore colors saved by the old Settings picker.
    function purchasedTheme() {
      try {
        var t = JSON.parse(localStorage.getItem(SHOP_THEME_KEY) || "null");
        if (!t || !t.uid || !t.id || typeof t.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(t.color)) return DEFAULT_COLOR;
        var current = fbUser ? fbUser.uid : null;
        if (!current) {
          var u = getUnlock();
          current = u && u.uid;
        }
        if (current && current === t.uid) return global.GGTheme ? global.GGTheme.colorFor(t.id, t.color.toLowerCase()) : t.color.toLowerCase();
        return DEFAULT_COLOR;
      } catch (e) { return DEFAULT_COLOR; }
    }
    state.themeColor = purchasedTheme();

    function hexToRgb(hex) {
      var m = validHex(hex).slice(1);
      return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
    }
    function rgbToHex(r, g, b) {
      var f = function (x) { return Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0"); };
      return "#" + f(r) + f(g) + f(b);
    }
    function rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        var d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        else if (max === g) h = ((b - r) / d + 2) / 6;
        else h = ((r - g) / d + 4) / 6;
      }
      return [h * 360, s, l];
    }
    function hslToRgb(h, s, l) {
      h = ((h % 360) + 360) % 360 / 360;
      s = Math.max(0, Math.min(1, s));
      l = Math.max(0, Math.min(1, l));
      if (s === 0) { var v = l * 255; return [v, v, v]; }
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      var hue = function (t) {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      return [hue(h + 1 / 3) * 255, hue(h) * 255, hue(h - 1 / 3) * 255];
    }
    function rgbStr(rgb) { return Math.round(rgb[0]) + "," + Math.round(rgb[1]) + "," + Math.round(rgb[2]); }

    var THEME_VARS = [
      "--ggt-bg", "--ggt-bg-rgb", "--ggt-panel-a", "--ggt-panel-b", "--ggt-panel-solid", "--ggt-panel-solid-rgb",
      "--ggt-sub", "--ggt-sub-rgb", "--ggt-surface", "--ggt-hover", "--ggt-input", "--ggt-box-glow",
      "--ggt-accent", "--ggt-accent-rgb", "--ggt-accent-deep", "--ggt-accent-soft", "--ggt-accent-soft-rgb",
      "--ggt-accent-tint", "--ggt-pink", "--ggt-pink-rgb", "--ggt-muted", "--ggt-ink"
    ];

    function applyTheme(hex) {
      if (global.GGTheme) { global.GGTheme.apply(hex); return; }
      var root = document.documentElement;
      if (!root) return;
      hex = validHex(hex);
      var fp = document.getElementById("gg-first-paint");
      var meta = document.querySelector('meta[name="theme-color"]');
      if (hex === DEFAULT_COLOR) {
        for (var i = 0; i < THEME_VARS.length; i++) root.style.removeProperty(THEME_VARS[i]);
        if (fp) fp.textContent = fp.textContent.replace(/background:#[0-9a-fA-F]{6} !important;/, "background:#100608 !important;");
        if (meta) meta.setAttribute("content", "#100608");
        return;
      }
      var rgb = hexToRgb(hex);
      var hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
      var h = hsl[0], s = Math.max(0.35, hsl[1]);
      var accL = Math.max(0.42, Math.min(0.58, hsl[2]));
      var accRgb = hslToRgb(h, s, accL);
      var deepRgb = hslToRgb(h, Math.min(1, s * 1.05), Math.max(0.30, accL - 0.11));
      var pinkRgb = hslToRgb(h + 8, Math.min(1, s * 1.08), Math.min(0.68, accL + 0.08));
      var softRgb = hslToRgb(h + 4, Math.min(1, s * 0.95), 0.72);
      var tintRgb = hslToRgb(h, Math.min(0.85, s * 0.7), 0.90);
      var bgRgb = hslToRgb(h, Math.min(0.48, s * 0.55), 0.05);
      var panARgb = hslToRgb(h, Math.min(0.52, s * 0.58), 0.13);
      var panBRgb = hslToRgb(h, Math.min(0.44, s * 0.5), 0.07);
      var solidRgb = hslToRgb(h, Math.min(0.46, s * 0.52), 0.09);
      var subRgb = hslToRgb(h, Math.min(0.46, s * 0.52), 0.11);
      var surfRgb = hslToRgb(h, Math.min(0.44, s * 0.5), 0.10);
      var hovRgb = hslToRgb(h, Math.min(0.52, s * 0.58), 0.20);
      var inpRgb = hslToRgb(h, Math.min(0.42, s * 0.48), 0.08);
      var glowRgb = hslToRgb(h, Math.min(0.55, s * 0.62), 0.15);
      var mutRgb = hslToRgb(h, Math.min(0.22, s * 0.25), 0.80);

      var bgHex = rgbToHex(bgRgb[0], bgRgb[1], bgRgb[2]);
      var map = {
        "--ggt-bg": bgHex,
        "--ggt-bg-rgb": rgbStr(bgRgb),
        "--ggt-panel-a": rgbToHex(panARgb[0], panARgb[1], panARgb[2]),
        "--ggt-panel-b": rgbToHex(panBRgb[0], panBRgb[1], panBRgb[2]),
        "--ggt-panel-solid": rgbToHex(solidRgb[0], solidRgb[1], solidRgb[2]),
        "--ggt-panel-solid-rgb": rgbStr(solidRgb),
        "--ggt-sub": rgbToHex(subRgb[0], subRgb[1], subRgb[2]),
        "--ggt-sub-rgb": rgbStr(subRgb),
        "--ggt-surface": rgbToHex(surfRgb[0], surfRgb[1], surfRgb[2]),
        "--ggt-hover": rgbToHex(hovRgb[0], hovRgb[1], hovRgb[2]),
        "--ggt-input": rgbToHex(inpRgb[0], inpRgb[1], inpRgb[2]),
        "--ggt-box-glow": rgbToHex(glowRgb[0], glowRgb[1], glowRgb[2]),
        "--ggt-accent": rgbToHex(accRgb[0], accRgb[1], accRgb[2]),
        "--ggt-accent-rgb": rgbStr(accRgb),
        "--ggt-accent-deep": rgbToHex(deepRgb[0], deepRgb[1], deepRgb[2]),
        "--ggt-accent-soft": rgbToHex(softRgb[0], softRgb[1], softRgb[2]),
        "--ggt-accent-soft-rgb": rgbStr(softRgb),
        "--ggt-accent-tint": rgbToHex(tintRgb[0], tintRgb[1], tintRgb[2]),
        "--ggt-pink": rgbToHex(pinkRgb[0], pinkRgb[1], pinkRgb[2]),
        "--ggt-pink-rgb": rgbStr(pinkRgb),
        "--ggt-muted": rgbToHex(mutRgb[0], mutRgb[1], mutRgb[2]),
        "--ggt-ink": "#f8fafc"
      };
      Object.keys(map).forEach(function (k) { root.style.setProperty(k, map[k]); });
      if (fp) fp.textContent = fp.textContent.replace(/background:#[0-9a-fA-F]{6} !important;/, "background:" + bgHex + " !important;");
      if (meta) meta.setAttribute("content", bgHex);
    }

    function applyAudio() {
      var sfx = state.sfxVolume / 100;
      var mus = state.musicVolume / 100;
      for (var i = audioNodes.length - 1; i >= 0; i--) {
        var entry = audioNodes[i];
        try {
          if (!entry.ctx || entry.ctx.state === "closed") { audioNodes.splice(i, 1); continue; }
          entry.sfx.gain.value = sfx;
          entry.music.gain.value = mus;
        } catch (e) {}
      }
      if (mediaEls) {
        mediaEls.forEach(function (el) {
          try {
            var base = mediaBaseVol && mediaBaseVol.has(el) ? mediaBaseVol.get(el) : 1;
            var factor = el.loop ? mus : sfx;
            el.volume = Math.max(0, Math.min(1, base * factor));
          } catch (e) {}
        });
      }
    }

    function installAudioHooks() {
      if (global.__ggAudioHooked) return;
      global.__ggAudioHooked = true;
      try {
        if (global.AudioNode && global.AudioNode.prototype && global.AudioNode.prototype.connect) {
          var origConnect = global.AudioNode.prototype.connect;
          global.AudioNode.prototype.connect = function (dest) {
            try {
              var ctx = this.context;
              if (ctx && dest === ctx.destination && !this.__ggMasterGain && ctxBuses && typeof ctx.createGain === "function") {
                var bus = ctxBuses.get(ctx);
                if (!bus) {
                  var sfxG = ctx.createGain();
                  var musG = ctx.createGain();
                  sfxG.__ggMasterGain = true;
                  musG.__ggMasterGain = true;
                  sfxG.gain.value = state.sfxVolume / 100;
                  musG.gain.value = state.musicVolume / 100;
                  origConnect.call(sfxG, ctx.destination);
                  origConnect.call(musG, ctx.destination);
                  bus = { ctx: ctx, sfx: sfxG, music: musG };
                  ctxBuses.set(ctx, bus);
                  audioNodes.push(bus);
                }
                var isMusic = this.__ggAudioKind === "music" || (this.mediaElement && this.mediaElement.loop);
                var args = Array.prototype.slice.call(arguments, 1);
                args.unshift(isMusic ? bus.music : bus.sfx);
                return origConnect.apply(this, args);
              }
            } catch (e) {}
            return origConnect.apply(this, arguments);
          };
        }
      } catch (e) {}
      try {
        if (global.HTMLMediaElement && global.HTMLMediaElement.prototype && global.HTMLMediaElement.prototype.play) {
          var origPlay = global.HTMLMediaElement.prototype.play;
          global.HTMLMediaElement.prototype.play = function () {
            try {
              if (mediaEls && !mediaEls.has(this)) {
                if (mediaBaseVol) mediaBaseVol.set(this, typeof this.volume === "number" ? this.volume : 1);
                mediaEls.add(this);
              }
              var base = mediaBaseVol && mediaBaseVol.has(this) ? mediaBaseVol.get(this) : 1;
              var factor = this.loop ? (state.musicVolume / 100) : (state.sfxVolume / 100);
              this.volume = Math.max(0, Math.min(1, base * factor));
            } catch (e) {}
            return origPlay.apply(this, arguments);
          };
        }
      } catch (e) {}
    }

    function applyMuteMessages() {
      if (!state.muteMessages) return;
      try {
        if (presenceState && presenceState.alertQueue) {
          presenceState.alertQueue = presenceState.alertQueue.filter(function (it) { return !it || it.kind !== "message"; });
        }
        var cur = document.getElementById("gg-owner-alert");
        if (cur && /^msg:/.test(cur.getAttribute("data-alert-id") || "")) {
          hideOwnerAlert();
          flushAlertQueue();
        }
      } catch (e) {}
    }

    function applyAll() {
      state.themeColor = purchasedTheme();
      applyTheme(state.themeColor);
      applyAudio();
      applyMuteMessages();
    }

    var testCtx = null;
    function getTestCtx() {
      if (!testCtx) {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        testCtx = new AC();
      }
      if (testCtx.state === "suspended") { try { testCtx.resume(); } catch (e) {} }
      return testCtx;
    }

    function testSound() {
      try {
        var ctx = getTestCtx();
        if (!ctx) return;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(990, now + 0.09);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      } catch (e) {}
    }

    function testMusic() {
      try {
        var ctx = getTestCtx();
        if (!ctx) return;
        var now = ctx.currentTime;
        var notes = [261.63, 329.63, 392.0, 523.25];
        var master = ctx.createGain();
        master.__ggAudioKind = "music";
        master.gain.setValueAtTime(0.16, now);
        master.connect(ctx.destination);
        notes.forEach(function (freq, idx) {
          var osc = ctx.createOscillator();
          var g = ctx.createGain();
          var t = now + idx * 0.11;
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.35, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
          osc.connect(g);
          g.connect(master);
          osc.start(t);
          osc.stop(t + 0.38);
        });
      } catch (e) {}
    }

    function notify() {
      var snap = { sfxVolume: state.sfxVolume, musicVolume: state.musicVolume, themeColor: state.themeColor, muteMessages: state.muteMessages };
      for (var i = 0; i < listeners.length; i++) {
        try { listeners[i](snap); } catch (e) {}
      }
    }

    installAudioHooks();
    applyAll();

    global.addEventListener("storage", function (ev) {
      if (ev && (ev.key === SETTINGS_KEY || ev.key === SHOP_THEME_KEY || ev.key === UNLOCK_KEY || ev.key === null)) {
        if (ev.key === SETTINGS_KEY || ev.key === null) state = load();
        applyAll();
        notify();
      }
    });

    var api = {
      DEFAULTS: DEFAULTS,
      get: function () {
        return { sfxVolume: state.sfxVolume, musicVolume: state.musicVolume, themeColor: state.themeColor, muteMessages: state.muteMessages };
      },
      set: function (patch) {
        patch = patch || {};
        if (patch.sfxVolume !== undefined) state.sfxVolume = clamp(patch.sfxVolume, 0, 100);
        if (patch.musicVolume !== undefined) state.musicVolume = clamp(patch.musicVolume, 0, 100);
        if (patch.muteMessages !== undefined) state.muteMessages = !!patch.muteMessages;
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state)); } catch (e) {}
        applyAll();
        notify();
        return api.get();
      },
      syncShopTheme: function (userId, item) {
        try {
          var previous = JSON.parse(localStorage.getItem(SHOP_THEME_KEY) || "null");
          if (userId && item && item.id && /^#[0-9a-fA-F]{6}$/.test(item.color || "")) {
            var value = JSON.stringify({ uid: userId, id: item.id, color: item.color.toLowerCase() });
            if (localStorage.getItem(SHOP_THEME_KEY) !== value) localStorage.setItem(SHOP_THEME_KEY, value);
          } else if (previous && (!userId || previous.uid === userId)) {
            localStorage.removeItem(SHOP_THEME_KEY);
          }
        } catch (e) {}
        applyAll();
        notify();
      },
      refreshTheme: function () { applyAll(); notify(); },
      onChange: function (fn) {
        if (typeof fn !== "function") return function () {};
        listeners.push(fn);
        return function () { listeners = listeners.filter(function (f) { return f !== fn; }); };
      },
      testSound: testSound,
      testMusic: testMusic
    };
    global.GrokSettings = api;
    GrokAuth.settings = api;
  })();

  startFirebase();
})(typeof window !== "undefined" ? window : this);

/* v2 -> v3 notice (v2.3.4): on every grok-games-v2 page load, hub and games; never on v3. No stored dismissal. */
(function () {
  try {
    var h = location.hostname;
    if (h.indexOf("grok-games-v3") === 0) return;
    if (!(h.indexOf("grok-games-v2") === 0 || h === "jamesgregory5-svg.github.io" || h === "grok-games-hub.web.app" || h === "grok-games-hub.firebaseapp.com")) return;
    if (window.top !== window.self) return;
  } catch (e) { return; }
  function show() {
    if (document.getElementById("v3-pop") || !document.body) return;
    var st = document.createElement("style");
    st.textContent = "#v3-pop[hidden]{display:none!important}";
    document.head.appendChild(st);
    var pop = document.createElement("div");
    pop.id = "v3-pop";
    pop.setAttribute("style", "position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px");
    pop.innerHTML =
      '<div role="dialog" aria-modal="true" aria-labelledby="v3-pop-t" style="position:relative;width:min(440px,100%);max-height:92vh;overflow:auto;background:#0f1215;color:#f4f6f8;border:2px solid #4FC3F7;border-radius:4px;padding:28px 24px 20px;text-align:center;box-shadow:0 0 30px rgba(79,195,247,.35);font-family:Arial,\'Helvetica Neue\',Helvetica,sans-serif">' +
      '<span style="position:absolute;top:-2px;left:-2px;width:18px;height:18px;border:3px solid #4FC3F7;border-right:0;border-bottom:0"></span>' +
      '<span style="position:absolute;bottom:-2px;right:-2px;width:18px;height:18px;border:3px solid #4FC3F7;border-left:0;border-top:0"></span>' +
      '<h2 id="v3-pop-t" style="margin:0 0 8px;font-size:28px;font-weight:700;letter-spacing:-0.02em;color:#f4f6f8">Grok Games <span style="color:#4FC3F7">v3</span> is here</h2>' +
      '<p style="margin:0 0 14px;color:#c9ced4;font-size:15px">The newest version of Grok Games is live on the v3 site.</p>' +
      '<div style="text-align:left;background:#0a0c0e;border:1px solid #2a2f35;border-radius:4px;padding:10px 14px;margin:0 0 16px">' +
      '<div style="color:#4FC3F7;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px">What\'s new</div>' +
      '<ul style="margin:0;padding-left:18px;color:#c9ced4;font-size:13px;line-height:1.55">' +
      '<li><b style="color:#f4f6f8">2.4.70</b> New game: Plague Inc. Spread a custom pathogen across 43 countries, evolve transmissions, symptoms and abilities, pop DNA bubbles and beat the cure on Casual, Normal or Brutal</li>' +
      '<li><b style="color:#f4f6f8">2.4.68</b> Removed Last War and added breathing room in the Online list so avatar frames never get clipped</li>' +
      '<li><b style="color:#f4f6f8">2.4.67</b> Cleaned up and rebalanced Last War: dodgable zombies, readable road speed, breakable weapon barrels, fairer gates and boss HP</li>' +
      '<li><b style="color:#f4f6f8">2.4.66</b> Fixed Last War canvas scaling so the highway and squad sit dead center on high-DPI screens</li>' +
      '<li><b style="color:#f4f6f8">2.4.65</b> New game: Last War, a highway squad shooter with shootable math gates, weapon barrels, zombie hordes, stage bosses and gold upgrades</li>' +
      '<li><b style="color:#f4f6f8">2.4.64</b> Cleaned up Slither.io map clutter: clamped all death loot inside the arena, capped food with 25s loot despawn, and balanced bot count and size</li>' +
      '<li><b style="color:#f4f6f8">2.4.63</b> New game: Deeeep.io, a side view ocean food chain where you start as a Clownfish, eat other players and bots, and evolve up to Shark, Orca, Whale or Giant Squid</li>' +
      '<li><b style="color:#f4f6f8">2.4.62</b> New game: Hole.io with a shared online city arena, bots, 8 hole skins, 2 minute matches and Season XP</li>' +
      '<li><b style="color:#f4f6f8">2.4.61</b> Online players list and hub userbar now show custom avatar colors and frames and update live when changed</li>' +
      '<li><b style="color:#f4f6f8">2.4.60</b> Fixed Slither.io snake body jitter so every segment glides smoothly at full framerate</li>' +
      '<li><b style="color:#f4f6f8">2.4.59</b> Fixed Slither.io snake twitching and spinning when the cursor sits near the center of the screen</li>' +
      '<li><b style="color:#f4f6f8">2.4.58</b> City Sim Duel spin wheel now only shows your starter weapons and the ones you bought in the Shop</li>' +
      '<li><b style="color:#f4f6f8">2.4.57</b> City Sim weapons bought in the Shop now go straight to your weapon wheel and unowned ones stay hidden</li>' +
      '<li><b style="color:#f4f6f8">2.4.56</b> Faster boost sprint speed in Slither.io</li>' +
      '<li><b style="color:#f4f6f8">2.4.55</b> Slither.io now auto-joins everyone into one shared arena and shows who is currently playing</li>' +
      '<li><b style="color:#f4f6f8">2.4.54</b> Slither.io leaderboard is now a compact vertical top 5 with your rank</li>' +
      '<li><b style="color:#f4f6f8">2.4.53</b> New game: Slither.io with a smooth solo and online arena, 10 skins, bots, leaderboard, minimap and Season XP</li>' +
      '<li><b style="color:#f4f6f8">2.4.52</b> Fixed the Boss tab closing right after opening</li>' +
      '<li><b style="color:#f4f6f8">2.4.51</b> Removed the crown from Hill.io</li>' +
      '<li><b style="color:#f4f6f8">2.4.50</b> Boss page now opens for Caleb C, and the Boss button only shows for the James G and Caleb C accounts</li>' +
      '<li><b style="color:#f4f6f8">2.4.49</b> Hill.io: dash moved to E and cleaned up bottom-left HUD</li>' +
      '<li><b style="color:#f4f6f8">2.4.48</b> Hill.io: fixed startup mesh position crash</li>' +
      '<li><b style="color:#f4f6f8">2.4.47</b> Hill.io: removed TEST label everywhere</li>' +
      '<li><b style="color:#f4f6f8">2.4.46</b> Hill.io: king crown and regicide bonus, map hazards and launch pads, power up crates, killstreaks, dash roll, and 3 new XP fighters Bjorn, Dr. Blight and Cleaver</li>' +
      '<li><b style="color:#f4f6f8">2.4.45</b> Hub and games no longer open inside a nav tab, and City Sim free for all invites now show a Join button</li>' +
      '<li><b style="color:#f4f6f8">2.4.44</b> Tank.io: every bullet that hits a bot now always does damage, including right after bots spawn and for players who are not the bot host</li>' +
      '<li><b style="color:#f4f6f8">2.4.43</b> Tank.io: easier to kill bots, levels up to 100 with bigger stat caps past 45, and Level 60 Apex classes. Sports Betting settles old open bets</li>' +
      '<li><b style="color:#f4f6f8">2.4.42</b> Casino Sports Betting now settles bets on games from earlier days, refreshes live scores every 30 seconds with a Refresh button and shows when it last updated</li>' +
      '<li><b style="color:#f4f6f8">2.4.41</b> Chess: clean SVG pieces, even board squares, bot difficulty levels, smooth piece moves, sounds and end of game banner. Cleaner Chess thumbnail, no hover tooltip on tiles, live Season XP in the top right badge</li>' +
      '<li><b style="color:#f4f6f8">2.4.40</b> New game: Multiplayer Chess with online matches, room codes, open tables, bot and local play, plus Season XP for wins</li>' +
      '<li><b style="color:#f4f6f8">2.4.39</b> Casino: the out of XP popup no longer offers a free rebuy, it says You are out of XP with Lobby and Back to Hub buttons</li>'
      '<li><b style="color:#f4f6f8">2.4.38</b> Removed the shared top bar from the Pong game page</li>'
      '<li><b style="color:#f4f6f8">2.4.37</b> City Sim: about half as many parked cars, plus 6 new XP unlock weapons: Tommy Gun, Sledgehammer, Akimbo Pistols, Burst Rifle, Chainsaw, Plasma Blaster</li>' +
      '<li><b style="color:#f4f6f8">2.4.36</b> Removed the How to earn XP banner that showed when opening a game</li>'
      '<li><b style="color:#f4f6f8">2.4.35</b> Top nav pages now open as full screen themed pages under the top bar with a smooth fade and slide transition</li>'
      '<li><b style="color:#f4f6f8">2.4.34</b> The bottom game row arrows and arrow keys now glide smoothly, and Caleb has full Boss access including blocking</li>'
      '<li><b style="color:#f4f6f8">2.4.33</b> The Boss tab on the hub now only shows for James G and Caleb C</li>'
      '<li><b style="color:#f4f6f8">2.4.32</b> Console Dashboard: game tiles sit at the bottom of the screen with no overlap, and the top bar XP badge shows your real Season XP</li>'
      '<li><b style="color:#f4f6f8">2.4.31</b> Cleaner Console Dashboard: one line top bar, online panel moved to the Online tab, hero and tiles fit one screen, readable Play and XP badge, and a picture for every game</li>'
      '<li><b style="color:#f4f6f8">2.4.30</b> Unlock Hill.io fighters and City Sim weapons with XP, from the Shop or right in each game</li>'
      '<li><b style="color:#f4f6f8">2.4.29</b> XP Shop: spend Season XP on name colors, titles, hub accents and cosmetics for Casino, Tank.io, Hill.io, City Sim and Tour Sim</li>'
      '<li><b style="color:#f4f6f8">2.4.28</b> Hub gets a Console Dashboard layout: floating top bar, big game spotlight with Play, and a scrollable row of game tiles</li>'
      '<li><b style="color:#f4f6f8">2.4.27</b> Casino cleanup: removed the floating XP to spend banner, darker high contrast result and log boxes, brighter header text and a slimmer table rim</li>'
      '<li><b style="color:#f4f6f8">2.4.26</b> Casino overhaul: new luxury look, Casino Floor with game cards and live poker table counts, Crash, Plinko and Mines, quick bet buttons, daily free spin, big win ticker, sound effects, and poker timer bar, hand strength and Top up</li>'
      '<li><b style="color:#f4f6f8">2.4.25</b> Unified XP: live XP pill and +XP pop-ups everywhere, live Season leaderboard, Ways to earn XP board, and Casino is all XP with no fake-money toggle</li>' +
      '<li><b style="color:#f4f6f8">2.4.24</b> Hill.io: cleaner start screen with big Play vs CPUs and Play Online buttons at the top, a Fight button at the bottom and Enter to start</li>' +
      '<li><b style="color:#f4f6f8">2.4.23</b> Hill.io: 3 new fighters, Q special moves, random maps, faster kills, snappier online hits and a cleaner lobby</li>' +
      '<li><b style="color:#f4f6f8">2.4.22</b> Tank.io: bots are easier with slower aim, slower reactions, less firing and slower upgrades</li>' +
      '<li><b style="color:#f4f6f8">2.4.21</b> City Sim: one gold Hellcat parked on each map, Jamal gets 2.5x speed in it</li>' +
      '<li><b style="color:#f4f6f8">2.4.20</b> Casino XP wins and losses now change your Season XP leaderboard total</li>' +
      '<li><b style="color:#f4f6f8">2.4.19</b> All blue: Tank.io, Hill.io and Casino theme accents are now light blue too</li>' +
      '<li><b style="color:#f4f6f8">2.4.18</b> New look: the orange theme accents are now light blue. Pages now update themselves automatically when a new version is out</li>' +
      '<li><b style="color:#f4f6f8">2.4.17</b> City Sim: traffic signal lights and poles removed for less lag, cars now drive through intersections</li>' +
      '<li><b style="color:#f4f6f8">2.4.16</b> City Sim: less lag, city buildings and props now draw in fewer batches</li>' +
      '<li><b style="color:#f4f6f8">2.4.15</b> Hill.io: online multiplayer with invites, quick match, host start and CPU fill</li>' +
      '<li><b style="color:#f4f6f8">2.4.14</b> Hill.io: win screen with Play again and Character select, smarter CPUs, easier mouse look with sensitivity slider</li>' +
      '<li><b style="color:#f4f6f8">2.4.13</b> Casino poker chat: regular swears are no longer starred out</li>' +
      '<li><b style="color:#f4f6f8">2.4.12</b> Casino multiplayer poker: send short chat messages (up to 60 characters) that pop up as speech bubbles by your seat</li>' +
      '<li><b style="color:#f4f6f8">2.4.11</b> Hill.io: removed Chef Chop moustache and seated his chef hat on his head</li>' +
      '<li><b style="color:#f4f6f8">2.4.10</b> Hill.io: new rigged characters with weapons, 3D select screen, capture bar win, smoother attacks and traps</li>' +
      '<li><b style="color:#f4f6f8">2.4.7</b> Hill.io: removed flowers and pointy grass tufts</li>' +
      '<li><b style="color:#f4f6f8">2.4.6</b> Hill.io: better-looking arena with a grass hill, castle wall and cobblestones</li>' +
      '<li><b style="color:#f4f6f8">2.4.5</b> Hill.io (TEST): gory cartoon king of the hill vs bots</li>' +
      '<li><b style="color:#f4f6f8">2.4.3</b> Tank.io party invites replace join codes; older versions link to v3</li>' +
      '<li><b style="color:#f4f6f8">2.4.2</b> Tank.io points-to-spend badge, Casino XP-to-spend display, Copilot tile</li>' +
      '<li><b style="color:#f4f6f8">2.4.1</b> Tank.io lobby, party codes, new visuals and easier controls</li>' +
      '<li><b style="color:#f4f6f8">2.4.0</b> New game: Tank.io, a multiplayer tank arena</li>' +
      '<li><b style="color:#f4f6f8">2.3.3</b> Casino is XP only, with a fake money toggle only in multiplayer poker</li>' +
      '<li><b style="color:#f4f6f8">2.3.2</b> Player prop bets in Live Sports Betting</li>' +
      '<li><b style="color:#f4f6f8">2.3.0</b> Live Sports Betting in the Casino</li>' +
      '<li><b style="color:#f4f6f8">2.2.x</b> New black and orange hub look</li>' +
      '</ul></div>' +
      '<a id="v3-go" href="https://grok-games-v3.web.app/" style="display:block;background:#4FC3F7;color:#0a0c0e;text-decoration:none;font-size:22px;font-weight:700;padding:16px 20px;border-radius:4px;letter-spacing:.02em">Go to v3</a>' +
      '<button id="v3-stay" type="button" style="margin-top:14px;background:none;border:0;color:#a4abb3;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer">Stay on v2</button>' +
      '</div>';
    document.body.appendChild(pop);
    document.getElementById("v3-stay").addEventListener("click", function () { pop.hidden = true; });
  }
  if (document.body) show();
  else document.addEventListener("DOMContentLoaded", show);
})();

  // v2.4.18: auto update. Poll /version.json and reload when a newer hub build is live.
  (function () {
    var LOADED = "2.4.147";
    if (location.protocol === "file:" || !window.fetch) return;
    var base = "/";
    try {
      var sc = document.querySelector('script[src*="auth.js"]');
      if (sc) base = new URL(sc.src, location.href).pathname.replace(/auth\.js.*$/, "");
    } catch (e) {}
    var pendingSince = 0, reloading = false;
    function isGame() { return /\/games\//.test(location.pathname) && !/\/games\/(friends|messages|feed|leaderboard|pass|spectate)\//.test(location.pathname); }
    function inMatch() {
      if (!isGame()) return false;
      try { if (typeof window.GG_IN_MATCH === "boolean") return window.GG_IN_MATCH; } catch (e) {}
      return true;
    }
    function doReload() {
      if (reloading) return;
      reloading = true;
      try { location.reload(); } catch (e) {}
    }
    function consider() {
      if (!pendingSince) return;
      if (document.visibilityState === "hidden" || !inMatch() || Date.now() - pendingSince >= 120000) doReload();
    }
    function check() {
      fetch(base + "version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !j.build) return;
        if (String(j.build) !== LOADED) { if (!pendingSince) pendingSince = Date.now(); consider(); }
        else pendingSince = 0;
      }).catch(function () {});
    }
    setInterval(function () { check(); consider(); }, 60000);
    setInterval(consider, 15000);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") consider(); else check(); });
    setTimeout(check, 5000);
  })();

  // ---- v2.4.25: unified XP pill, +/-XP toasts, per-game "How to earn XP" strip ----
  (function () {
    if (window.__ggXpUi) return;
    window.__ggXpUi = true;
    var path = location.pathname || "";
    if (/\/boss(\/|$)/.test(path)) return;
    var gameM = path.match(/\/games\/([^/]+)/);
    var game = gameM ? gameM[1] : null;
    var STRIPS = {
      "city-sim": "How to earn XP: win an online duel +50. Plus 25 for 2 minutes of play each day.",
      "hillio": "How to earn XP: win an online match +50. Plus 25 for 2 minutes of play each day.",
      "tour-sim": "How to earn XP: finish an online round +50. Plus 25 for 2 minutes of play each day.",
      "tankio": "How to earn XP: score / 150 per life, up to 100 per life and 400 per day. Plus 25 for 2 minutes of play each day.",
      "casino": "How to earn XP: bet your Season XP. Wins add XP and losses subtract XP on the Season leaderboard. Plus 25 for 2 minutes of play each day.",
      "pong": "How to earn XP: 25 for 2 minutes of play each day.",
      "grok-snake": "How to earn XP: 25 for 2 minutes of play each day.",
      "2048": "How to earn XP: 25 for 2 minutes of play each day.",
      "grok-blast": "How to earn XP: 25 for 2 minutes of play each day.",
      "grok-asylum": "How to earn XP: 25 for 2 minutes of play each day.",
      "mlb-gm": "How to earn XP: 25 for 2 minutes of play each day.",
      "feed": "How to earn XP: 25 for 2 minutes of play each day."
    };
    var css = "#gg-xp-pill{position:fixed;right:10px;bottom:10px;z-index:2147482000;display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(10,12,14,.88);border:1.5px solid #4FC3F7;color:#f4f6f8;font:700 13px Arial,Helvetica,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.45);pointer-events:none;letter-spacing:.02em}"
      + "#gg-xp-pill b{color:#4FC3F7;font-size:14px}"
      + "#gg-xp-toasts{position:fixed;right:10px;bottom:44px;z-index:2147482000;display:flex;flex-direction:column-reverse;gap:4px;pointer-events:none;align-items:flex-end}"
      + ".gg-xp-toast{padding:3px 10px;border-radius:999px;background:rgba(10,12,14,.9);font:800 13px Arial,Helvetica,sans-serif;animation:ggXpUp 2.2s ease-out forwards}"
      + ".gg-xp-toast.up{color:#7ee0a8;border:1px solid rgba(126,224,168,.6)}.gg-xp-toast.down{color:#ff8a8a;border:1px solid rgba(255,138,138,.6)}"
      + "@keyframes ggXpUp{0%{opacity:0;transform:translateY(8px)}12%{opacity:1;transform:translateY(0)}75%{opacity:1}100%{opacity:0;transform:translateY(-18px)}}"
      + "#gg-xp-strip{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:2147481500;max-width:min(92vw,640px);padding:4px 30px 4px 12px;border-radius:999px;background:rgba(10,12,14,.86);border:1px solid rgba(79,195,247,.7);color:#e1f5fe;font:600 12px Arial,Helvetica,sans-serif;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.4)}"
      + "#gg-xp-strip button{position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:0;color:#4FC3F7;font:700 14px Arial;cursor:pointer;padding:0 4px}"
      + "body.gg-casino-play #gg-xp-strip{display:none}";
    function addCss() { if (document.getElementById("gg-xp-css")) return; var st = document.createElement("style"); st.id = "gg-xp-css"; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
    function strip() {
      if (!game || !STRIPS[game] || document.getElementById("gg-xp-strip")) return;
      try { if (sessionStorage.getItem("gg-xp-strip-" + game)) return; } catch (e) {}
      var d = document.createElement("div"); d.id = "gg-xp-strip";
      var t = document.createElement("span"); t.textContent = STRIPS[game]; d.appendChild(t);
      var x = document.createElement("button"); x.type = "button"; x.textContent = "\u00d7"; x.setAttribute("aria-label", "Hide");
      x.addEventListener("click", function () { try { sessionStorage.setItem("gg-xp-strip-" + game, "1"); } catch (e) {} d.remove(); });
      d.appendChild(x); document.body.appendChild(d);
      if (game === "casino") setInterval(function () { document.body.classList.toggle("gg-casino-play", !!document.querySelector("header.casino-bar")); }, 1000);
    }
    var pill = null, toasts = null, last = null, passXp = null, adj = 0, season = null, started = false, pendT = null, pendSum = 0;
    function balance() { return Math.max(0, Math.floor((passXp || 0) + (adj || 0))); }
    function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
    function toast(d) {
      if (!toasts) return;
      var el = document.createElement("div");
      el.className = "gg-xp-toast " + (d > 0 ? "up" : "down");
      el.textContent = (d > 0 ? "+" : "-") + fmt(Math.abs(d)) + " XP";
      toasts.appendChild(el);
      setTimeout(function () { el.remove(); }, 2300);
      while (toasts.children.length > 3) toasts.firstChild.remove();
    }
    function update() {
      if (passXp === null || !pill) return;
      var b = balance();
      pill.querySelector("b").textContent = fmt(b);
      if (last !== null && b !== last) {
        pendSum += b - last;
        clearTimeout(pendT);
        pendT = setTimeout(function () { if (pendSum) toast(pendSum); pendSum = 0; }, 350);
        try { window.dispatchEvent(new CustomEvent("gg-xp-change", { detail: { xp: b, delta: b - last } })); } catch (e) {}
      }
      last = b;
    }
    function start(GA) {
      if (started) return;
      var uid = GA.currentUid && GA.currentUid();
      var fdb = GA.firestore && GA.firestore();
      if (!uid || !fdb) return;
      started = true;
      addCss();
      pill = document.createElement("div"); pill.id = "gg-xp-pill";
      var lab = document.createElement("span"); lab.textContent = "XP"; pill.appendChild(lab);
      pill.appendChild(document.createElement("b"));
      toasts = document.createElement("div"); toasts.id = "gg-xp-toasts";
      document.body.appendChild(pill); document.body.appendChild(toasts);
      fdb.collection("pass").doc(uid).onSnapshot(function (s) {
        var p = s.exists ? s.data() : null;
        season = GA.etSeason();
        passXp = p ? (p.season === season ? (Number(p.xp) || 0) : 0) : 0;
        update();
      }, function () {});
      if (window.firebase && firebase.database && firebase.apps.length && firebase.app().options.databaseURL) {
        try {
          firebase.database().ref("casinoplay/" + uid + "/adj").on("value", function (s) { adj = Number(s.val()) || 0; update(); }, function () {});
        } catch (e) {}
      }
      // v2.4.36: per-game How to earn XP strip removed
    }
    function boot() {
      var GA = window.GrokAuth;
      addCss();
      if (!GA || !GA.whenReady) return;
      GA.whenReady().then(function () {
        start(GA);
        if (!started) { var n = 0, iv = setInterval(function () { start(GA); if (started || ++n > 40) clearInterval(iv); }, 1500); }
      });
    }
    if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);
  })();

/* v2.4.29: XP Shop helper. Loads /v2/shop.js (window.GrokShop) on every page that loads auth.js, except Boss. */
(function () {
  try {
    if (/\/boss(\/|$)/.test(location.pathname) || document.querySelector('script[src*="v2/shop.js"]')) return;
    var b = "", ss = document.getElementsByTagName("script");
    for (var i = 0; i < ss.length; i++) { var m = (ss[i].src || "").match(/^(.*\/)auth\.js(\?.*)?$/); if (m) { b = m[1]; break; } }
    if (!window.GGProgress && !document.querySelector('script[src*="v2/progress.js"]')) {
      var progressScript = document.createElement("script"); progressScript.src = b + "v2/progress.js?v=2.4.121";
      (document.head || document.documentElement).appendChild(progressScript);
    }
    var prem = document.createElement("script"); prem.src = b + "premium.js?v=2.4.147"; prem.defer = true;
    (document.head || document.documentElement).appendChild(prem);
    var s = document.createElement("script"); s.src = b + "v2/shop.js?v=2.4.140"; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
    if (/\/games\/[a-z0-9-]+(?:\/|$)/.test(location.pathname) && !document.querySelector('script[src*="v2/game-shop.js"]')) {
      var gameShop = document.createElement("script"); gameShop.src = b + "v2/game-shop.js?v=2.4.140";
      (document.head || document.documentElement).appendChild(gameShop);
    }
  } catch (e) {}
})();

  // ---- v2.4.79: site-wide Panic / Boss Key ----
  
  // ---- One-Time Terms & Conditions + Panic Key Notice (appears ONCE per browser) ----
  (function () {
    var KEY = "gg_terms_accepted_v1";
    try { if (localStorage.getItem(KEY) === "1") return; } catch (e) { return; }
    function showTerms() {
      if (document.getElementById("gg-terms-backdrop")) return;
      try { if (localStorage.getItem(KEY) === "1") return; } catch (e) {}
      var bd = document.createElement("div");
      bd.id = "gg-terms-backdrop";
      bd.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:rgba(7,10,16,0.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:18px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#e6edf3;";
      var card = document.createElement("div");
      card.style.cssText = "width:100%;max-width:600px;max-height:90vh;display:flex;flex-direction:column;background:#11161f;border:1px solid #263142;border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,0.65);overflow:hidden;";
      card.innerHTML =
        '<div style="padding:20px 24px 14px;border-bottom:1px solid #1f2937;">' +
          '<div style="font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#60a5fa;margin-bottom:4px;">One-Time Notice</div>' +
          '<h2 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">Grok Games — Terms &amp; Conditions</h2>' +
        '</div>' +
        '<div style="padding:18px 24px;overflow-y:auto;font-size:14px;line-height:1.58;color:#cbd5e1;">' +
          '<p style="margin:0 0 12px;">Welcome to <strong style="color:#fff;">Grok Games</strong>. Please read and accept these terms before continuing. <strong style="color:#fff;">This notice will only appear once.</strong></p>' +
          '<ul style="margin:0 0 14px;padding-left:20px;">' +
            '<li style="margin-bottom:8px;"><strong style="color:#fff;">Educational Coding Project:</strong> Grok Games is an independent, student-built educational coding and web-development project created for learning programming, game design, and software engineering.</li>' +
            '<li style="margin-bottom:8px;"><strong style="color:#fff;">No Affiliation:</strong> Grok Games is not affiliated with, endorsed by, sponsored by, or officially connected to any school district, company, organization, brand, or third-party service.</li>' +
            '<li style="margin-bottom:8px;"><strong style="color:#fff;">Not Meant to Cause Harm:</strong> This site is built purely for learning and entertainment and is not intended to cause any harm, disruption, or misuse. All in-game chips, coins, scores, and leaderboards are virtual and have no real-world monetary value.</li>' +
            '<li style="margin-bottom:8px;"><strong style="color:#fff;">Not Recommended During School:</strong> Playing Grok Games is not recommended during class or school hours. You are solely responsible for following your own school, workplace, and network rules and acceptable-use policies.</li>' +
            '<li style="margin-bottom:8px;"><strong style="color:#fff;">Respectful Use &amp; As-Is:</strong> Please use the site respectfully and do not try to exploit, spam, or disrupt other users. The project is provided "as is" with no guarantees of uptime or permanent data storage.</li>' +
          '</ul>' +
          '<div style="background:#0b1220;border:1px solid #1e3a5f;border-radius:10px;padding:12px 14px;margin-top:6px;">' +
            '<div style="font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#93c5fd;margin-bottom:4px;">Quick Exit (Panic Key)</div>' +
            '<div style="font-size:13px;color:#dbeafe;">Press the <kbd style="background:#1e293b;border:1px solid #475569;border-radius:4px;padding:1px 6px;font-weight:700;color:#fff;">.</kbd> (period) key anywhere outside a text box—or press <kbd style="background:#1e293b;border:1px solid #475569;border-radius:4px;padding:1px 6px;font-weight:700;color:#fff;">Shift</kbd> + <kbd style="background:#1e293b;border:1px solid #475569;border-radius:4px;padding:1px 6px;font-weight:700;color:#fff;">Esc</kbd> from anywhere—to immediately redirect this tab to CBSD ClassLink. Remember this shortcut now, because this screen will only show once.</div>' +
          '</div>' +
        '</div>' +
        '<div style="padding:14px 24px 18px;border-top:1px solid #1f2937;background:#0d121a;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">' +
          '<label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:14px;font-weight:600;color:#f1f5f9;user-select:none;">' +
            '<input id="gg-terms-check" type="checkbox" style="width:18px;height:18px;accent-color:#3b82f6;cursor:pointer;">' +
            '<span>I agree to the terms and conditions</span>' +
          '</label>' +
          '<button id="gg-terms-btn" type="button" disabled style="padding:10px 22px;border-radius:10px;border:none;font-size:14px;font-weight:700;background:#2563eb;color:#fff;cursor:not-allowed;opacity:.45;transition:opacity .15s,background .15s;">Continue</button>' +
        '</div>';
      bd.appendChild(card);
      document.body.appendChild(bd);
      var chk = document.getElementById("gg-terms-check");
      var btn = document.getElementById("gg-terms-btn");
      chk.addEventListener("change", function () {
        btn.disabled = !chk.checked;
        btn.style.opacity = chk.checked ? "1" : ".45";
        btn.style.cursor = chk.checked ? "pointer" : "not-allowed";
      });
      btn.addEventListener("click", function () {
        if (!chk.checked) return;
        try { localStorage.setItem(KEY, "1"); } catch (e) {}
        bd.remove();
      });
    }
    if (document.body) showTerms();
    else document.addEventListener("DOMContentLoaded", showTerms);
  })();

  // ---- Site-wide Panic Key (redirects straight to CBSD ClassLink) ----
  (function () {
    if (window.GGPanic) return;
    var PANIC_URL = "https://launchpad.classlink.com/cbsd";
    function go() {
      try {
        if (window.top && window.top !== window) {
          window.top.location.replace(PANIC_URL);
          return;
        }
      } catch (e) {}
      try { window.location.replace(PANIC_URL); } catch (e) { window.location.href = PANIC_URL; }
    }
    function isTyping(el) {
      if (!el) return false;
      var tag = (el.tagName || "").toUpperCase();
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
    }
    window.addEventListener("keydown", function (e) {
      var isShiftEsc = e.key === "Escape" && e.shiftKey;
      var isPeriod = (e.key === "." || e.code === "Period") && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
      if (isShiftEsc) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat) go();
        return;
      }
      if (isPeriod && !isTyping(document.activeElement)) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (!e.repeat) go();
      }
    }, true);
    window.GGPanic = { go: go, on: go, toggle: go, url: PANIC_URL };
  })();
