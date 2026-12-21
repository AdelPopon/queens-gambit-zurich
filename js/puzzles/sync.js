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
   qgz-pz-theme. Merge, never overwrite: solved exercises are joined, results
   per exercise keep the record with more tries, everything else takes the newer
   copy (each saved value carries its time "_t"). If Supabase cannot be reached,
   nothing changes for the person: the browser copy keeps working. */
(function (root) {
  "use strict";
  var cfg = (root.QGZ_CONFIG && root.QGZ_CONFIG.supabase) || {};
  var KEYS = ["qgz-pz-path", "qgz-pz-training", "qgz-pz-class", "qgz-pz-settings", "qgz-pz-theme"];
  var SESSION = "qgz-pz-session", SYNCED = "qgz-pz-synced";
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
      });
    });
    base.checks = Object.assign({}, a.checks || {});
    Object.keys(b.checks || {}).forEach(function (k) { var x = base.checks[k], y = b.checks[k]; base.checks[k] = !x || (y.at || 0) > (x.at || 0) ? y : x; });
    base._t = Math.max(a._t || 0, b._t || 0);
    return base;
  }
  function merge(local, remote) {
    var out = {};
    KEYS.forEach(function (k) {
      var a = local[k], b = remote[k];
      out[k] = k === "qgz-pz-path" ? mergePath(a, b) : (a && typeof a === "object" && b && typeof b === "object") ? newer(a, b)
        : (b && b.v !== undefined && a && a.v !== undefined) ? newer(a, b) : (a != null ? a : b);
    });
    return out;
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
    lastSync: function () { return (ls(SYNCED) || {}).t || null; },
    listeners: [],
    on: function (fn) { this.listeners.push(fn); },
    emit: function (state) { this.state = state; this.listeners.forEach(function (fn) { fn(state); }); },

    /* sign-in link by email (the link brings the person back to this page) */
    sendLink: function (email) {
      var back = root.location.origin + root.location.pathname + "?mode=path";
      return api("/auth/v1/otp?redirect_to=" + encodeURIComponent(back), { method: "POST", anon: true, body: { email: email, create_user: true } });
    },
    /* after the link: tokens arrive in the address (#access_token=...) */
    fromUrl: function () {
      var h = root.location.hash;
      if (h.indexOf("access_token=") < 0) return Promise.resolve(false);
      var q = new URLSearchParams(h.slice(1));
      var s = keep({ access_token: q.get("access_token"), refresh_token: q.get("refresh_token"), expires_in: +q.get("expires_in") || 3600 });
      try { root.history.replaceState(null, "", root.location.pathname + root.location.search); } catch (e) { /* ignore */ }
      if (!s) return Promise.resolve(false);
      return api("/auth/v1/user").then(function (u) { s.email = u.email; s.user = u.id; ls(SESSION, s); return true; }, function () { return true; });
    },
    signOut: function () {
      var s = ls(SESSION);
      ls(SESSION, null); ls(SYNCED, null);
      this.emit("out");
      if (s) api("/auth/v1/logout", { method: "POST" }).catch(function () { /* already signed out */ });
    },
    /* deletes the account and its row (ON DELETE CASCADE); the browser copy stays */
    deleteAccount: function () {
      var self = this;
      return ensureFresh().then(function () { return api("/rest/v1/rpc/delete_my_account", { method: "POST", body: {} }); })
        .then(function () { ls(SESSION, null); ls(SYNCED, null); self.emit("out"); });
    },
    /* pull, merge, write back locally and remotely */
    sync: function () {
      var self = this;
      if (!enabled || !ls(SESSION) || this.busy) return Promise.resolve(false);
      this.busy = true;
      this.emit("syncing");
      var s;
      return ensureFresh().then(function (sess) {
        s = sess;
        return api("/rest/v1/progress?select=data,updated_at&user_id=eq." + encodeURIComponent(s.user));
      }).then(function (rows) {
        var remote = (rows && rows[0] && rows[0].data) || {};
        var local = snapshot();
        // first sync on this device (e.g. a phone, after signing in with the same email):
        // the saved account data wins over the fresh copy of this browser; solved
        // exercises and results of both are still joined
        if (!ls(SYNCED) && rows && rows[0]) Object.keys(local).forEach(function (k) {
          if (local[k] && typeof local[k] === "object") { local[k] = JSON.parse(JSON.stringify(local[k])); local[k]._t = 0; }
        });
        var merged = merge(local, remote);
        apply(merged);
        return api("/rest/v1/progress?on_conflict=user_id", {
          method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: { user_id: s.user, data: merged, updated_at: new Date().toISOString() }
        });
      }).then(function () {
        ls(SYNCED, { t: now() });
        self.busy = false;
        self.emit("synced");
        return true;
      }, function () {
        self.busy = false;
        self.emit(ls(SESSION) ? "offline" : "out");     // the browser copy keeps working
        return false;
      });
    },
    schedule: function () {
      var self = this;
      if (!enabled || !ls(SESSION)) return;
      clearTimeout(this.t);
      this.t = setTimeout(function () { self.sync(); }, 4000);
    },
    merge: merge
  };

  if (enabled) {
    root.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") Sync.sync(); });
  }
  root.QGZSync = Sync;
})(window);
