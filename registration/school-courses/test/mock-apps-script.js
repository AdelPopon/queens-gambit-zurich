/*
 * In-memory imitation of the Google services used by
 * registration/school-courses/apps-script/Code.gs (SpreadsheetApp, MailApp,
 * LockService, CacheService …), so the real script can run in Node for the
 * offline tests (run-tests.js) and the local preview server (serve.js).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function makeEnv() {
  const sheets = {};
  const mails = [];
  const noop = () => chain;
  const chain = new Proxy({}, { get: (t, k) => (k === "build" ? () => ({}) : noop) });

  function colNum(letters) { return letters.split("").reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0); }

  function Sheet(name) {
    const data = [];               // array of row arrays
    let maxRows = 1000, maxCols = 26, filter = null;
    const cell = (r, c) => (data[r - 1] && data[r - 1][c - 1] !== undefined ? data[r - 1][c - 1] : "");
    const put = (r, c, v) => {
      while (data.length < r) data.push([]);
      if (typeof v === "string" && v.startsWith("'")) v = v.slice(1);   // text marker, like Sheets
      else if (typeof v === "string" && v.startsWith("=")) v = { formula: v };
      data[r - 1][c - 1] = v;
    };
    const lastRow = () => { for (let i = data.length; i > 0; i--) if ((data[i - 1] || []).some((v) => v !== "" && v !== undefined)) return i; return 0; };
    const lastCol = () => data.reduce((m, row) => { for (let i = row.length; i > 0; i--) if (row[i - 1] !== "" && row[i - 1] !== undefined) return Math.max(m, i); return m; }, 0);
    function range(r, c, nr = 1, nc = 1) {
      const rg = new Proxy({
        getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => { const v = cell(r + i, c + j); return v && v.formula ? v.formula : v; })),
        getValue: () => { const v = cell(r, c); return v && v.formula ? v.formula : v; },
        setValues: (vals) => {
          vals.forEach((row, i) => row.forEach((v, j) => {
            // Like a spreadsheet with ";" as separator: formulas with commas fail via setValues
            if (typeof v === "string" && v.startsWith("=") && v.includes(",")) throw new Error("locale: use setFormula for " + v);
            put(r + i, c + j, v);
          }));
          return rg;
        },
        // Tick boxes: real Sheets store FALSE in every cell, so the rows count as used
        setDataValidation: (rule) => { if (rule && rule.checkbox) for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (cell(r + i, c + j) === "") put(r + i, c + j, false); return rg; },
        setValue: (v) => { put(r, c, v); return rg; },
        setFormula: (f) => {
          // Like the live sheet (Italian locale): a comma outside quotes breaks the formula
          if (/,/.test(f.replace(/"[^"]*"/g, ""))) throw new Error("locale: comma in formula " + f);
          put(r, c, f); return rg;
        },
        clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (data[r - 1 + i]) data[r - 1 + i][c - 1 + j] = ""; return rg; },
        createFilter: () => { filter = { remove: () => { filter = null; } }; return filter; }
      }, { get: (t, k) => (k in t ? t[k] : () => rg) });
      return rg;
    }
    const sh = new Proxy({
      getName: () => name,
      getRange: (a, b, c, d) => {
        if (typeof a === "string") {
          const m = a.match(/^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/);
          const c1 = colNum(m[1]), r1 = +m[2];
          return m[3] ? range(r1, c1, +m[4] - r1 + 1, colNum(m[3]) - c1 + 1) : range(r1, c1);
        }
        return range(a, b, c, d);
      },
      appendRow: (row) => { const r = lastRow() + 1; row.forEach((v, j) => put(r, j + 1, v)); },
      getLastRow: lastRow,
      getLastColumn: lastCol,
      getMaxRows: () => maxRows,
      getMaxColumns: () => maxCols,
      insertColumnsAfter: (a, n) => { maxCols += n; },
      getFilter: () => filter,
      clear: () => { data.length = 0; },
      deleteRow: (n) => { data.splice(n - 1, 1); },
      _data: data
    }, { get: (t, k) => (k in t ? t[k] : () => sh) });
    return sh;
  }

  const ss = {
    getSheetByName: (n) => sheets[n] || null,
    insertSheet: (n) => (sheets[n] = Sheet(n)),
    setSpreadsheetTimeZone: () => {},
    getUrl: () => "https://docs.google.com/spreadsheets/d/TEST",
    getSheets: () => Object.values(sheets),
    deleteSheet: (sh) => { delete sheets[sh.getName()]; },
    _sheets: sheets
  };
  ss.insertSheet("Sheet1");   // a new spreadsheet's empty default tab
  const cache = {};
  const props = {};
  const triggers = [];
  const ctx = {
    console: { log() {}, error() {} },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ss,
      flush: () => {},
      newDataValidation: () => new Proxy({}, { get: (t, k) => (k === "requireCheckbox" ? () => ({ build: () => ({ checkbox: true }) }) : () => chain) }),
      newConditionalFormatRule: () => chain,
      BorderStyle: { SOLID: 1 },
      getUi: () => ({ alert: (m) => { ctx._alert = m; }, createMenu: () => chain })
    },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (s) => ({ setMimeType: () => ({ body: JSON.parse(s) }) })
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, v) => { cache[k] = v; } }) },
    Utilities: {
      formatDate: (d, tz, f) => (f === "MMdd" ? "1214" : f === "yyyyMMddHH" ? "2026121610" : f === "yyyy-MM-dd" ? (Math.abs(d - Date.now()) < 60000 ? (ctx._today || "2026-12-16") : d.toISOString().slice(0, 10)) : d.toISOString()),
      getUuid: () => Math.random().toString(16).slice(2) + "abcdef12345"
    },
    MailApp: { sendEmail: (m) => mails.push(m) },
    Session: { getActiveUser: () => ({ getEmail: () => "owner@example.com" }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    ScriptApp: {
      getProjectTriggers: () => triggers.map((h) => ({ getHandlerFunction: () => h })),
      newTrigger: (h) => { const t = new Proxy({}, { get: (o, k) => (k === "create" ? () => triggers.push(h) : () => t) }); return t; }
    }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../apps-script/Code.gs"), "utf8"), ctx);
  ctx._cache = cache;
  return { ctx, ss, mails, cache, props, triggers };
}

module.exports = { makeEnv };
