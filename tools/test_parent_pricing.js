// QGZ Kids Parent Price Calculator: node tools/test_parent_pricing.js
"use strict";
const P = require("../js/kids-parents.js");
let fails = 0, checks = 0;
function eq(label, got, want) {
  checks++;
  if (got !== want) { fails++; console.log(`FAIL ${label}: got ${got}, expected ${want}`); }
}
// lessons, children, full year, payable (centimes), exact
const cases = [
  [12, 1, false, 32400, 324],
  [37, 1, true, 89910, 899.1],
  [37, 2, true, 175325, 1753.245],   // 899.10 + 854.145
  [12, 2, false, 63180, 631.8],      // 324.00 + 307.80
];
for (const [w, k, y, total, exact] of cases) {
  const r = P.calculate(w, k, y);
  eq(`${k} child(ren) ${w} lessons ${y ? "year" : "period"} payable`, r.total, total);
  eq(`${k} child(ren) ${w} lessons exact`, r.exactTotal, exact);
}
// prices per lesson: 27.00 / 24.30 / 25.65 / 23.085 (shown 23.09)
eq("1st period", P.calculate(1, 2, false).children[0].perLesson, 2700);
eq("2nd period", P.calculate(1, 2, false).children[1].perLesson, 2565);
eq("1st year", P.calculate(1, 2, true).children[0].perLesson, 2430);
eq("2nd year", P.calculate(1, 2, true).children[1].perLesson, 2309);
// savings and annual incentive
const r = P.calculate(12, 2, false);
eq("full price", r.fullPrice, 64800);
eq("saved", r.saved, 1620);
eq("yearly alternative", r.yearlyTotal, 56860);   // 291.60 + 277.02, rounded to 0.05
eq("no saving 1 child period", P.calculate(12, 1, false).saved, 0);
eq("chf", P.chf(162340), "CHF 1’623.40");
console.log(`${checks - fails}/${checks} checks passed`);
process.exit(fails ? 1 : 0);
