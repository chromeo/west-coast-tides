// Harmonic tide prediction (Schureman / NOAA method).
// height(t) = Z0 + sum f*A*cos(V(t) + u - kappa'), kappa' = NOAA phase_GMT.
const D2R = Math.PI / 180;
const norm = (x) => ((x % 360) + 360) % 360;

function astro(ms) {
  const Tc = (ms / 86400000 + 2440587.5 - 2451545.0) / 36525;
  const hrs = (((ms / 3600000) % 24) + 24) % 24;
  return {
    T: 180 + 15 * hrs,
    s: 218.3164477 + 481267.88123421 * Tc,
    h: 280.46646 + 36000.76983 * Tc,
    p: 83.3532465 + 4069.0137287 * Tc,
    N: 125.04452 - 1934.136261 * Tc,
    p1: 282.93735 + 1.71946 * Tc,
  };
}

// Node factors f and phase corrections u (degrees) for one moment.
function nodal(a) {
  const N = norm(a.N) * D2R;
  const I = Math.acos(0.9136949 - 0.0356926 * Math.cos(N));
  const nu = Math.asin((0.0897056 * Math.sin(N)) / Math.sin(I));
  const xi = N - 2 * Math.atan(0.64412 * Math.tan(N / 2)) - nu;
  const s2I = Math.sin(2 * I), sI = Math.sin(I), cI = Math.cos(I);
  const nup = Math.atan2(s2I * Math.sin(nu), s2I * Math.cos(nu) + 0.3347);
  const nupp2 = Math.atan2(sI * sI * Math.sin(2 * nu), sI * sI * Math.cos(2 * nu) + 0.0727);
  const P = norm(a.p) * D2R - xi;
  const tI2 = Math.tan(I / 2), cI2 = Math.cos(I / 2);
  const R = Math.atan2(Math.sin(2 * P), (1 / 6) / (tI2 * tI2) - Math.cos(2 * P));
  const invRa = Math.sqrt(1 - 12 * tI2 ** 2 * Math.cos(2 * P) + 36 * tI2 ** 4);
  const Q = Math.atan2((5 * cI - 1) * Math.sin(P), (7 * cI + 1) * Math.cos(P));
  const invQa = Math.sqrt(
    0.25 + (1.5 * cI * Math.cos(2 * P)) / cI2 ** 2 + (2.25 * cI * cI) / cI2 ** 4
  );
  const deg = (x) => x / D2R;
  const fM2 = cI2 ** 4 / 0.9154, fO1 = (sI * cI2 * cI2) / 0.38;
  const fK1 = Math.sqrt(0.8965 * s2I * s2I + 0.6001 * s2I * Math.cos(nu) + 0.1006);
  const fK2 = Math.sqrt(19.0444 * sI ** 4 + 2.7702 * sI * sI * Math.cos(2 * nu) + 0.0981);
  const uM2 = deg(2 * xi - 2 * nu), uO1 = deg(2 * xi - nu), uK1 = -deg(nup);
  return {
    one: [1, 0],
    M2: [fM2, uM2],
    O1: [fO1, uO1],
    K1: [fK1, uK1],
    K2: [fK2, -deg(nupp2)],
    J1: [s2I / 0.7214, -deg(nu)],
    OO1: [(sI * Math.sin(I / 2) ** 2) / 0.0164, deg(-2 * xi - nu)],
    Mf: [(sI * sI) / 0.1578, deg(-2 * xi)],
    Mm: [(2 / 3 - sI * sI) / 0.5021, 0],
    L2: [fM2 * invRa, uM2 - deg(R)],
    M1: [fO1 * invQa, deg(xi - nu + Q)],
  };
}

// [T, s, h, p, p1, constant, nodal recipe]; recipe is a list of [key, power].
const C = {
  SA: [0, 0, 1, 0, 0, 0, []],
  SSA: [0, 0, 2, 0, 0, 0, []],
  MM: [0, 1, 0, -1, 0, 0, [["Mm", 1]]],
  MSF: [0, 2, -2, 0, 0, 0, [["M2", -1]]],
  MF: [0, 2, 0, 0, 0, 0, [["Mf", 1]]],
  "2Q1": [1, -4, 1, 2, 0, 90, [["O1", 1]]],
  Q1: [1, -3, 1, 1, 0, 90, [["O1", 1]]],
  RHO: [1, -3, 3, -1, 0, 90, [["O1", 1]]],
  O1: [1, -2, 1, 0, 0, 90, [["O1", 1]]],
  M1: [1, -1, 1, 1, 0, 180, [["M1", 1]]],
  P1: [1, 0, -1, 0, 0, 90, []],
  S1: [1, 0, 0, 0, 0, 0, []],
  K1: [1, 0, 1, 0, 0, -90, [["K1", 1]]],
  J1: [1, 1, 1, -1, 0, -90, [["J1", 1]]],
  OO1: [1, 2, 1, 0, 0, -90, [["OO1", 1]]],
  "2N2": [2, -4, 2, 2, 0, 0, [["M2", 1]]],
  MU2: [2, -4, 4, 0, 0, 0, [["M2", 1]]],
  N2: [2, -3, 2, 1, 0, 0, [["M2", 1]]],
  NU2: [2, -3, 4, -1, 0, 0, [["M2", 1]]],
  M2: [2, -2, 2, 0, 0, 0, [["M2", 1]]],
  LAM2: [2, -1, 0, 1, 0, 180, [["M2", 1]]],
  L2: [2, -1, 2, -1, 0, 180, [["L2", 1]]],
  T2: [2, 0, -1, 0, 1, 0, []],
  S2: [2, 0, 0, 0, 0, 0, []],
  R2: [2, 0, 1, 0, -1, 180, []],
  K2: [2, 0, 2, 0, 0, 0, [["K2", 1]]],
  "2SM2": [2, 2, -2, 0, 0, 0, [["M2", -1]]],
  "2MK3": [3, -4, 3, 0, 0, 90, [["M2", 2], ["K1", -1]]],
  M3: [3, -3, 3, 0, 0, 0, [["M2", 1.5]]],
  MK3: [3, -2, 3, 0, 0, -90, [["M2", 1], ["K1", 1]]],
  MN4: [4, -5, 4, 1, 0, 0, [["M2", 2]]],
  M4: [4, -4, 4, 0, 0, 0, [["M2", 2]]],
  MS4: [4, -2, 2, 0, 0, 0, [["M2", 1]]],
  S4: [4, 0, 0, 0, 0, 0, []],
  M6: [6, -6, 6, 0, 0, 0, [["M2", 3]]],
  S6: [6, 0, 0, 0, 0, 0, []],
  M8: [8, -8, 8, 0, 0, 0, [["M2", 4]]],
};

// Returns a function ms -> feet above MLLW. Node factors are fixed at `refMs`
// (they drift over 18.6 years, so one value per few weeks is plenty).
function makePredictor(st, refMs) {
  const nf = nodal(astro(refMs));
  const terms = [];
  for (const [name, amp, kappa] of st.h) {
    const c = C[name];
    if (!c) continue;
    let f = 1, u = 0;
    for (const [k, pw] of c[6]) {
      // A negative power means the u is subtracted but f is still multiplied
      // (e.g. MSF = S2 - M2 has f = fM2, u = -uM2).
      f *= Math.pow(nf[k][0], Math.abs(pw));
      u += pw * nf[k][1];
    }
    terms.push({ c, A: f * amp, off: u + c[5] - kappa });
  }
  const z0 = st.msl - st.mllw;
  return (ms) => {
    const a = astro(ms);
    let y = z0;
    for (const t of terms) {
      const c = t.c;
      const V = c[0] * a.T + c[1] * a.s + c[2] * a.h + c[3] * a.p + c[4] * a.p1;
      y += t.A * Math.cos((V + t.off) * D2R);
    }
    return y;
  };
}

// Highs and lows between two times, refined to the minute.
const MIN_RANGE = 0.05;
function extremes(pred, fromMs, toMs) {
  const step = 6 * 60000, out = [];
  let a = pred(fromMs - step), b = pred(fromMs);
  for (let t = fromMs; t <= toMs; t += step) {
    const c = pred(t + step);
    if ((b > a && b >= c) || (b < a && b <= c)) {
      const denom = a - 2 * b + c;
      const dt = denom ? (0.5 * (a - c)) / denom : 0;
      let best = t + dt * step;
      best = Math.round(best / 60000) * 60000;
      out.push({ t: best, v: pred(best), high: b > a });
    }
    a = b;
    b = c;
  }
  // Drop tiny wiggles (a stand in a mixed tide) that NOAA doesn't list.
  for (let i = 0; i < out.length - 1; ) {
    if (Math.abs(out[i].v - out[i + 1].v) < MIN_RANGE) out.splice(i, 2);
    else i++;
  }
  return out;
}

// A station model: call it with a time for the height, and .extremes(from, to) for highs and lows.
// `rec` is a station record; a subordinate one has `sub` (NOAA's corrections) and `ref` (the
// reference station record it is predicted from).
function makeModel(rec, refMs) {
  if (!rec.sub) {
    const p = makePredictor(rec, refMs);
    const m = (ms) => p(ms);
    m.extremes = (a, b) => extremes(p, a, b);
    return m;
  }
  return makeSubordinate(makePredictor(rec.ref, refMs), rec.sub);
}

// NOAA's subordinate method: take the reference station's highs and lows, shift their times and
// correct their heights (a ratio, or feet added), then join them with half-cosine curves.
function makeSubordinate(refPred, sub) {
  const ratio = sub.type === "R";
  const adj = (e) => ({
    t: e.t + (e.high ? sub.th : sub.tl) * 60000,
    v: ratio ? e.v * (e.high ? sub.hh : sub.hl) : e.v + (e.high ? sub.hh : sub.hl),
    high: e.high,
  });
  const MARGIN = 8 * 3600000;
  const list = (a, b) => extremes(refPred, a - MARGIN, b + MARGIN).map(adj).sort((x, y) => x.t - y.t);
  const DAY = 86400000, cache = new Map();
  function around(ms) {
    const k = Math.floor(ms / DAY);
    if (!cache.has(k)) {
      if (cache.size > 40) cache.clear();
      cache.set(k, list(k * DAY, (k + 1) * DAY));
    }
    return cache.get(k);
  }
  const m = (ms) => {
    const ex = around(ms);
    let i = ex.findIndex((e) => e.t > ms);
    if (i <= 0) i = Math.max(1, Math.min(ex.length - 1, i < 0 ? ex.length - 1 : 1));
    const a = ex[i - 1], b = ex[i];
    const f = Math.min(1, Math.max(0, (ms - a.t) / (b.t - a.t)));
    return a.v + (b.v - a.v) * (1 - Math.cos(Math.PI * f)) / 2;
  };
  m.extremes = (a, b) => list(a, b).filter((e) => e.t >= a && e.t <= b);
  return m;
}

if (typeof module !== "undefined") module.exports = { makePredictor, makeModel, extremes, astro, nodal, C };
