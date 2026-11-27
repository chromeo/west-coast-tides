// Compares subordinate-station highs and lows with NOAA's. Run tools/check_sub.py first.
const { makeModel } = require("../tide.js");
const all = require("../data/noaa-check/subordinate.json");
const ms = (t) => Date.parse(t.replace(" ", "T") + ":00Z");
for (const [id, { rec, noaa }] of Object.entries(all)) {
  const m = makeModel(rec, ms(noaa[0].t));
  const ex = m.extremes(ms(noaa[0].t) - 3600e3, ms(noaa.at(-1).t) + 3600e3);
  const dt = [], dv = [];
  for (const h of noaa) {
    const e = ex.reduce((b, x) => (Math.abs(x.t - ms(h.t)) < Math.abs(b.t - ms(h.t)) ? x : b));
    dt.push(Math.abs(e.t - ms(h.t)) / 60000); dv.push(Math.abs(e.v - +h.v));
  }
  const avg = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2);
  console.log(id, rec.sub.type, "count", ex.length, "vs", noaa.length, "| time err avg", avg(dt), "max", Math.max(...dt).toFixed(0),
    "| height err avg", avg(dv), "max", Math.max(...dv).toFixed(2));
}
