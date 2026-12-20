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
  var LOGIN_XP = 100; // no daily XP limit
  var passQueue = Promise.resolve();
  function awardXp(gain) {
    gain = Math.max(0, Math.floor(gain || 0));
    if (!fbDb || !fbUser || !fbDb.runTransaction) return Promise.resolve(null);
    var uid = fbUser.uid;
    passQueue = passQueue.then(function () {
      var ref = fbDb.collection("pass").doc(uid);
      var uref = fbDb.collection("users").doc(uid);
      return fbDb.runTransaction(function (tx) {
        return Promise.all([tx.get(ref), tx.get(uref)]).then(function (r) {
          var snap = r[0], u = r[1].exists ? r[1].data() : {};
          var name = u.username || presenceName();
          var d = etDay(), season = etSeason(), o = snap.exists ? snap.data() : null, n;
          if (!o) {
            var dx = (LOGIN_XP + gain);
            n = { name: name, season: season, day: d, days: 1, n: 1, best: 1, dayXp: dx, xp: dx, top: dx, updatedAt: Date.now() };
          } else if (d > o.day) {
            var same = season <= o.season;
            var streak = d === o.day + 1 ? o.n + 1 : 1;
            var dx2 = (LOGIN_XP + gain);
            var xp = same ? o.xp + dx2 : dx2;
            n = { name: name, season: same ? o.season : season, day: d, days: same ? o.days + 1 : 1, n: streak,
                  best: Math.max(o.best, streak), dayXp: dx2, xp: xp, top: Math.max(o.top, xp), updatedAt: Date.now() };
          } else {
            var dx3 = (o.dayXp + gain);
            if (dx3 === o.dayXp && o.name === name) return o;
            var xp3 = o.xp + (dx3 - o.dayXp);
            n = { name: name, season: o.season, day: o.day, days: o.days, n: o.n, best: o.best, dayXp: dx3, xp: xp3, top: Math.max(o.top, xp3), updatedAt: Date.now() };
          }
          tx.set(ref, n);
          return n;
        });
      }).then(function (n) {
        presenceState.pass = n;
        (presenceState.passSubs || []).forEach(function (cb) { try { cb(n); } catch (e) {} });
        return n;
      });
    }).catch(function (e) { try { console.warn("pass", e && e.message); } catch (x) {} return null; });
    return passQueue;
  }
  // 25 XP once per game per day after two minutes on a game page.
  function startPlayXp() {
    if (presenceState.playTimer) return;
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
    var LOADED = "2.4.79";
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
    var s = document.createElement("script"); s.src = b + "v2/shop.js?v=2.4.29"; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

  // ---- v2.4.79: site-wide Panic / Boss Key ----
  (function () {
    if (window.GGPanic) return;
    var inFrame = false; try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
    var active = false, saved = null, ov = null, cur = "bio";
    var MUTED = [];

    // Track Web Audio contexts so they can be suspended while hidden.
    var CTX = [], suspended = [];
    ["AudioContext", "webkitAudioContext"].forEach(function (k) {
      var Orig = window[k]; if (typeof Orig !== "function") return;
      try {
        var W = function () { var c = Reflect.construct(Orig, arguments, new.target || W); CTX.push(c); if (active) { try { if (c.state === "running") { suspended.push(c); c.suspend(); } } catch (e) {} } return c; };
        W.prototype = Orig.prototype; Object.setPrototypeOf(W, Orig);
        window[k] = W;
      } catch (e) {}
    });

    var ICON = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M7 2h12l7 7v21H7z" fill="#1a73e8"/><path d="M19 2l7 7h-7z" fill="#a8c7fa"/><path d="M11 14h11M11 18h11M11 22h7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>');
    var DOCI = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path d="M7 2h12l7 7v21H7z" fill="#1a73e8"/><path d="M19 2l7 7h-7z" fill="#a8c7fa"/><path d="M11 14h11M11 18h11M11 22h7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';

    var NOTES = {
      bio: { label: "Biology (Cellular Respiration & Mitosis)", title: "Biology Ch. 7 Study Notes", html:
        "<h1>Biology Ch. 7 — Cellular Respiration &amp; the Cell Cycle</h1>" +
        "<h3>1. Cellular Respiration</h3>" +
        "<p><b>Equation:</b> C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub> → 6CO<sub>2</sub> + 6H<sub>2</sub>O + ~36–38 ATP</p>" +
        "<ul><li><b>Glycolysis</b> — cytoplasm; glucose → 2 pyruvate; net <b>2 ATP</b> + 2 NADH; no oxygen needed (anaerobic)</li>" +
        "<li><b>Krebs (Citric Acid) Cycle</b> — mitochondrial matrix; pyruvate → CO<sub>2</sub>; makes 2 ATP, NADH, FADH<sub>2</sub></li>" +
        "<li><b>Electron Transport Chain</b> — inner mitochondrial membrane; O<sub>2</sub> is the final electron acceptor → H<sub>2</sub>O; makes ~32–34 ATP by chemiosmosis</li></ul>" +
        "<p><b>Fermentation:</b> happens when no O<sub>2</sub> is available. Lactic acid (muscles) or alcoholic (yeast → ethanol + CO<sub>2</sub>). Only 2 ATP total.</p>" +
        "<h3>2. Photosynthesis vs. Respiration</h3>" +
        "<p>Photosynthesis stores energy in glucose (chloroplast); respiration releases it (mitochondria). The products of one are the reactants of the other.</p>" +
        "<h3>3. Mitosis — PMAT</h3>" +
        "<ul><li><b>Prophase</b> — chromatin condenses into chromosomes, spindle forms, nuclear envelope breaks down</li>" +
        "<li><b>Metaphase</b> — chromosomes line up at the metaphase plate (middle)</li>" +
        "<li><b>Anaphase</b> — sister chromatids are pulled apart to opposite poles</li>" +
        "<li><b>Telophase</b> — nuclei re-form; followed by <b>cytokinesis</b> (cell splits in two)</li></ul>" +
        "<p><b>Interphase</b> (G1, S, G2): cell grows and copies its DNA. Result of mitosis: <b>2 identical diploid daughter cells</b>.</p>" +
        "<p><i>Quiz tip:</i> compare mitosis vs. meiosis — meiosis makes 4 haploid, genetically different cells.</p>" },
      hist: { label: "US History (Causes of the Civil War)", title: "US History - Causes of the Civil War", html:
        "<h1>US History — Causes of the Civil War</h1>" +
        "<h3>Long-term causes</h3>" +
        "<ul><li><b>Slavery</b> — the central conflict; the South's economy depended on enslaved labor, the North was industrializing</li>" +
        "<li><b>States' rights vs. federal power</b> — could states reject federal laws or leave the Union?</li>" +
        "<li><b>Sectionalism</b> — North, South, and West developed different economies and cultures</li></ul>" +
        "<h3>Key events (timeline)</h3>" +
        "<ul><li><b>1820</b> — Missouri Compromise: Missouri slave state, Maine free; 36°30′ line</li>" +
        "<li><b>1831</b> — Nat Turner's Rebellion; South tightens slave codes</li>" +
        "<li><b>1850</b> — Compromise of 1850 &amp; Fugitive Slave Act</li>" +
        "<li><b>1852</b> — <i>Uncle Tom's Cabin</i> by Harriet Beecher Stowe grows Northern opposition to slavery</li>" +
        "<li><b>1854</b> — Kansas-Nebraska Act (popular sovereignty) → “Bleeding Kansas”</li>" +
        "<li><b>1857</b> — Dred Scott decision: enslaved people are property, Missouri Compromise unconstitutional</li>" +
        "<li><b>1859</b> — John Brown's raid on Harpers Ferry</li>" +
        "<li><b>1860</b> — Lincoln elected; South Carolina secedes in December</li>" +
        "<li><b>1861</b> — Confederacy formed; Fort Sumter attacked (April 12) — war begins</li></ul>" +
        "<h3>Essay angle</h3><p>Thesis: Although economic and political differences divided the regions, the dispute over slavery was the fundamental cause of the Civil War.</p>" },
      alg: { label: "Algebra II (Quadratics & Logs)", title: "Algebra II - Quadratics & Logs Notes", html:
        "<h1>Algebra II — Quadratics &amp; Logarithms</h1>" +
        "<h3>1. Quadratic functions</h3>" +
        "<ul><li>Standard form: <b>y = ax² + bx + c</b>; vertex form: <b>y = a(x − h)² + k</b></li>" +
        "<li>Axis of symmetry: <b>x = −b / 2a</b></li>" +
        "<li>Quadratic formula: <b>x = (−b ± √(b² − 4ac)) / 2a</b></li>" +
        "<li>Discriminant <b>b² − 4ac</b>: &gt; 0 → 2 real roots; = 0 → 1 real root; &lt; 0 → 2 complex roots</li></ul>" +
        "<p><b>Example:</b> x² − 5x + 6 = 0 → (x − 2)(x − 3) = 0 → x = 2 or x = 3</p>" +
        "<h3>2. Logarithms</h3>" +
        "<ul><li><b>log<sub>b</sub>(x) = y</b> means <b>b<sup>y</sup> = x</b></li>" +
        "<li>Product: log(mn) = log m + log n</li>" +
        "<li>Quotient: log(m/n) = log m − log n</li>" +
        "<li>Power: log(m<sup>k</sup>) = k · log m</li>" +
        "<li>Change of base: log<sub>b</sub>(x) = log(x) / log(b)</li></ul>" +
        "<p><b>Example:</b> log<sub>2</sub>(32) = 5 because 2<sup>5</sup> = 32. Solve 3<sup>x</sup> = 20 → x = log 20 / log 3 ≈ 2.727</p>" +
        "<p><i>Remember:</i> logs and exponentials are inverses — use logs to “bring down” an exponent.</p>" },
      eng: { label: "English (Great Gatsby Essay Outline)", title: "English - Great Gatsby Essay Outline", html:
        "<h1>English — <i>The Great Gatsby</i> Essay Outline</h1>" +
        "<p><b>Prompt:</b> How does Fitzgerald use the green light as a symbol in <i>The Great Gatsby</i>?</p>" +
        "<h3>I. Introduction</h3>" +
        "<ul><li>Hook: Gatsby reaches toward a green light across the bay.</li>" +
        "<li>Context: 1920s, Long Island, the American Dream</li>" +
        "<li><b>Thesis:</b> Fitzgerald uses the green light to symbolize Gatsby's hope, the unattainable past, and the illusion of the American Dream.</li></ul>" +
        "<h3>II. Body Paragraph 1 — Hope and Daisy</h3>" +
        "<ul><li>The light sits at the end of Daisy's dock (Ch. 1)</li><li>Evidence quote + explanation</li></ul>" +
        "<h3>III. Body Paragraph 2 — The Past</h3>" +
        "<ul><li>“Can't repeat the past? Why of course you can!” (Ch. 6)</li><li>Gatsby tries to recreate five years ago</li></ul>" +
        "<h3>IV. Body Paragraph 3 — The American Dream</h3>" +
        "<ul><li>Closing lines: “boats against the current, borne back ceaselessly into the past” (Ch. 9)</li><li>Dream is always just out of reach</li></ul>" +
        "<h3>V. Conclusion</h3><ul><li>Restate thesis in new words; connect to today</li></ul>" }
    };
    var edits = {};
    try { edits = JSON.parse(localStorage.getItem("gg_panic_notes") || "{}") || {}; } catch (e) { edits = {}; }
    try { var cs = localStorage.getItem("gg_panic_subj"); if (cs && NOTES[cs]) cur = cs; } catch (e) {}

    var CSS = "#gg-panic{position:fixed;inset:0;z-index:2147483647;background:#f8f9fa;color:#202124;font:14px Arial,Helvetica,sans-serif;display:flex;flex-direction:column;overflow:hidden;text-align:left;line-height:1.5;cursor:auto}"
      + "#gg-panic *{box-sizing:border-box}"
      + "#gg-panic .gp-top{display:flex;align-items:flex-start;gap:10px;padding:8px 16px 2px;background:#fff}"
      + "#gg-panic .gp-meta{flex:1;min-width:0}"
      + "#gg-panic .gp-title{font-size:18px;color:#202124;padding:2px 6px;border-radius:4px;display:inline-block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
      + "#gg-panic .gp-menus{display:flex;gap:2px;margin-top:1px}"
      + "#gg-panic .gp-menus span{padding:3px 7px;border-radius:4px;font-size:14px;cursor:default}"
      + "#gg-panic .gp-menus span:hover,#gg-panic .gp-tb button:hover,#gg-panic .gp-tb select:hover{background:#e8eaed}"
      + "#gg-panic .gp-right{display:flex;align-items:center;gap:10px;padding-top:6px;color:#5f6368;font-size:13px}"
      + "#gg-panic .gp-share{background:#c2e7ff;color:#001d35;border-radius:18px;padding:7px 18px;font-weight:700}"
      + "#gg-panic .gp-tb{display:flex;align-items:center;gap:3px;margin:4px 16px 0;padding:4px 8px;background:#edf2fa;border-radius:24px;flex-wrap:wrap}"
      + "#gg-panic .gp-tb button{border:0;background:none;min-width:28px;height:28px;border-radius:4px;font:14px Arial,Helvetica,sans-serif;color:#444746;cursor:pointer;padding:0 6px}"
      + "#gg-panic .gp-tb select{border:0;background:transparent;height:28px;border-radius:4px;font:13px Arial,Helvetica,sans-serif;color:#444746;padding:0 4px;cursor:pointer;max-width:320px}"
      + "#gg-panic .gp-tb .sep{width:1px;height:20px;background:#c7c9cc;margin:0 5px}"
      + "#gg-panic .gp-scroll{flex:1;overflow:auto;padding:18px 12px 30px}"
      + "#gg-panic .gp-page{background:#fff;max-width:816px;min-height:1000px;margin:0 auto;padding:72px 84px;border:1px solid #dadce0;box-shadow:0 1px 3px rgba(60,64,67,.15);outline:none;font:15px/1.6 Arial,Helvetica,sans-serif;color:#202124;cursor:text}"
      + "#gg-panic .gp-page:focus{border-color:#c6dafc}"
      + "#gg-panic .gp-page h1{font-size:24px;font-weight:400;margin:0 0 14px}"
      + "#gg-panic .gp-page h3{font-size:17px;margin:18px 0 6px}"
      + "#gg-panic .gp-page p{margin:6px 0}"
      + "#gg-panic .gp-page ul{margin:4px 0 8px;padding-left:28px}"
      + "#gg-panic .gp-foot{display:flex;justify-content:space-between;padding:3px 16px;background:#fff;border-top:1px solid #e0e0e0;color:#5f6368;font-size:12px;user-select:none}"
      + "#gg-panic .gp-wc{cursor:default;padding:0 4px}"
      + "@media (max-width:700px){#gg-panic .gp-page{padding:28px 22px}}";

    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
    function build() {
      if (ov) return ov;
      if (!document.getElementById("gg-panic-css")) { var st = el("style"); st.id = "gg-panic-css"; st.textContent = CSS; (document.head || document.documentElement).appendChild(st); }
      ov = el("div"); ov.id = "gg-panic"; ov.setAttribute("aria-hidden", "true");
      var top = el("div", "gp-top");
      top.appendChild(el("div", "gp-ico", DOCI));
      var meta = el("div", "gp-meta");
      var ttl = el("div", "gp-title"); ttl.id = "gg-panic-title"; meta.appendChild(ttl);
      meta.appendChild(el("div", "gp-menus", "<span>File</span><span>Edit</span><span>View</span><span>Insert</span><span>Format</span><span>Tools</span><span>Help</span>"));
      top.appendChild(meta);
      top.appendChild(el("div", "gp-right", "<span>Saved to this device</span><span class=\"gp-share\">Share</span>"));
      ov.appendChild(top);
      var tb = el("div", "gp-tb");
      var sel = el("select"); sel.id = "gg-panic-subj"; sel.title = "Switch notes";
      Object.keys(NOTES).forEach(function (k) { var o = el("option"); o.value = k; o.textContent = NOTES[k].label; sel.appendChild(o); });
      sel.value = cur;
      sel.addEventListener("change", function () { setSubject(sel.value); });
      tb.appendChild(sel);
      tb.appendChild(el("span", "sep"));
      [["↶", "undo"], ["↷", "redo"], ["<b>B</b>", "bold"], ["<i>I</i>", "italic"], ["<u>U</u>", "underline"], ["• List", "insertUnorderedList"], ["1. List", "insertOrderedList"]].forEach(function (b) {
        var btn = el("button", "", b[0]); btn.type = "button"; btn.tabIndex = -1;
        btn.addEventListener("mousedown", function (e) { e.preventDefault(); try { document.execCommand(b[1]); } catch (x) {} saveEdit(); });
        tb.appendChild(btn);
      });
      ov.appendChild(tb);
      var scroll = el("div", "gp-scroll");
      var page = el("div", "gp-page"); page.id = "gg-panic-page"; page.contentEditable = "true"; page.spellcheck = false;
      scroll.appendChild(page); ov.appendChild(scroll);
      var foot = el("div", "gp-foot");
      foot.appendChild(el("span", "", "Class Notes"));
      var wc = el("span", "gp-wc", "Word count: 0"); wc.id = "gg-panic-wc";
      foot.appendChild(wc);
      ov.appendChild(foot);
      page.addEventListener("input", function () { saveEdit(); updateWC(); });
      // Double-click the word count to go back (typing never closes the notes).
      wc.addEventListener("dblclick", function (e) { e.preventDefault(); off(); });
      // Keep game/page shortcuts from reacting while hidden, but let typing work.
      ["keyup", "keypress"].forEach(function (t) { ov.addEventListener(t, function (e) { e.stopPropagation(); }); });
      ov.addEventListener("keydown", function (e) { if (!(e.shiftKey && e.key === "Escape") && !(e.altKey && e.code === "KeyP")) e.stopPropagation(); });
      return ov;
    }
    function pageEl() { return ov && ov.querySelector("#gg-panic-page"); }
    function saveEdit() { var p = pageEl(); if (!p) return; edits[cur] = p.innerHTML; try { localStorage.setItem("gg_panic_notes", JSON.stringify(edits)); } catch (e) {} }
    function updateWC() { var p = pageEl(), w = ov && ov.querySelector("#gg-panic-wc"); if (!p || !w) return; var t = (p.innerText || "").trim(); w.textContent = "Word count: " + (t ? t.split(/\s+/).length : 0); }
    function setSubject(k) {
      if (!NOTES[k]) return;
      if (ov && cur !== k) saveEdit();
      cur = k;
      try { localStorage.setItem("gg_panic_subj", cur); } catch (e) {}
      var p = pageEl(); if (p) p.innerHTML = edits[cur] != null ? edits[cur] : NOTES[cur].html;
      var t = ov && ov.querySelector("#gg-panic-title"); if (t) t.textContent = NOTES[cur].title;
      var s = ov && ov.querySelector("#gg-panic-subj"); if (s) s.value = cur;
      if (active) applyTab();
      updateWC();
    }
    function applyTab() {
      document.title = NOTES[cur].title;
      var links = document.querySelectorAll('link[rel~="icon"]');
      if (!links.length) { var l = document.createElement("link"); l.rel = "icon"; (document.head || document.documentElement).appendChild(l); links = [l]; }
      for (var i = 0; i < links.length; i++) { links[i].setAttribute("type", "image/svg+xml"); links[i].setAttribute("href", ICON); }
    }
    function restoreTab() {
      if (!saved) return;
      document.title = saved.title;
      var now = document.querySelectorAll('link[rel~="icon"]');
      for (var i = 0; i < now.length; i++) { if (saved.icons.indexOf(now[i]) < 0 && now[i].parentNode) now[i].parentNode.removeChild(now[i]); }
      saved.icons.forEach(function (l) { if (l._ggHref != null) l.setAttribute("href", l._ggHref); else l.removeAttribute("href"); if (l._ggType != null) l.setAttribute("type", l._ggType); else l.removeAttribute("type"); });
    }
    function muteAll() {
      MUTED = [];
      var m = document.querySelectorAll("audio,video");
      for (var i = 0; i < m.length; i++) { MUTED.push([m[i], m[i].muted]); m[i].muted = true; }
      suspended = [];
      CTX.forEach(function (c) { try { if (c.state === "running") { suspended.push(c); c.suspend(); } } catch (e) {} });
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    }
    function unmuteAll() {
      MUTED.forEach(function (p) { try { p[0].muted = p[1]; } catch (e) {} }); MUTED = [];
      suspended.forEach(function (c) { try { c.resume(); } catch (e) {} }); suspended = [];
    }

    function on(propagate) {
      if (active) return;
      if (!document.body) { document.addEventListener("DOMContentLoaded", function () { on(propagate); }); return; }
      active = true;
      saved = { title: document.title, focus: document.activeElement, icons: [].slice.call(document.querySelectorAll('link[rel~="icon"]')) };
      saved.icons.forEach(function (l) { l._ggHref = l.getAttribute("href"); l._ggType = l.getAttribute("type"); });
      build();
      setSubject(cur);
      document.body.appendChild(ov);
      applyTab();
      muteAll();
      try { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (e) {}
      try { ov.querySelector("#gg-panic-page").focus({ preventScroll: true }); } catch (e) {}
      if (propagate !== false) relay(true, null);
    }
    function off(propagate) {
      if (!active) return;
      active = false;
      saveEdit();
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      restoreTab();
      unmuteAll();
      try { if (saved && saved.focus && saved.focus.focus && document.contains(saved.focus)) saved.focus.focus({ preventScroll: true }); } catch (e) {}
      saved = null;
      if (propagate !== false) relay(false, null);
    }
    function toggle() { if (active) off(); else on(); }

    // Relay to parent window and child iframes so the tab title/favicon/overlay change at the top level too.
    function relay(state, except) {
      try { if (inFrame && window.parent !== except) window.parent.postMessage({ ggPanic: state ? "on" : "off" }, "*"); } catch (e) {}
      var fr = document.querySelectorAll("iframe");
      for (var i = 0; i < fr.length; i++) { try { var w = fr[i].contentWindow; if (w && w !== except) w.postMessage({ ggPanic: state ? "on" : "off" }, "*"); } catch (e) {} }
    }
    window.addEventListener("message", function (e) {
      var d = e.data; if (!d || typeof d !== "object" || (d.ggPanic !== "on" && d.ggPanic !== "off")) return;
      var want = d.ggPanic === "on";
      if (want !== active) { if (want) on(false); else off(false); }
      relay(want, e.source);
    });

    function editable(t) {
      if (!t || t === document.body || t === document.documentElement) return false;
      var n = t.nodeName;
      if (n === "INPUT" || n === "TEXTAREA" || n === "SELECT") return true;
      if (t.isContentEditable) return true;
      try { return !!(t.closest && t.closest("[contenteditable]")); } catch (e) { return false; }
    }
    window.addEventListener("keydown", function (e) {
      var isShiftEsc = e.key === "Escape" && e.shiftKey;
      var isAltP = e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyP";
      var isTick = e.code === "Backquote" && !e.ctrlKey && !e.metaKey && !e.altKey;
      if (isShiftEsc || isAltP) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) toggle(); return; }
      if (!isTick) { if (active && !(ov && ov.contains(e.target))) e.stopImmediatePropagation(); return; }
      if (active) {
        // While hidden, the backtick only closes if you're not typing in the notes.
        if (editable(e.target) && ov && ov.contains(e.target)) return;
        e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) off(); return;
      }
      if (editable(e.target)) return;
      e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) on();
    }, true);
    window.addEventListener("keyup", function (e) { if (active && !(ov && ov.contains(e.target))) e.stopImmediatePropagation(); }, true);

    window.GGPanic = { toggle: toggle, on: function () { on(); }, off: function () { off(); }, isActive: function () { return active; } };
  })();
