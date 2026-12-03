/* Carbon, live (i-cost.co.uk): live figures, live graphs and a "how big is your carbon" calculator.
   <div class="cl" data-cl="full|compact" data-co2="/assets/data/co2-daily.json" data-mail="/carbon-email.php" data-full="/embodied-carbon-calculator/#carbon-live"></div>
   Sources are in FACTS and shown under "Where these numbers come from". No cookies, no third-party scripts: the browser reads
   our own daily NOAA file and the open National Grid Carbon Intensity API (no key). Gentle animations stay on for prefers-reduced-motion (as anim.js). */
(function () {
  'use strict';
  var FACTS = {
    worldTotal: 43.3e9,      // t CO2 in 2026 incl. land use (Global Carbon Budget 2026 projection)
    worldFossil: 38.2e9,     // t CO2 fossil + cement 2026 (Global Carbon Budget 2026 projection)
    buildShare: 0.34,        // buildings & construction share of global energy-related CO2 (UNEP GSR 2024/2025)
    ukTotal: 367e6,          // t CO2e UK territorial 2025 (DESNZ provisional)
    ukPeople: 69.3e6,        // UK population (ONS mid-2024)
    year: 2026
  };
  FACTS.ukPerson = FACTS.ukTotal / FACTS.ukPeople;
  FACTS.construction = FACTS.worldFossil * FACTS.buildShare;
  FACTS.perSecond = FACTS.worldTotal / (365 * 24 * 3600);
  // typical upfront carbon today (A1-A5), kg CO2e per m2: most UK projects 450-650 (RICS)
  var BUILDINGS = [
    { k: 'house', n: 'House', rate: 550 }, { k: 'flats', n: 'Block of flats', rate: 600 }, { k: 'office', n: 'Office', rate: 600 },
    { k: 'school', n: 'School', rate: 500 }, { k: 'warehouse', n: 'Warehouse / industrial', rate: 450 }];
  // A1-A3 factors from I-Cost's own carbon library (OEKOBAUDAT / UK Government); kg CO2e per unit
  var MATERIALS = [
    { k: 'concrete', n: 'Concrete C30/37', u: 'm³', f: 258 }, { k: 'steel', n: 'Structural steel', u: 'tonnes', f: 560 },
    { k: 'rebar', n: 'Reinforcing steel (rebar)', u: 'tonnes', f: 638 }, { k: 'brick', n: 'Clay facing bricks', u: 'bricks', f: 0.795 },
    { k: 'board', n: 'Plasterboard 12.5 mm', u: 'm²', f: 1.57 }, { k: 'glulam', n: 'Glulam timber', u: 'm³', f: 239 },
    { k: 'glass', n: 'Float glass', u: 'm²', f: 13.6 }];
  var FUELS = { gas: ['Gas', '#f5b942'], wind: ['Wind', '#4fd4df'], nuclear: ['Nuclear', '#9b8cff'], solar: ['Solar', '#ffd166'], biomass: ['Biomass', '#5fd38a'],
    imports: ['Imports', '#a9bac5'], hydro: ['Hydro', '#1fb3d6'], coal: ['Coal', '#b07d62'], other: ['Other', '#607585'] };
  var INDEX_COL = { 'very low': '#5fd38a', low: '#5fd38a', moderate: '#f5b942', high: '#ff9d6b', 'very high': '#ff7a7a' };
  var GRID = 'https://api.carbonintensity.org.uk';

  var nf = function (v, d) { return Number(v).toLocaleString('en-GB', { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: 0 }); };
  var nf1 = function (v) { return Number(v).toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
  // the site keeps gentle animations for reduced motion too (as anim.js; carbon-live.css turns the loops off)
  var reduced = false;
  var el = function (h) { var t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var hhmm = function (iso) { return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };

  // count a number up (or across) smoothly; fmt(v) gives the html
  function countTo(node, to, fmt, ms) {
    var from = node._v == null ? 0 : node._v;
    node._v = to;
    if (reduced || !node.closest('.cl').classList.contains('cl-on')) { node.innerHTML = fmt(to); node._pending = !reduced; return; }
    var t0 = performance.now(), d = ms || 900;
    var step = function (now) {
      var k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3);
      node.innerHTML = fmt(from + (to - from) * e);
      if (k < 1 && node._v === to) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function tonnesText(t) {
    if (t >= 1e9) return nf(t / 1e9, 1) + ' bn t';
    if (t >= 1e6) return nf(t / 1e6, 1) + ' m t';
    if (t >= 100) return nf(t) + ' t';
    if (t >= 1) return nf(t, 1) + ' t';
    return nf(t * 1000) + ' kg';
  }
  function worldTime(t) {
    var s = t / FACTS.perSecond;
    if (s < 0.01) return 'less than a hundredth of a second';
    if (s < 1) return nf(s, 2) + ' seconds';
    if (s < 120) return nf(s, s < 10 ? 1 : 0) + ' seconds';
    if (s < 7200) return nf(s / 60, 0) + ' minutes';
    if (s < 172800) return nf(s / 3600, 1) + ' hours';
    return nf(s / 86400, 1) + ' days';
  }
  function share(t) {
    var p = t / FACTS.worldTotal * 100;
    if (p >= 0.01) return nf(p, 3) + '%';
    return Number(p.toPrecision(2)).toLocaleString('en-GB', { maximumFractionDigits: 12 }) + '%';
  }

  // ------------------------------------------------------------------ small SVG chart helper
  // pts: [[x0..1, y]], box: {w, h, pad: [top, right, bottom, left]}, lo/hi: y range. Returns the path "d" and point coords.
  function plot(pts, box, lo, hi) {
    var p = box.pad, W = box.w - p[1] - p[3], H = box.h - p[0] - p[2];
    var xy = pts.map(function (q) { return [p[3] + q[0] * W, p[0] + (1 - (q[1] - lo) / (hi - lo)) * H]; });
    return { d: xy.map(function (c, i) { return (i ? 'L' : 'M') + c[0].toFixed(1) + ',' + c[1].toFixed(1); }).join(''), xy: xy, base: p[0] + H, left: p[3], right: p[3] + W };
  }
  function niceRange(vals, padFrac) {
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), r = (hi - lo) || 1;
    return [lo - r * (padFrac || 0.12), hi + r * (padFrac || 0.12)];
  }
  // smooth line through the points (monotone cubic: no bumps above or below the real values)
  function smooth(xy) {
    var n = xy.length, f = function (v) { return v.toFixed(1); };
    if (n < 3) return xy.map(function (c, i) { return (i ? 'L' : 'M') + f(c[0]) + ',' + f(c[1]); }).join('');
    var m = [], t = [], i;
    for (i = 0; i < n - 1; i++) m[i] = (xy[i + 1][1] - xy[i][1]) / ((xy[i + 1][0] - xy[i][0]) || 1e-6);
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = t[i + 1] = 0; continue; }
      var a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
      if (s > 9) { var k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
    }
    var d = 'M' + f(xy[0][0]) + ',' + f(xy[0][1]);
    for (i = 0; i < n - 1; i++) {
      var dx = (xy[i + 1][0] - xy[i][0]) / 3;
      d += 'C' + f(xy[i][0] + dx) + ',' + f(xy[i][1] + t[i] * dx) + ' ' + f(xy[i + 1][0] - dx) + ',' + f(xy[i + 1][1] - t[i + 1] * dx) + ' ' + f(xy[i + 1][0]) + ',' + f(xy[i + 1][1]);
    }
    return d;
  }
  // a top-to-bottom fade for the area under a line
  function fade(id, col, top) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity="' + (top || 0.38) + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient>'; }
  // a white label in a rounded pill
  function pill(x, y, text, anchor) {
    var w = text.length * 6.6 + 16, x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
    return '<g class="cl-pill"><rect x="' + x0.toFixed(1) + '" y="' + (y - 13) + '" width="' + w.toFixed(1) + '" height="21" rx="10.5"/><text x="' + (x0 + w / 2).toFixed(1) + '" y="' + (y + 1.5) + '" text-anchor="middle">' + text + '</text></g>';
  }
  // UK grid colours: red when dirty, amber, then green and cyan when clean (g CO2/kWh)
  var GRID_STOPS = [[320, '#ff6b6b'], [230, '#f5b942'], [150, '#d4dc55'], [90, '#5fd38a'], [40, '#4fd4df']];
  function gridCol(v) {   // blended between the stops, like the line's own gradient
    var S = GRID_STOPS, hex = function (c) { return [1, 3, 5].map(function (k) { return parseInt(c.substr(k, 2), 16); }); };
    if (v >= S[0][0]) return S[0][1]; if (v <= S[S.length - 1][0]) return S[S.length - 1][1];
    for (var i = 0; i < S.length - 1; i++) if (v <= S[i][0] && v >= S[i + 1][0]) {
      var f = (S[i][0] - v) / (S[i][0] - S[i + 1][0]), a = hex(S[i][1]), b = hex(S[i + 1][1]);
      return '#' + a.map(function (x, k) { return ('0' + Math.round(x + (b[k] - x) * f).toString(16)).slice(-2); }).join('');
    }
    return S[0][1];
  }

  // ------------------------------------------------------------------ live tiles
  function tiles(root, compact) {
    var html = '<div class="cl-tiles">'
      + '<div class="cl-tile"><div class="cl-k">World CO₂ in ' + FACTS.year + ' so far <span class="cl-live">Live</span></div>'
      + '<div class="cl-v" data-cl-counter aria-live="off">…</div><div class="cl-yr" aria-hidden="true"><i data-cl-yr></i></div>'
      + '<div class="cl-s">About <b>' + nf(FACTS.perSecond) + ' tonnes every second</b>. An estimate from the Global Carbon Budget ' + FACTS.year + '.</div></div>'
      + '<div class="cl-tile has-spark"><div class="cl-k">CO₂ in the air today</div><div class="cl-v" data-cl-ppm>…<small>ppm</small></div>'
      + '<div class="cl-s" data-cl-ppm-s>Measured at Mauna Loa, Hawaii (NOAA).</div><svg class="cl-spark" data-cl-spark viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true"></svg></div>'
      + '<div class="cl-tile has-spark"><div class="cl-k">UK electricity right now <span class="cl-live">Live</span></div><div class="cl-v" data-cl-grid>…<small>g CO₂/kWh</small></div>'
      + '<div class="cl-s" data-cl-grid-s>National Grid, every 30 minutes.</div><svg class="cl-spark" data-cl-gspark viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true"></svg></div>'
      + (compact ? '' : '<div class="cl-tile"><div class="cl-k">Buildings &amp; construction</div><div class="cl-v" data-cl-34>0%<small>of energy CO₂</small></div>'
        + '<div class="cl-bar34" aria-hidden="true"><i></i></div><div class="cl-s">Of the world\'s energy-related CO₂, about <b>' + nf(FACTS.construction / 1e9, 0) + ' bn tonnes a year</b> (UN Environment).</div></div>')
      + '</div>';
    root.appendChild(el(html));
    var c = root.querySelector('[data-cl-counter]'), yr = root.querySelector('[data-cl-yr]');
    var y0 = Date.UTC(new Date().getUTCFullYear(), 0, 1), y1 = Date.UTC(new Date().getUTCFullYear() + 1, 0, 1);
    var tick = function () { var now = Date.now(); c.textContent = nf((now - y0) / 1000 * FACTS.perSecond) + ' t'; yr.style.width = ((now - y0) / (y1 - y0) * 100).toFixed(2) + '%'; };
    tick(); setInterval(tick, reduced ? 1000 : 80);
    if (!compact) { var t34 = root.querySelector('[data-cl-34]'); root._onShow.push(function () { countTo(t34, 34, function (v) { return Math.round(v) + '%<small>of energy CO₂</small>'; }, 1200); }); }
  }

  // NOAA: tile, sparkline and (full) the 12-month graph
  function loadCo2(root, compact) {
    fetch(root.getAttribute('data-co2') || '/assets/data/co2-daily.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      var v = root.querySelector('[data-cl-ppm]'), s = d.series || [];
      var show = function () { countTo(v, d.latest.ppm, function (x) { return nf1(x) + '<small>ppm</small>'; }, 1400); };
      v._v = 280; root.cl_on ? show() : root._onShow.push(show);
      var when = new Date(d.latest.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      root.querySelector('[data-cl-ppm-s]').innerHTML = 'Mauna Loa, Hawaii (NOAA), ' + when + '. ' + (d.year_ago_ppm ? '<b>+' + nf1(d.latest.ppm - d.year_ago_ppm) + ' in a year</b>; ' : '') + 'about 280 before industry.';
      if (s.length > 2) {
        var vs = s.map(function (x) { return x[1]; }), r = niceRange(vs, 0.05);
        var pl = plot(vs.map(function (y, i) { return [i / (vs.length - 1), y]; }), { w: 300, h: 46, pad: [4, 0, 2, 0] }, r[0], r[1]);
        var sd = smooth(pl.xy), sid = 'clsp' + root._id;
        root.querySelector('[data-cl-spark]').innerHTML = '<defs>' + fade(sid, '#4fd4df', 0.32) + '</defs><path class="cl-area" style="fill:url(#' + sid + ')" d="' + sd + 'L300,46L0,46Z"/><path class="cl-draw cl-glow" pathLength="1" d="' + sd + '" stroke="#4fd4df"/>';
        if (!compact) co2Chart(root, d);
      }
    }).catch(function () { var v = root.querySelector('[data-cl-ppm]'); v.innerHTML = '431<small>ppm</small>'; root.querySelector('[data-cl-ppm-s]').textContent = 'About 431 ppm (NOAA, December 2026).'; });
  }
  function co2Chart(root, d) {
    var svg = root.querySelector('[data-cl-pc]'); if (!svg) return;
    var s = d.series, vs = s.map(function (x) { return x[1]; }), r = niceRange(vs, 0.1), box = { w: 900, h: 230, pad: [16, 16, 30, 46] };
    var pl = plot(vs.map(function (y, i) { return [i / (vs.length - 1), y]; }), box, r[0], r[1]);
    var g = '';
    for (var k = 0; k <= 3; k++) { var yv = r[0] + (r[1] - r[0]) * k / 3, yy = box.pad[0] + (1 - k / 3) * (box.h - box.pad[0] - box.pad[2]);
      g += '<line class="cl-gl" x1="' + box.pad[3] + '" x2="' + (box.w - box.pad[1]) + '" y1="' + yy + '" y2="' + yy + '"/><text class="cl-ax" x="' + (box.pad[3] - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + nf(yv) + '</text>'; }
    var months = '', seen = {};
    s.forEach(function (p, i) { var dt = new Date(p[0] + 'T12:00:00Z'), key = dt.getUTCFullYear() + '-' + dt.getUTCMonth();
      if (!seen[key] && i > 0 && dt.getUTCMonth() % 2 === 0) { seen[key] = 1; months += '<text class="cl-ax" x="' + pl.xy[i][0] + '" y="' + (box.h - 8) + '" text-anchor="middle">' + dt.toLocaleDateString('en-GB', { month: 'short' }) + (dt.getUTCMonth() === 0 ? ' ' + dt.getUTCFullYear() : '') + '</text>'; } });
    var last = pl.xy[pl.xy.length - 1], sd = smooth(pl.xy), gid = 'clpc' + root._id, yago = '';
    // a year ago, as a dashed line across the graph
    if (d.year_ago_ppm && d.year_ago_ppm > r[0] && d.year_ago_ppm < r[1]) {
      var yy0 = box.pad[0] + (1 - (d.year_ago_ppm - r[0]) / (r[1] - r[0])) * (box.h - box.pad[0] - box.pad[2]);
      yago = '<line class="cl-yago" x1="' + pl.left + '" x2="' + pl.right + '" y1="' + yy0.toFixed(1) + '" y2="' + yy0.toFixed(1) + '"/>'
        + '<text class="cl-yagot" x="' + (pl.left + 8) + '" y="' + (yy0 - 7).toFixed(1) + '">A year ago: ' + nf1(d.year_ago_ppm) + ' ppm</text>';
    }
    svg.innerHTML = '<defs>' + fade(gid, '#4fd4df', 0.42) + '</defs>' + g + months
      + '<path class="cl-area big" style="fill:url(#' + gid + ')" d="' + sd + 'L' + pl.right + ',' + pl.base + 'L' + pl.left + ',' + pl.base + 'Z"/>'
      + '<path class="cl-draw slow cl-glow" pathLength="1" d="' + sd + '" stroke="#4fd4df" stroke-width="2.8"/>' + yago
      + '<circle class="cl-now" cx="' + last[0] + '" cy="' + last[1] + '" r="5"/><circle class="cl-nowring" cx="' + last[0] + '" cy="' + last[1] + '" r="5"/>'
      + pill(last[0] - 12, last[1] - 16, nf1(d.latest.ppm) + ' ppm' + (d.year_ago_ppm ? ' · +' + nf1(d.latest.ppm - d.year_ago_ppm) + ' in a year' : ''), 'end');
    root.querySelector('[data-cl-pc-fig]').setAttribute('aria-label', 'CO₂ in the air over the last 12 months, from ' + nf1(vs[0]) + ' to ' + nf1(d.latest.ppm) + ' ppm, rising with a seasonal wiggle.');
    hover(svg, s.map(function (p, i) { return { x: pl.xy[i][0], y: pl.xy[i][1], t: new Date(p[0] + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ': <b>' + nf1(p[1]) + ' ppm</b>' }; }), box);
  }

  // National Grid: tile, sparkline, today's graph, the power mix; refreshed every 5 minutes
  function loadGrid(root, compact) {
    var now = function () { return Date.now(); };
    var go = function () {
      fetch(GRID + '/intensity/date').then(function (r) { return r.json(); }).then(function (j) {
        var rows = j.data || []; if (!rows.length) throw new Error('no data');
        var cur = rows.filter(function (x) { return new Date(x.from).getTime() <= now() && new Date(x.to).getTime() > now(); })[0] || rows[rows.length - 1];
        var val = cur.intensity.actual || cur.intensity.forecast, idx = cur.intensity.index || '';
        var v = root.querySelector('[data-cl-grid]');
        var show = function () { countTo(v, val, function (x) { return nf(x) + '<small>g CO₂/kWh</small>'; }, 1200); };
        root.cl_on ? show() : root._onShow.push(show);
        root.querySelector('[data-cl-grid-s]').innerHTML = '<span class="cl-badge" style="background:' + (INDEX_COL[idx] || '#a9bac5') + ';color:#061b2a">' + esc(idx) + '</span> National Grid, ' + hhmm(cur.from) + '–' + hhmm(cur.to) + '. Lower = cleaner power for site cabins and tools.';
        var vals = rows.map(function (x) { return x.intensity.actual || x.intensity.forecast; }), r = niceRange(vals, 0.15);
        var pl = plot(vals.map(function (y, i) { return [i / (vals.length - 1), y]; }), { w: 300, h: 46, pad: [4, 0, 2, 0] }, r[0], r[1]);
        var gsd = smooth(pl.xy), gsid = 'clgs' + root._id, gcol = gridCol(val);
        root.querySelector('[data-cl-gspark]').innerHTML = '<defs>' + fade(gsid, gcol, 0.3) + '</defs><path class="cl-area" style="fill:url(#' + gsid + ')" d="' + gsd + 'L300,46L0,46Z"/><path class="cl-draw cl-glow" pathLength="1" d="' + gsd + '" stroke="' + gcol + '"/>';
        if (!compact) gridChart(root, rows, cur);
      }).catch(function () { root.querySelector('[data-cl-grid]').innerHTML = '–<small>g CO₂/kWh</small>'; root.querySelector('[data-cl-grid-s]').textContent = 'Live figure not available just now.'; });
      if (!compact) fetch(GRID + '/generation').then(function (r) { return r.json(); }).then(function (j) { mixChart(root, j.data); }).catch(function () {});
    };
    go(); setInterval(go, 5 * 60 * 1000);
  }
  function gridChart(root, rows, cur) {
    var svg = root.querySelector('[data-cl-gt]'); if (!svg) return;
    var box = { w: 600, h: 230, pad: [16, 14, 30, 42] }, n = rows.length;
    var vals = rows.map(function (x) { return x.intensity.actual || x.intensity.forecast; }), r = niceRange(vals, 0.25);
    var ci = rows.indexOf(cur), actIdx = rows.reduce(function (a, x, i) { return x.intensity.actual ? i : a; }, -1);
    var all = plot(vals.map(function (y, i) { return [i / (n - 1), y]; }), box, r[0], r[1]);
    var act = all.xy.slice(0, actIdx + 1), fc = all.xy.slice(Math.max(0, actIdx));
    var path = smooth;
    // the line's colour follows how clean the power is (same scale every day), the area under it fades out
    var H = box.h - box.pad[0] - box.pad[2], yOf = function (v) { return box.pad[0] + (1 - (v - r[0]) / (r[1] - r[0])) * H; };
    var u = 'clgt' + root._id, top = GRID_STOPS[0][0], bot = GRID_STOPS[GRID_STOPS.length - 1][0];
    var defs = '<defs><linearGradient id="' + u + 'c" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + yOf(top).toFixed(1) + '" y2="' + yOf(bot).toFixed(1) + '">'
      + GRID_STOPS.map(function (s) { return '<stop offset="' + ((top - s[0]) / (top - bot)).toFixed(3) + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>'
      + '<linearGradient id="' + u + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
      + '<mask id="' + u + 'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' + box.w + '" height="' + box.h + '"><rect x="0" y="' + box.pad[0] + '" width="' + box.w + '" height="' + H + '" fill="url(#' + u + 'f)"/></mask></defs>';
    var g = defs;
    for (var k = 0; k <= 3; k++) { var yv = r[0] + (r[1] - r[0]) * k / 3, yy = box.pad[0] + (1 - k / 3) * (box.h - box.pad[0] - box.pad[2]);
      g += '<line class="cl-gl" x1="' + box.pad[3] + '" x2="' + (box.w - box.pad[1]) + '" y1="' + yy + '" y2="' + yy + '"/><text class="cl-ax" x="' + (box.pad[3] - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + nf(yv) + '</text>'; }
    [0, 12, 24, 36, 47].forEach(function (i) { g += '<text class="cl-ax" x="' + all.xy[i][0] + '" y="' + (box.h - 8) + '" text-anchor="middle">' + (i === 47 ? '24:00' : hhmm(rows[i].from)) + '</text>'; });
    var nowP = all.xy[Math.max(0, ci)];
    // cleanest half-hour still to come today
    var best = null; rows.forEach(function (x, i) { if (i >= ci && (!best || vals[i] < vals[best])) best = i; });
    var nowCol = gridCol(vals[Math.max(0, ci)]), area = function (xy, cls) { return '<path class="' + cls + '" style="fill:url(#' + u + 'c)" mask="url(#' + u + 'm)" d="' + path(xy) + 'L' + xy[xy.length - 1][0].toFixed(1) + ',' + all.base + 'L' + xy[0][0].toFixed(1) + ',' + all.base + 'Z"/>'; };
    var bx = best != null ? all.xy[best] : null;
    svg.innerHTML = g
      + (act.length > 1 ? area(act, 'cl-area') : '') + (fc.length > 1 ? area(fc, 'cl-area cl-fcarea') : '')
      + (act.length > 1 ? '<path class="cl-draw cl-glow" pathLength="1" d="' + path(act) + '" stroke="url(#' + u + 'c)" stroke-width="3"/>' : '')
      + (fc.length > 1 ? '<path class="cl-fc" style="stroke:url(#' + u + 'c)" d="' + path(fc) + '"/>' : '')
      + '<line class="cl-nowline" x1="' + nowP[0] + '" x2="' + nowP[0] + '" y1="' + box.pad[0] + '" y2="' + all.base + '"/>'
      + '<circle class="cl-now" style="fill:' + nowCol + '" cx="' + nowP[0] + '" cy="' + nowP[1] + '" r="5.5"/><circle class="cl-nowring" style="stroke:' + nowCol + '" cx="' + nowP[0] + '" cy="' + nowP[1] + '" r="5.5"/>'
      + pill(nowP[0], box.pad[0] + 2, 'Now ' + nf(vals[Math.max(0, ci)]), nowP[0] > box.w * 0.8 ? 'end' : 'middle')
      + (bx ? '<circle class="cl-best" cx="' + bx[0] + '" cy="' + bx[1] + '" r="5"/>' + (best !== ci ? '<text class="cl-bestt" x="' + bx[0].toFixed(1) + '" y="' + (bx[1] + 20).toFixed(1) + '" text-anchor="' + (bx[0] > box.w * 0.85 ? 'end' : 'middle') + '">Cleanest ' + hhmm(rows[best].from) + '</text>' : '') : '');
    root.querySelector('[data-cl-gt-best]').innerHTML = best != null ? '<span class="cl-dot" style="background:#5fd38a"></span> Cleanest time still to come today: <b>' + hhmm(rows[best].from) + '</b> (' + nf(vals[best]) + ' g/kWh forecast). A good time to charge site batteries and plant.' : '';
    root.querySelector('[data-cl-gt-fig]').setAttribute('aria-label', 'UK electricity carbon intensity today, every half hour: now ' + nf(vals[ci]) + ' g CO₂ per kWh; lowest still to come ' + (best != null ? nf(vals[best]) + ' at ' + hhmm(rows[best].from) : '') + '.');
    hover(svg, rows.map(function (x, i) { return { x: all.xy[i][0], y: all.xy[i][1], t: hhmm(x.from) + ': <b>' + nf(vals[i]) + ' g/kWh</b>' + (x.intensity.actual ? '' : ' (forecast)') }; }), box);
    if (root.cl_on) svg.closest('.cl-chart').classList.add('cl-drawn');
  }
  function mixChart(root, data) {
    var svg = root.querySelector('[data-cl-mix]'), list = root.querySelector('[data-cl-mix-l]'); if (!svg || !data) return;
    var mix = (data.generationmix || []).filter(function (f) { return f.perc > 0.4; }).sort(function (a, b) { return b.perc - a.perc; });
    var C = 2 * Math.PI * 46, off = 0, arcs = '', gap = mix.length > 1 ? 2.2 : 0;
    // slices with a small gap between them; the list has a bar for each fuel
    mix.forEach(function (f) { var len = f.perc / 100 * C, col = (FUELS[f.fuel] || ['', '#607585'])[1], seg = Math.max(0.5, len - gap);
      arcs += '<circle class="cl-arc" cx="60" cy="60" r="46" stroke="' + col + '" stroke-dasharray="' + seg.toFixed(2) + ' ' + (C - seg).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" data-len="' + len.toFixed(2) + '"/>'; off += len; });
    var low = mix.filter(function (f) { return ['wind', 'solar', 'nuclear', 'hydro'].indexOf(f.fuel) >= 0; }).reduce(function (a, f) { return a + f.perc; }, 0);
    svg.innerHTML = '<circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="15"/>' + arcs
      + '<text x="60" y="61" text-anchor="middle" class="cl-mixv">' + Math.round(low) + '%</text><text x="60" y="75" text-anchor="middle" class="cl-mixs">low-carbon</text>';
    var mx = mix.length ? mix[0].perc : 1;
    list.innerHTML = mix.map(function (f, i) { var m = FUELS[f.fuel] || [f.fuel, '#607585'];
      return '<li><span class="cl-dot" style="background:' + m[1] + '"></span>' + m[0] + '<b>' + nf1(f.perc) + '%</b><i style="--w:' + (f.perc / mx * 100).toFixed(1) + '%;--d:' + (i * 80) + 'ms;background:linear-gradient(90deg,' + m[1] + ',' + m[1] + 'aa)"></i></li>'; }).join('');
    root.querySelector('[data-cl-mix-t]').textContent = 'Half-hour from ' + hhmm(data.from) + '. Low-carbon = wind, solar, nuclear and hydro. National Grid.';
    root.querySelector('[data-cl-mix-fig]').setAttribute('aria-label', 'Where UK electricity comes from now: ' + mix.map(function (f) { return (FUELS[f.fuel] || [f.fuel])[0] + ' ' + nf1(f.perc) + '%'; }).join(', '));
    if (root.cl_on) svg.closest('.cl-chart').classList.add('cl-drawn');
  }
  // hover / touch read-out for a chart
  function hover(svg, pts, box) {
    var fig = svg.closest('.cl-chart'), tip = fig.querySelector('.cl-tip');
    var guide = document.createElementNS('http://www.w3.org/2000/svg', 'line'); guide.setAttribute('class', 'cl-guide'); guide.setAttribute('y1', box.pad[0]); guide.setAttribute('y2', box.h - box.pad[2]); svg.appendChild(guide);
    var dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('class', 'cl-hdot'); dot.setAttribute('r', 5); svg.appendChild(dot);
    var move = function (e) {
      var r = svg.getBoundingClientRect(), cx = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * box.w;
      var best = pts.reduce(function (a, p) { return Math.abs(p.x - cx) < Math.abs(a.x - cx) ? p : a; }, pts[0]);
      guide.setAttribute('x1', best.x); guide.setAttribute('x2', best.x); dot.setAttribute('cx', best.x); dot.setAttribute('cy', best.y);
      tip.innerHTML = best.t; tip.hidden = false; fig.classList.add('cl-hovering');
      var px = best.x / box.w * r.width; tip.style.left = Math.max(60, Math.min(r.width - 60, px)) + 'px'; tip.style.top = (best.y / box.h * r.height - 12) + 'px';
    };
    svg.addEventListener('mousemove', move); svg.addEventListener('touchstart', move, { passive: true }); svg.addEventListener('touchmove', move, { passive: true });
    svg.addEventListener('mouseleave', function () { tip.hidden = true; fig.classList.remove('cl-hovering'); });
  }

  function charts(root) {
    root.appendChild(el('<div class="cl-charts">'
      + '<figure class="cl-chart" data-cl-gt-fig role="img"><figcaption><b>UK electricity today <span class="cl-live">Live</span></b><span>Grams of CO₂ for each kWh, every half hour. Dashed = forecast.</span></figcaption>'
      + '<div class="cl-plot"><svg viewBox="0 0 600 230" data-cl-gt aria-hidden="true"></svg><div class="cl-tip" hidden></div></div><p class="cl-note" data-cl-gt-best></p></figure>'
      + '<figure class="cl-chart" data-cl-mix-fig role="img"><figcaption><b>Where UK power comes from now <span class="cl-live">Live</span></b><span data-cl-mix-t>National Grid.</span></figcaption>'
      + '<div class="cl-mix"><svg viewBox="0 0 120 120" data-cl-mix aria-hidden="true"></svg><ul data-cl-mix-l></ul></div></figure>'
      + '<figure class="cl-chart wide" data-cl-pc-fig role="img"><figcaption><b>CO₂ in the air, the last 12 months</b><span>Mauna Loa, Hawaii (NOAA). It goes up every year; the wiggle is the seasons, as plants grow and die back.</span></figcaption>'
      + '<div class="cl-plot"><svg viewBox="0 0 900 230" data-cl-pc aria-hidden="true"></svg><div class="cl-tip" hidden></div></div></figure>'
      + '</div>'));
  }

  // ------------------------------------------------------------------ result (shared)
  function resultHtml(compact) {
    return '<div class="cl-k">Carbon to build it</div>'
      + '<div class="cl-big" data-cl-big aria-live="polite">–</div><div class="cl-note" data-cl-what></div>'
      + '<ul class="cl-facts">'
      + '<li><span class="cl-ic" aria-hidden="true">⏱</span><span data-cl-f1></span></li>'
      + '<li><span class="cl-ic" aria-hidden="true">UK</span><span data-cl-f2></span></li>'
      + (compact ? '' : '<li><span class="cl-ic" aria-hidden="true">%</span><span data-cl-f3></span></li>')
      + '</ul>'
      + (compact ? '' : '<div class="cl-ladder" data-cl-ladder role="img" aria-label="The carbon to build it next to a UK person, the UK, world construction and the world"></div>'
        + '<div class="cl-note" style="margin-top:4px">Bars on a ×1,000 scale, so the small ones still show.</div>');
  }
  function update(root, t, what) {
    var compact = root.classList.contains('compact'), big = root.querySelector('[data-cl-big]');
    if (t > 0) {
      var unit = tonnesText(t).replace(/^[\d,.]+ /, '');
      var div = unit === 'bn t' ? 1e9 : unit === 'm t' ? 1e6 : unit === 'kg' ? 0.001 : 1;
      countTo(big, t / div, function (v) { return nf(v, v >= 100 ? 0 : 1) + '<small>' + unit + ' CO₂e</small>'; }, 600);
    } else { big._v = 0; big.innerHTML = '–'; }
    root.querySelector('[data-cl-what]').textContent = t > 0 ? what : 'Pick an example or type your own.';
    var f1 = root.querySelector('[data-cl-f1]'), f2 = root.querySelector('[data-cl-f2]');
    f1.innerHTML = t > 0 ? 'The whole world emits this much CO₂ in <b>' + worldTime(t) + '</b>.' : '';
    var p = t / FACTS.ukPerson;
    f2.innerHTML = t > 0 ? (p >= 1 ? 'The same as <b>' + nf(p, p < 10 ? 1 : 0) + ' people</b> in the UK emit in a year.' : '<b>' + nf(p * 100) + '%</b> of what one person in the UK emits in a year.') : '';
    root.querySelectorAll('.cl-facts li').forEach(function (li, i) { li.classList.remove('cl-pop'); void li.offsetWidth; li.style.animationDelay = (i * 90) + 'ms'; li.classList.add('cl-pop'); });
    if (!compact) {
      root.querySelector('[data-cl-f3]').innerHTML = t > 0 ? '<b>' + share(t) + '</b> of the world\'s CO₂ this year. Small on its own; the world is millions of projects like it.' : '';
      var lad = root.querySelector('[data-cl-ladder]'), w = function (v) { return Math.max(2, Math.min(100, (Math.log10(Math.max(v, 0.1)) + 1) / 12 * 100)); };
      var rows = [[t, 'Yours', 'you'], [FACTS.ukPerson, 'A UK person, a year', ''], [FACTS.ukTotal, 'The UK, a year', ''], [FACTS.construction, 'Construction worldwide, a year', ''], [FACTS.worldTotal, 'The whole world, a year', '']];
      if (!lad.children.length) {
        lad.innerHTML = rows.map(function (r) { return '<div class="cl-rung ' + r[2] + '"><span class="cl-rl">' + r[1] + '</span><span class="cl-rt"><i style="width:0%"></i></span><span class="cl-rv"></span></div>'; }).join('');
      }
      var grow = function () { lad.querySelectorAll('.cl-rung').forEach(function (rg, i) { rg.querySelector('i').style.width = (rows[i][0] > 0 ? w(rows[i][0]) : 0) + '%'; rg.querySelector('.cl-rv').textContent = rows[i][0] > 0 ? tonnesText(rows[i][0]) : '–'; }); };
      root.cl_on ? grow() : root._onShow.push(grow);
    }
    root._last = { t: t, what: what };
  }

  // ------------------------------------------------------------------ calculator
  function calculator(root, compact) {
    var bOpts = BUILDINGS.map(function (b) { return '<option value="' + b.k + '">' + b.n + '</option>'; }).join('');
    var mOpts = MATERIALS.map(function (m) { return '<option value="' + m.k + '">' + m.n + '</option>'; }).join('');
    var chipsB = '<div class="cl-chips" role="group" aria-label="Examples"><button type="button" data-ex="b:house:95">3-bed house · 95 m²</button><button type="button" data-ex="b:flats:3200">40 flats · 3,200 m²</button><button type="button" data-ex="b:office:5000">5-storey office · 5,000 m²</button><button type="button" data-ex="b:school:2500">Primary school · 2,500 m²</button></div>';
    var chipsM = '<div class="cl-chips" role="group" aria-label="Examples"><button type="button" data-ex="m:concrete:100">Ground slab · 100 m³ concrete</button><button type="button" data-ex="m:steel:120">Steel frame · 120 t</button><button type="button" data-ex="m:brick:10000">10,000 facing bricks</button><button type="button" data-ex="m:board:2000">2,000 m² plasterboard</button></div>';
    var trial = '<a class="cl-btn" href="https://www.i-cost.co.uk/uat/public/register">Measure it properly: free trial</a>';
    var inner = compact
      ? '<div class="cl-quick"><div><p class="cl-k">Construction · embodied carbon</p><h3>How big is the carbon to build it?</h3><p class="cl-lead">The carbon of making the materials and building it, not the energy a building uses day to day. Pick an example, or type your project\'s figure.</p>'
        + '<div class="cl-chips" role="group" aria-label="Examples"><button type="button" data-ex="b:house:95">3-bed house</button><button type="button" data-ex="b:office:5000">5-storey office</button><button type="button" data-ex="b:school:2500">Primary school</button><button type="button" data-ex="m:concrete:100">100 m³ concrete</button><button type="button" data-ex="m:steel:120">120 t steel</button></div>'
        + '<label class="cl-l" for="clT_' + root._id + '">Or your project\'s figure (tonnes CO₂e)</label><input type="number" min="0" step="any" inputmode="decimal" id="clT_' + root._id + '" data-cl-t placeholder="e.g. 250">'
        + '<a class="cl-more" href="' + esc(root.getAttribute('data-full') || '/embodied-carbon-calculator/#carbon-live') + '">See the live graphs and the full calculator <span aria-hidden="true">→</span></a></div>'
        + '<div>' + resultHtml(true) + '<div class="cl-cta">' + trial + '</div></div></div>'
      : '<div class="cl-calc"><div class="cl-in"><p class="cl-k">Construction · embodied carbon</p><h3>How big is the carbon to build it?</h3><p class="cl-lead">The carbon of making the materials, getting them to site and building it. Not the heating, lighting or other energy a building uses day to day. Try a building, the materials on a job, or your project\'s own figure.</p>'
        + '<div class="cl-tabs" role="tablist" aria-label="What to measure"><button type="button" role="tab" aria-selected="true" data-tab="b">A building</button><button type="button" role="tab" aria-selected="false" data-tab="m">Materials</button><button type="button" role="tab" aria-selected="false" data-tab="t">I know my figure</button></div>'
        + '<div class="cl-pane" data-pane="b" role="tabpanel">' + chipsB + '<div class="cl-row2"><div><label class="cl-l" for="clB_' + root._id + '">Type of building</label><select id="clB_' + root._id + '" data-cl-btype>' + bOpts + '</select></div>'
        + '<div><label class="cl-l" for="clA_' + root._id + '">Floor area (m²)</label><input type="number" min="0" step="any" inputmode="decimal" id="clA_' + root._id + '" data-cl-area value="95"></div></div>'
        + '<p class="cl-note">Upfront embodied carbon (A1–A5): materials, transport and construction, at a typical figure for today. Most UK projects come in at 450–650 kg CO₂e per m² (RICS). Day-to-day energy once it is in use is not included.</p></div>'
        + '<div class="cl-pane" data-pane="m" role="tabpanel" hidden>' + chipsM + '<div data-cl-mats></div><button type="button" class="cl-add" data-cl-addmat>+ Another material</button>'
        + '<p class="cl-note">The embodied carbon of making these materials (A1–A3), from I-Cost\'s own carbon library (ÖKOBAUDAT and UK Government figures).</p></div>'
        + '<div class="cl-pane" data-pane="t" role="tabpanel" hidden><label class="cl-l" for="clT_' + root._id + '">Your project\'s embodied carbon (tonnes CO₂e)</label><input type="number" min="0" step="any" inputmode="decimal" id="clT_' + root._id + '" data-cl-t placeholder="e.g. 1200">'
        + '<p class="cl-note">From a project carbon report, a whole life carbon assessment or EPDs for its materials.</p></div></div>'
        + '<div class="cl-out">' + resultHtml(false)
        + '<div class="cl-cta">' + trial + '<button type="button" class="cl-btn ghost" data-cl-mailopen aria-expanded="false">Email me this</button></div>'
        + '<p class="cl-note">I-Cost works out the carbon of every line of your estimate, from the same quantities as the cost.</p>'
        + '<form class="cl-mail" data-cl-mail hidden novalidate><div class="cl-row2"><div><label class="cl-l" for="clN_' + root._id + '">Name</label><input type="text" id="clN_' + root._id + '" name="name" autocomplete="name" required></div>'
        + '<div><label class="cl-l" for="clE_' + root._id + '">Email</label><input type="email" id="clE_' + root._id + '" name="email" autocomplete="email" required></div></div>'
        + '<label class="cl-l" for="clC_' + root._id + '">Company (optional)</label><input type="text" id="clC_' + root._id + '" name="company" autocomplete="organization">'
        + '<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">'
        + '<label class="cl-consent"><input type="checkbox" name="consent" value="1" required> Send me this result. I-Cost may contact me about it; I can say no to more emails at any time. <a href="/privacy-policy/" style="color:#4fd4df">Privacy</a></label>'
        + '<button type="submit" class="cl-btn">Send</button><div class="cl-ok" data-cl-mailmsg role="status"></div></form></div></div>';
    root.appendChild(el(inner));

    var current = 'b', mats = root.querySelector('[data-cl-mats]');
    var addMat = function (k, q) {
      var m = MATERIALS.filter(function (x) { return x.k === k; })[0] || MATERIALS[0], i = mats.children.length + 1;
      var row = el('<div class="cl-mat"><div><label class="cl-l" for="clM' + i + '_' + root._id + '">Material</label><select id="clM' + i + '_' + root._id + '" data-cl-m>' + mOpts + '</select></div>'
        + '<div><label class="cl-l" for="clQ' + i + '_' + root._id + '">Quantity (<span data-cl-u>' + m.u + '</span>)</label><input type="number" min="0" step="any" inputmode="decimal" id="clQ' + i + '_' + root._id + '" data-cl-q value="' + (q || '') + '"></div>'
        + '<button type="button" class="cl-x" aria-label="Remove this material">×</button></div>');
      row.querySelector('[data-cl-m]').value = m.k;
      mats.appendChild(row); calc();
    };
    var calc = function () {
      var t = 0, what = '';
      if (compact || current === 't') {
        var tv = parseFloat((root.querySelector('[data-cl-t]') || {}).value);
        if (compact && root._ex) { t = root._ex.t; what = root._ex.what; }
        if (tv > 0) { t = tv; what = 'Your project\'s figure.'; }
      } else if (current === 'b') {
        var b = BUILDINGS.filter(function (x) { return x.k === root.querySelector('[data-cl-btype]').value; })[0], a = parseFloat(root.querySelector('[data-cl-area]').value) || 0;
        t = a * b.rate / 1000; what = b.n + ', ' + nf(a) + ' m² × ' + b.rate + ' kg CO₂e/m² (typical carbon to build)';
      } else {
        var parts = [];
        mats.querySelectorAll('.cl-mat').forEach(function (r) {
          var m = MATERIALS.filter(function (x) { return x.k === r.querySelector('[data-cl-m]').value; })[0], q = parseFloat(r.querySelector('[data-cl-q]').value) || 0;
          r.querySelector('[data-cl-u]').textContent = m.u;
          if (q > 0) { t += q * m.f / 1000; parts.push(nf(q) + ' ' + m.u + ' ' + m.n); }
        });
        what = parts.join(' + ');
      }
      update(root, t, what);
    };
    var ex = function (code) {
      var p = code.split(':');
      root.querySelectorAll('[data-ex]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ex') === code); });
      if (compact) {
        var t = 0, w = '';
        if (p[0] === 'b') { var b = BUILDINGS.filter(function (x) { return x.k === p[1]; })[0]; t = p[2] * b.rate / 1000; w = b.n + ', ' + nf(p[2]) + ' m² (typical carbon to build)'; }
        else { var m = MATERIALS.filter(function (x) { return x.k === p[1]; })[0]; t = p[2] * m.f / 1000; w = nf(p[2]) + ' ' + m.u + ' ' + m.n; }
        root._ex = { t: t, what: w }; root.querySelector('[data-cl-t]').value = ''; calc(); return;
      }
      if (p[0] === 'b') { setTab('b', true); root.querySelector('[data-cl-btype]').value = p[1]; root.querySelector('[data-cl-area]').value = p[2]; }
      else { setTab('m', true); mats.innerHTML = ''; addMat(p[1], p[2]); }
      calc();
    };
    var setTab = function (k, quiet) {
      current = k;
      root.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === k)); });
      root.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== k; });
      if (!quiet) calc();
    };
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.hasAttribute('data-ex')) ex(b.getAttribute('data-ex'));
      else if (b.hasAttribute('data-tab')) setTab(b.getAttribute('data-tab'));
      else if (b.hasAttribute('data-cl-addmat')) addMat('steel', '');
      else if (b.classList.contains('cl-x')) { b.closest('.cl-mat').remove(); calc(); }
      else if (b.hasAttribute('data-cl-mailopen')) { var f = root.querySelector('[data-cl-mail]'); f.hidden = !f.hidden; b.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) f.querySelector('input').focus(); }
    });
    root.addEventListener('input', function (e) { if (e.target.matches('[data-cl-t]')) { root._ex = null; root.querySelectorAll('[data-ex]').forEach(function (b) { b.classList.remove('on'); }); } calc(); });
    root.addEventListener('change', calc);
    var form = root.querySelector('[data-cl-mail]');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('[data-cl-mailmsg]');
      if (!form.checkValidity()) { msg.style.color = '#ff7a7a'; msg.textContent = 'Please give your name, email and tick the box.'; return; }
      var fd = new FormData(form), last = root._last || { t: 0, what: '' };
      fd.append('tonnes', last.t); fd.append('what', last.what); fd.append('page', location.pathname);
      msg.style.color = ''; msg.textContent = 'Sending…';
      fetch(root.getAttribute('data-mail') || '/carbon-email.php', { method: 'POST', body: fd }).then(function (r) { return r.json(); })
        .then(function (j) { msg.textContent = j.ok ? 'Sent. Check your inbox (and junk folder) for your result.' : (j.error || 'Could not send just now.'); })
        .catch(function () { msg.textContent = 'Preview only: in the real page this sends the result to you, with a copy to info@i-cost.co.uk.'; });
    });
    if (!compact) { addMat('concrete', 100); setTab('b', true); ex('b:house:95'); } else { ex('b:house:95'); }
  }

  function sources(root) {
    root.appendChild(el('<details class="cl-src"><summary>Where these numbers come from</summary><ul>'
      + '<li>World CO₂ ' + FACTS.year + ': ' + nf(FACTS.worldTotal / 1e9, 1) + ' bn tonnes including land use (fossil ' + nf(FACTS.worldFossil / 1e9, 1) + ' bn), Global Carbon Budget ' + FACTS.year + ' projection. The counter spreads it evenly over the year: an estimate, not a live measurement.</li>'
      + '<li>CO₂ in the air: daily means at Mauna Loa, NOAA Global Monitoring Laboratory (preliminary), read once a day by our server.</li>'
      + '<li>UK electricity and power mix: <a href="https://carbonintensity.org.uk" rel="noopener noreferrer">National Grid Carbon Intensity API</a>, live every 30 minutes.</li>'
      + '<li>Buildings &amp; construction: 34% of global energy-related CO₂, UN Environment Global Status Report for Buildings and Construction 2024/2025.</li>'
      + '<li>UK per person: ' + nf(FACTS.ukTotal / 1e6) + ' m t CO₂e (DESNZ, 2025 provisional) ÷ ' + nf(FACTS.ukPeople / 1e6, 1) + ' m people (ONS), about ' + nf(FACTS.ukPerson, 1) + ' t a year.</li>'
      + '<li>Buildings: typical upfront carbon (A1–A5) per m² of floor; most UK projects are 450–650 kg CO₂e/m² (RICS). Your building can be far lower or higher.</li>'
      + '<li>Materials: A1–A3 factors from I-Cost\'s carbon library (ÖKOBAUDAT, UK Government GHG conversion factors). In I-Cost you can use your own EPDs.</li>'
      + '</ul></details>'));
  }

  // start: build, then play the animations the first time the block scrolls into view
  var n = 0;
  // English pages only: the /es/ /fr/ /de/ copies (i18n.py) drop the block rather than show English text
  if (!/^en/i.test(document.documentElement.lang || 'en')) {
    document.querySelectorAll('.cl[data-cl]').forEach(function (root) { var sec = root.closest('#carbon-live'); (sec || root).remove(); });
    document.querySelectorAll('.cl-jump').forEach(function (a) { a.remove(); });
    return;
  }
  document.querySelectorAll('.cl[data-cl]').forEach(function (root) {
    root._id = ++n; root._onShow = [];
    var compact = root.getAttribute('data-cl') === 'compact';
    if (compact) root.classList.add('compact');
    tiles(root, compact);
    if (!compact) charts(root);
    calculator(root, compact);
    if (!compact) sources(root);
    loadCo2(root, compact); loadGrid(root, compact);
    var show = function () {
      if (root.cl_on) return; root.cl_on = true; root.classList.add('cl-on');
      root._onShow.splice(0).forEach(function (f) { f(); });
      var big = root.querySelector('[data-cl-big]');
      if (big && root._last && root._last.t > 0) { big._v = 0; update(root, root._last.t, root._last.what); }   // the result counts up on first view
      root.querySelectorAll('.cl-chart').forEach(function (c) { c.classList.add('cl-drawn'); });
    };
    if (reduced || !('IntersectionObserver' in window)) { show(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(); io.disconnect(); } }); }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });   // any part in view (a tall block on a short screen never reaches 15%)
    io.observe(root);
  });
})();
