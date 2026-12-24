/* QGZ Chess Puzzles: optional account and sync (Supabase, free plan).
   Without an account everything stays in this browser (localStorage), as before.
   With an account (sign-in link by email, no password) the learning data is also
   saved in Supabase and merged between devices.

   Configuration: data/config.js -> QGZ_CONFIG.supabase = { url, anonKey }.
   While url is null nothing here runs and no account button is shown.
   Database: tools/supabase/schema.sql (table progress, Row Level Security:
   each person reads and writes only their own row). No library: the Supabase
   Auth and REST endpoints are called with fetch.

   Synced keys: qgz-pz-path, qgz-pz-training, qgz-pz-class, qgz-pz-settings,
   qgz-pz-theme, qgz-pz-activity (training minutes: joined as a set), qgz-pz-basics, qgz-pz-assess (placement.js)
   (Chess Fundamentals). Merge, never overwrite: solved exercises are joined, results
   per exercise keep the record with more tries, everything else takes the newer
   copy (each saved value carries its time "_t"). If Supabase cannot be reached,
   nothing changes for the person: the browser copy keeps working. */
(function (root) {
  "use strict";
  var cfg = (root.QGZ_CONFIG && root.QGZ_CONFIG.supabase) || {};
  var KEYS = ["qgz-pz-path", "qgz-pz-training", "qgz-pz-class", "qgz-pz-settings", "qgz-pz-theme", "qgz-pz-activity", "qgz-pz-basics", "qgz-pz-assess"];
  /* what a person has learnt or trained (settings and theme belong to the browser) */
  var LEARN = ["qgz-pz-path", "qgz-pz-training", "qgz-pz-class", "qgz-pz-activity", "qgz-pz-basics", "qgz-pz-assess"];
  // the account whose progress this browser holds (kept after signing out)
  var OWNER = "qgz-pz-owner";
  var SESSION = "qgz-pz-session", SYNCED = "qgz-pz-synced", PAIR = "qgz-pz-pair";
  var PAIR_MS = 10 * 60 * 1000;
  function newPair() {
    var a = new Uint8Array(24);
    (root.crypto || root.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }
  function pending() { var p = ls(PAIR); return p && p.id && now() - (p.at || 0) < PAIR_MS ? p : null; }
  var enabled = !!(cfg.url && cfg.anonKey);

  function ls(k, v) {
    try {
      if (v === undefined) { var x = root.localStorage.getItem(k); return x == null ? null : JSON.parse(x); }
      if (v === null) root.localStorage.removeItem(k); else root.localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function now() { return Date.now(); }

  /* ---------------- Merge ---------------- */
  function newer(a, b) { if (!a) return b; if (!b) return a; return (b._t || 0) > (a._t || 0) ? b : a; }
  function mergePath(a, b) {
    if (!a) return b; if (!b) return a;
    var base = JSON.parse(JSON.stringify(newer(a, b)));     // level, track, last: the newer copy
    base.done = Object.assign({}, a.done || {}, b.done || {});
    base.stats = {};
    [a.stats || {}, b.stats || {}].forEach(function (s) {
      Object.keys(s).forEach(function (id) {
        var x = base.stats[id], y = s[id];
        base.stats[id] = !x ? y : (y.tries > x.tries || (y.tries === x.tries && (y.last || 0) > (x.last || 0))) ? y : x;
        if (x && (x.lv || y.lv)) base.stats[id] = Object.assign({}, base.stats[id], { lv: Math.max(x.lv || 0, y.lv || 0) });
      });
    });
    base.checks = Object.assign({}, a.checks || {});
    Object.keys(b.checks || {}).forEach(function (k) { var x = base.checks[k], y = b.checks[k]; base.checks[k] = !x || (y.at || 0) > (x.at || 0) ? y : x; });
    base.ud = Object.assign({}, b.ud || {}, a.ud || {});   // units once completed stay completed
    base.op = Object.assign({}, b.op || {}, a.op || {});   // units once open stay open
    // one copy holds everything the other has reached, and has been looked at (path.js, keepProgress):
    // keep its mark; otherwise 0 = look again at the joined progress
    var keys = function (x) { return Object.keys(x.done || {}).concat(Object.keys(x.checks || {}).map(function (k) { return "/" + k; })); };
    var mark = function (x, y) { var X = keys(x), has = {}; X.forEach(function (k) { has[k] = 1; }); return x.seen === X.length && keys(y).every(function (k) { return has[k]; }) ? x.cat || 0 : 0; };
    base.cat = Math.max(mark(a, b), mark(b, a));
    base.seen = keys(base).length;
    base.from = Math.min(a.from || 1, b.from || 1);
    base.finals = Object.assign({}, a.finals || {});   // final Review & Practice units: the latest result
    Object.keys(b.finals || {}).forEach(function (k) { var x = base.finals[k], y = b.finals[k]; base.finals[k] = !x || (y.at || 0) > (x.at || 0) ? y : x; });
    base.un = Object.assign({}, b.un || {}, a.un || {});   // units opened by an assessment stay open
    base.place = Object.assign({}, a.place || {});          // starting point chosen last in each category
    Object.keys(b.place || {}).forEach(function (k) { var x = base.place[k], y = b.place[k]; base.place[k] = !x || (y.at || 0) > (x.at || 0) ? y : x; });
    if (!base.onb && (a.onb || b.onb)) base.onb = a.onb || b.onb;   // "How would you like to begin?" is asked once
    // exercises started but not finished (mistakes and help so far): the copy with more of them; none once there is a newer result
    base.att = {};
    [a.att || {}, b.att || {}].forEach(function (s) {
      Object.keys(s).forEach(function (id) {
        var x = base.att[id], y = s[id], r = base.stats[id];
        if (r && (r.last || 0) > (y.at || 0)) return;
        base.att[id] = !x || (y.m + y.h + y.q + y.w) > (x.m + x.h + x.q + x.w) ? y : x;
      });
    });
    // checkpoints and final units left before the end: the newer one, none once there is a newer result
    base.part = Object.assign({}, a.part || {});
    Object.keys(b.part || {}).forEach(function (k) { var x = base.part[k], y = b.part[k]; base.part[k] = !x || (y.at || 0) > (x.at || 0) ? y : x; });
    Object.keys(base.part).forEach(function (k) {
      var i = k.indexOf("/"), r = (k.slice(0, i) === "check" ? base.checks : base.finals)[k.slice(i + 1)];
      if (r && (r.at || 0) > (base.part[k].at || 0)) delete base.part[k];
    });
    base._t = Math.max(a._t || 0, b._t || 0);
    return base;
  }
  /* Chess Fundamentals: steps done are joined */
  function mergeBasics(a, b) {
    if (!a) return b; if (!b) return a;
    var base = JSON.parse(JSON.stringify(newer(a, b)));
    base.done = Object.assign({}, a.done || {}, b.done || {});
    if (a.end || b.end) base.end = 1;
    base.checks = base.checks || {};                     // checkpoints: the newer complete result of each topic
    [a.checks || {}, b.checks || {}].forEach(function (c) { Object.keys(c).forEach(function (k) { if (!base.checks[k] || (c[k].at || 0) > (base.checks[k].at || 0)) base.checks[k] = c[k]; }); });
    return base;
  }
  /* Puzzles: the newer copy for the current puzzle and queues, results per puzzle joined */
  function mergeTraining(a, b) {
    if (!a) return b; if (!b) return a;
    var base = JSON.parse(JSON.stringify(newer(a, b)));
    base.res = {};
    [a.res || {}, b.res || {}].forEach(function (r) {
      Object.keys(r).forEach(function (id) { var x = base.res[id], y = r[id]; base.res[id] = !x || (y.n || 0) > (x.n || 0) || ((y.n || 0) === (x.n || 0) && (y.at || 0) > (x.at || 0)) ? y : x; });
    });
    return base;
  }
  function mergeActivity(a, b) {
    var A = root.QGZPz && root.QGZPz.Activity;
    return A ? A.merge(a, b) : newer(a, b);
  }
  function merge(local, remote) {
    var out = {};
    KEYS.forEach(function (k) {
      var a = local[k], b = remote[k];
      out[k] = k === "qgz-pz-path" ? mergePath(a, b) : k === "qgz-pz-training" ? mergeTraining(a, b) : k === "qgz-pz-activity" ? mergeActivity(a, b) : k === "qgz-pz-basics" ? mergeBasics(a, b) : k === "qgz-pz-assess" && root.QGZPlacement ? root.QGZPlacement.merge(a, b) : (a && typeof a === "object" && b && typeof b === "object") ? newer(a, b)
        : (b && b.v !== undefined && a && a.v !== undefined) ? newer(a, b) : (a != null ? a : b);
    });
    // data that only a newer version of this page knows stays in the account
    Object.keys(remote || {}).forEach(function (k) { if (/^qgz-pz-/.test(k) && KEYS.indexOf(k) < 0) out[k] = remote[k]; });
    return out;
  }
  /* Same content? (the time "_t" and the order of the keys do not matter) */
  function same(a, b, top) {
    if (a === b) return true;
    if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
    var use = function (o) { return Object.keys(o).filter(function (k) { return o[k] !== undefined && !(top && k === "_t"); }); };
    var ka = use(a);
    return ka.length === use(b).length && ka.every(function (k) { return same(a[k], b[k]); });
  }
  function snapshot() {
    var d = {};
    KEYS.forEach(function (k) {
      var v = ls(k);
      if (v == null) return;
      d[k] = (typeof v === "object") ? v : { v: v, _t: (ls(SYNCED) || {}).t || 0 };    // plain values (theme) wrapped
    });
    return d;
  }
  function apply(d) {
    KEYS.forEach(function (k) {
      if (d[k] == null) return;
      var v = d[k];
      if (v && typeof v === "object" && v.v !== undefined && Object.keys(v).length <= 2) v = v.v;
      ls(k, v);
    });
  }

  /* ---------------- Supabase calls ---------------- */
  function api(path, o) {
    o = o || {};
    var s = ls(SESSION);
    var h = { apikey: cfg.anonKey, "Content-Type": "application/json" };
    h.Authorization = "Bearer " + (o.anon || !s ? cfg.anonKey : s.access_token);
    Object.assign(h, o.headers || {});
    return fetch(cfg.url.replace(/\/$/, "") + path, { method: o.method || "GET", headers: h, body: o.body ? JSON.stringify(o.body) : undefined })
      .then(function (r) {
        if (r.status === 401 && !o.retried && s && s.refresh_token) return refresh().then(function () { o.retried = true; return api(path, o); });
        if (!r.ok) throw new Error("supabase " + r.status);
        return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; });
      });
  }
  function keep(sess) {
    if (!sess || !sess.access_token) return null;
    var s = { access_token: sess.access_token, refresh_token: sess.refresh_token, expires_at: sess.expires_at || (now() / 1000 + (sess.expires_in || 3600)),
              email: (sess.user && sess.user.email) || (ls(SESSION) || {}).email, user: (sess.user && sess.user.id) || (ls(SESSION) || {}).user };
    ls(SESSION, s);
    return s;
  }
  function refresh() {
    var s = ls(SESSION);
    if (!s || !s.refresh_token) return Promise.reject(new Error("no session"));
    return api("/auth/v1/token?grant_type=refresh_token", { method: "POST", anon: true, retried: true, body: { refresh_token: s.refresh_token } })
      .then(keep, function (e) { ls(SESSION, null); throw e; });
  }
  function ensureFresh() {
    var s = ls(SESSION);
    if (!s) return Promise.reject(new Error("no session"));
    return s.expires_at * 1000 - now() < 60000 ? refresh() : Promise.resolve(s);
  }

  var Sync = {
    enabled: enabled,
    session: function () { return ls(SESSION); },
    known: function () { return !!(ls(OWNER) || ls(SESSION)); },     // an account was used in this browser
    lastSync: function () { return (ls(SYNCED) || {}).t || null; },
    listeners: [],
    on: function (fn) { this.listeners.push(fn); },
    emit: function (state) { this.state = state; this.listeners.forEach(function (fn) { fn(state); }); },

    /* sign-in link by email, for new and existing accounts (the link brings the
       person back to this page). The link carries a one-time pairing id: if it is
       opened in another browser (Safari instead of the installed app, the Gmail
       app, another device), that page hands the session over to this one. */
    sendLink: function (email, create) {
      var pair = newPair();
      // the time of the request travels with the link: after the ten minutes nobody waits for it any more
      var back = root.location.origin + root.location.pathname + "?mode=path&qgzpair=" + pair + "&qgzat=" + Math.floor(now() / 1000);
      // Log in (create === false) never creates an account; Sign up does
      return api("/auth/v1/otp?redirect_to=" + encodeURIComponent(back), { method: "POST", anon: true, body: { email: email, create_user: create !== false } })
        .then(function (r) { ls(PAIR, { id: pair, at: now() }); Sync.waitHandoff(); return r; });
    },
    /* after the link: tokens arrive in the address (#access_token=...).
       Resolves true (signed in here), "handed" (session given to the device that
       asked for the link) or false. */
    fromUrl: function () {
      var h = root.location.hash, qs = new URLSearchParams(root.location.search), pair = qs.get("qgzpair");
      if (pair) {
        var asked = +qs.get("qgzat") * 1000 || 0;
        qs.delete("qgzpair"); qs.delete("qgzat");
        var rest = qs.toString();
        try { root.history.replaceState(null, "", root.location.pathname + (rest ? "?" + rest : "") + (h.indexOf("access_token=") < 0 ? h : "")); } catch (e) { /* ignore */ }
      }
      if (h.indexOf("access_token=") < 0) return Promise.resolve(false);
      var q = new URLSearchParams(h.slice(1));
      var tok = { access_token: q.get("access_token"), refresh_token: q.get("refresh_token"), expires_in: +q.get("expires_in") || 3600 };
      try { root.history.replaceState(null, "", root.location.pathname + root.location.search); } catch (e) { /* ignore */ }
      if (!tok.access_token) return Promise.resolve(false);
      // the link was asked for in this browser (however long ago), or nobody waits for it any more: sign in here
      var mine = ls(PAIR), here = !!(mine && mine.id === pair), late = asked && now() - asked > PAIR_MS;
      if (pair && !here && !late) {
        this.handedPair = pair;
        // opened in another browser than the one that asked: hand the session over
        return api("/rest/v1/rpc/put_sign_in_handoff", { method: "POST", retried: true, headers: { Authorization: "Bearer " + tok.access_token },
          body: { pair: pair, refresh: tok.refresh_token } })
          .then(function () { return "handed"; }, function () { return Sync.keepHere(tok); });
      }
      if (mine) ls(PAIR, null);
      return this.keepHere(tok);
    },
    /* the session was handed to the page that asked for the link; the person wants it here instead.
       Resolves true (signed in here) or false (the other page has already taken it). */
    takeBack: function () {
      var self = this;
      if (!this.handedPair) return Promise.resolve(false);
      return api("/rest/v1/rpc/claim_sign_in_handoff", { method: "POST", anon: true, body: { pair: this.handedPair } }).then(function (t) {
        self.handedPair = null;
        if (!t) return false;
        ls(SESSION, { refresh_token: t, expires_at: 0 });
        return refresh().then(function (s) {
          return api("/auth/v1/user").then(function (u) { s.email = u.email; s.user = u.id; ls(SESSION, s); return true; });
        }).then(function () { self.emit("in"); return self.sync().then(function () { return true; }); }, function (e) { ls(SESSION, null); throw e; });
      });
    },
    keepHere: function (tok) {
      var s = keep(tok);
      if (!s) return Promise.resolve(false);
      return api("/auth/v1/user").then(function (u) { s.email = u.email; s.user = u.id; ls(SESSION, s); return true; }, function () { return true; });
    },
    /* the device that asked for the link waits for the hand-over (up to 10 minutes) */
    waiting: function () { return !ls(SESSION) && !!pending(); },
    waitHandoff: function () {
      var self = this;
      clearTimeout(this.ht);
      if (!enabled || ls(SESSION)) { ls(PAIR, null); return; }
      var p = pending();
      if (!p) { ls(PAIR, null); return; }
      if (this.claiming) return;
      this.claiming = true;
      api("/rest/v1/rpc/claim_sign_in_handoff", { method: "POST", anon: true, body: { pair: p.id } }).then(function (t) {
        self.claiming = false;
        if (!t) { self.ht = setTimeout(function () { self.waitHandoff(); }, 3000); return; }
        ls(PAIR, null);
        ls(SESSION, { refresh_token: t, expires_at: 0 });
        return refresh().then(function (s) {
          return api("/auth/v1/user").then(function (u) { s.email = u.email; s.user = u.id; ls(SESSION, s); });
        }).then(function () { self.emit("in"); return self.sync(); }, function () { ls(SESSION, null); self.emit("out"); });
      }, function () {
        self.claiming = false;
        self.ht = setTimeout(function () { self.waitHandoff(); }, 5000);
      });
    },
    signOut: function () {
      var s = ls(SESSION);
      clearTimeout(this.t);
      ls(SESSION, null); ls(SYNCED, null);
      this.emit("out");
      // closes this session on the server too (only this one: other devices stay signed in)
      if (!s || !s.access_token) return Promise.resolve();
      return api("/auth/v1/logout?scope=local", { method: "POST", retried: true, headers: { Authorization: "Bearer " + s.access_token } }).catch(function () { /* already signed out */ });
    },
    /* Shared computer: save everything to the account, then take the progress off this browser and sign
       out. Nothing is removed when the account could not be reached (resolves false). */
    signOutAndClear: function () {
      var self = this;
      return this.sync().then(function (ok) {
        if (!ok) return false;
        var out = self.signOut();
        LEARN.concat([OWNER]).forEach(function (k) { ls(k, null); });
        return Promise.race([out, new Promise(function (f) { setTimeout(f, 2500); })]).then(function () { self.emit("cleared"); return true; });
      });
    },
    /* does this browser hold progress of another account than the one signed in? Then nothing is joined
       before the person has chosen (see choose) */
    foreign: function () {
      var s = ls(SESSION), o = ls(OWNER);
      return !!(s && s.user && o && o !== s.user && LEARN.some(function (k) { return ls(k) != null; }));
    },
    /* "mine": only my account's progress (this browser's copy is taken off); "join": put both together */
    choose: function (how) {
      ls(OWNER, null);
      if (how !== "mine") return this.sync();
      LEARN.forEach(function (k) { ls(k, null); });
      this.emit("cleared");                          // the page starts again and fetches the account's progress
      return Promise.resolve(true);
    },
    /* deletes the account and its row (ON DELETE CASCADE); the browser copy stays */
    deleteAccount: function () {
      var self = this;
      return ensureFresh().then(function () { return api("/rest/v1/rpc/delete_my_account", { method: "POST", body: {} }); })
        .then(function () { ls(SESSION, null); ls(SYNCED, null); ls(OWNER, null); self.emit("out"); });
    },
    /* pull, merge, write back locally and remotely */
    sync: function () {
      var self = this;
      if (!enabled || !ls(SESSION) || this.busy) return Promise.resolve(false);
      if (this.foreign()) { this.emit("ask"); return Promise.resolve(false); }
      this.busy = true;
      this.emit("syncing");
      var s;
      return ensureFresh().then(function (sess) {
        s = sess;
        if (self.foreign()) throw new Error("ask");
        return api("/rest/v1/progress?select=data,updated_at&user_id=eq." + encodeURIComponent(s.user));
      }).then(function (rows) {
        var remote = (rows && rows[0] && rows[0].data) || {};
        var local = snapshot(), had = local;
        // first sync on this device (e.g. a phone, after signing in with the same email):
        // the saved account data wins over the fresh copy of this browser; solved
        // exercises and results of both are still joined
        if (!ls(SYNCED) && rows && rows[0]) {
          local = Object.assign({}, had);
          Object.keys(local).forEach(function (k) {
            if (local[k] && typeof local[k] === "object") { local[k] = JSON.parse(JSON.stringify(local[k])); local[k]._t = 0; }
          });
        }
        var merged = merge(local, remote);
        // did the account bring anything new for this browser? (platform.js rebuilds the page only then)
        self.changed = KEYS.some(function (k) { return merged[k] != null && !same(merged[k], had[k], true); });
        apply(merged);
        return api("/rest/v1/progress?on_conflict=user_id", {
          method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: { user_id: s.user, data: merged, updated_at: new Date().toISOString() }
        });
      }).then(function () {
        if (!ls(SESSION)) { self.busy = false; return false; }      // signed out meanwhile
        ls(SYNCED, { t: now() });
        ls(OWNER, s.user);
        self.busy = false;
        self.emit("synced");
        return true;
      }, function (e) {
        self.busy = false;
        self.emit(e && e.message === "ask" ? "ask" : ls(SESSION) ? "offline" : "out");     // the browser copy keeps working
        return false;
      });
    },
    schedule: function () {
      var self = this;
      if (!enabled || !ls(SESSION)) return;
      clearTimeout(this.t);
      this.t = setTimeout(function () { self.sync(); }, 4000);
    },
    merge: merge, mergePath: mergePath, mergeTraining: mergeTraining, mergeBasics: mergeBasics
  };

  if (enabled) {
    root.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") Sync.sync();
      else if (Sync.waiting()) Sync.waitHandoff();          // back in the app after opening the email
    });
    // signed in in another tab of this browser (the link opened a new tab)
    root.addEventListener("storage", function (e) {
      if (e.key !== SESSION) return;
      if (e.newValue && !e.oldValue) { clearTimeout(Sync.ht); ls(PAIR, null); Sync.emit("in"); Sync.sync(); }
      else if (!e.newValue) { clearTimeout(Sync.t); Sync.emit("out"); }      // signed out in another tab
    });
  }
  root.QGZSync = Sync;
})(window);
