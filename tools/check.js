const { makePredictor, extremes } = require("../tide.js");
const st = require("../data/stations.json");
for (const id of process.argv.slice(2)) {
  const s = st.find((x) => x.id === id);
  const p = require(`../data/noaa-check/p_${id}.json`).predictions;
  const hl = require(`../data/noaa-check/hl_${id}.json`).predictions;
  const ms = (t) => Date.parse(t.replace(" ", "T") + ":00Z");
  const pred = makePredictor(s, ms(p[0].t));
  let se = 0, mx = 0;
  for (const r of p) { const e = pred(ms(r.t)) - +r.v; se += e * e; mx = Math.max(mx, Math.abs(e)); }
  const ex = extremes(pred, ms(hl[0].t) - 3600e3, ms(hl.at(-1).t) + 3600e3);
  let dt = [], dv = [];
  for (const h of hl) {
    const m = ex.reduce((b, x) => (Math.abs(x.t - ms(h.t)) < Math.abs(b.t - ms(h.t)) ? x : b));
    dt.push(Math.abs(m.t - ms(h.t)) / 60000); dv.push(Math.abs(m.v - +h.v));
  }
  const avg = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2);
  console.log(s.name, "rms ft", Math.sqrt(se / p.length).toFixed(3), "max", mx.toFixed(3),
    "| hilo count", ex.length, "vs", hl.length, "time err min avg", avg(dt), "max", Math.max(...dt), "ht err avg", avg(dv));
}
