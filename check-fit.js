/* Checks the search for the best place and height of the blue Sun (freeSun in model.js) with a separate
   method: a grid over the whole map and the whole range of heights, then small steps from the best points.
   Run:  node check-fit.js        or, for another year:  node check-fit.js 2030
   It takes a minute or less. */
'use strict';
global.window = {};
require('./model.js');
const M = window.SunModel, D = M.D, year = +process.argv[2] || 2027, LIMIT = 0.001;
const s = M.survey(year, true);

// mean direction error of one date with the Sun above latitude la, turned by tr degrees, at height H; every step-th place
function meanError(d, la, tr, H, step) {
  let sum = 0, n = 0;
  for (let i = 0; i < d.l.length; i += step) {
    const p = d.l[i], q = M.flatSky(p.la, p.lo, la, d.e.lon + tr, {H});
    q.alt += M.refract(q.alt);
    const c = Math.cos(q.alt * D), v = [c * Math.sin(q.az * D), c * Math.cos(q.az * D), Math.sin(q.alt * D)];
    sum += Math.acos(Math.min(1, v[0] * p.v[0] + v[1] * p.v[1] + v[2] * p.v[2])) / D;
    n++;
  }
  return sum / n;
}

function gridSearch(d) {
  const all = [];
  for (let la = 90; la >= -90; la -= 5) for (let tr = -180; tr < 180; tr += 15)
    for (const H of [200, 600, 1500, 3000, 5000, 7500, 11000, 16000, 25000, 50000, 100000]) all.push([meanError(d, la, tr, H, 4), la, tr, H]);
  all.sort((a, b) => a[0] - b[0]);
  let best = [1e9];
  for (let [, la, tr, H] of all.slice(0, 6)) {
    let v = meanError(d, la, tr, H, 1), size = 1;
    while (size > 0.003) {
      let better = false;
      for (const [a, b, c] of [[3, 0, 0], [-3, 0, 0], [0, 8, 0], [0, -8, 0], [0, 0, .25], [0, 0, -.25]]) {
        const x = Math.max(-90, Math.min(90, la + a * size)), y = tr + b * size, h = Math.min(1e5, Math.max(100, H * (1 + c * size)));
        const e = meanError(d, x, y, h, 1);
        if (e < v - 1e-9) { la = x; tr = y; H = h; v = e; better = true; }
      }
      if (!better) size /= 2;
    }
    if (v < best[0]) best = [v, la, H];
  }
  return best;
}

let worst = 0, sum = 0, n = 0;
console.log('Year ' + year + ', mean direction error in degrees');
console.log('date         simulator   grid      Sun above, height');
for (const d of s.day) {
  const f = M.freeSun(d, true), e = M.stats(f.errs).mean, g = gridSearch(d);
  worst = Math.max(worst, e - g[0]); sum += f.errs.reduce((a, b) => a + b, 0); n += f.errs.length;
  const date = new Date(M.moments(year)[s.day.indexOf(d)]).toISOString().slice(0, 10);
  console.log(date + '   ' + e.toFixed(4) + '     ' + g[0].toFixed(4) + '   ' + f.lat.toFixed(1) + ', ' + Math.round(f.H) + ' km');
}
console.log('Whole year: ' + (sum / n).toFixed(2) + '. The grid is better by at most ' + Math.max(0, worst).toFixed(5) + ' degrees.');
console.log(worst <= LIMIT ? 'Passed' : 'FAILED');
process.exit(worst <= LIMIT ? 0 : 1);
