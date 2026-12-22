// Moved out of the page (22 Dec 2026) so the site can ban inline scripts (Content-Security-Policy).
(() => {
  const stage = document.getElementById('heroStage');
  if (!stage) return;
  const Q = s => stage.querySelector(s), QA = s => [...stage.querySelectorAll(s)];
  const fmt = (v, el) => v.toFixed(+(el.dataset.dp || 0));
  let running = false, timers = [];
  const SLOW = 1.35; // a little slower so each card can be read
  const later = (ms, fn) => timers.push(setTimeout(fn, ms * SLOW));
  const tween = (el, from, to, ms) => { ms *= SLOW; const t0 = performance.now(); const tick = t => { const p = Math.min(1, (t - t0) / ms); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - p, 3)), el); if (p < 1 && running) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  const count = (root, ms) => root.querySelectorAll('[data-count]').forEach(el => tween(el, 0, parseFloat(el.dataset.count), ms));
  const on = (el, yes = true) => el.classList.toggle('on', yes);
  const glow = (i, green) => { const g = Q('[data-g="' + i + '"]'); g.classList.remove('go', 'green'); void g.offsetWidth; g.classList.add('go'); g.classList.toggle('green', !!green); };
  const views = QA('.hs-v'), tag = Q('.hs-vtag');
  const stg = QA('.hs-stages span');
  const view = i => {
    views.forEach((v, j) => v.classList.toggle('on', j === i));
    tag.innerHTML = '<b>' + views[i].dataset.t + '</b><small>' + views[i].dataset.d + '</small>';
    views[i].dataset.n.split(',').forEach((n, j) => { stg[j].querySelector('b').textContent = n; stg[j].classList.toggle('hot', n !== '0'); });
  };
  const chips = QA('.hs-chip');
  const typed = Q('.hs-fuzzy .typed'), word = typed.dataset.text;
  const acts = Q('.hs-acts'), rowsHtml = acts.innerHTML;
  const margin = Q('[data-k="2"] [data-count]');
  const addRow = (ic, t, d) => { const r = document.createElement('div'); r.className = 'hs-row new'; r.innerHTML = '<i>' + ic + '</i><span><b>' + t + '</b><small>' + d + '</small></span><em>just now</em>'; acts.prepend(r); requestAnimationFrame(() => requestAnimationFrame(() => on(r))); };
  const narrow = () => window.matchMedia('(max-width: 860px)').matches;
  // People who have turned animation down get the same steps as gentle fades.
  stage.classList.toggle('calm', window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const reset = () => {
    timers.forEach(clearTimeout); timers = [];
    stage.classList.remove('fading');
    QA('.hs-card, .hs-seg, .hs-ring, .hs-pr, .hs-done, .hs-plus, .hs-chip').forEach(el => on(el, false));
    chips.forEach(c => c.classList.remove('ping'));
    Q('.hs-fuzzy').classList.remove('sugg', 'taken'); Q('.hs-qr').classList.remove('got'); Q('.hs-rep').classList.remove('grow', 'fmt');
    Q('.hs-status').innerHTML = 'Checking against the order&hellip;';
    Q('[data-k="2"]').classList.remove('tick');
    acts.innerHTML = rowsHtml; view(0); typed.textContent = '';
    QA('[data-count]').forEach(el => { el.textContent = fmt(0, el); });
  };
  const play = () => {
    reset();
    stage.classList.add('is-on');
    // Dashboard: figures count up and light up one after another, ring and journey bar draw, activity fills.
    later(500, () => { count(Q('.hs-shot'), 1300); on(Q('.hs-ring')); });
    [0, 1, 2, 3].forEach(i => later(700 + i * 160, () => glow(i)));
    QA('.hs-seg').forEach((sg, i) => later(600 + i * 80, () => on(sg)));
    QA('.hs-row').forEach((r, i) => later(900 + i * 260, () => on(r)));
    // 3D model tracking: the real model goes from estimated to quotes requested, ordered and delivered.
    later(800, () => on(Q('.hs-bim')));
    for (let k = 1; k < 9; k++) later(800 + k * 1000, () => view(k % 4));
    // The main features pop up around the dashboard, then light up one by one.
    chips.forEach((c, i) => later(1000 + i * 140, () => on(c)));
    for (let k = 0; k < 12; k++) later(2600 + k * 520, () => { chips.forEach(c => c.classList.remove('ping')); chips[k % chips.length].classList.add('ping'); });
    // Slot B runs quickly through smart suggestions, the price check, a delivery note QR scan and a report.
    const B = narrow() ? 3400 : 1300;
    if (narrow()) later(3200, () => on(Q('.hs-bim'), false));
    later(B, () => on(Q('.hs-fuzzy')));
    [...word].forEach((ch, i) => later(B + 150 + i * 45, () => { typed.textContent = word.slice(0, i + 1); }));
    later(B + 800, () => Q('.hs-fuzzy').classList.add('sugg'));
    later(B + 1250, () => Q('.hs-fuzzy').classList.add('taken'));
    later(B + 1650, () => on(Q('.hs-fuzzy'), false));
    later(2900, () => { on(Q('.hs-margin')); count(Q('.hs-margin'), 1000); });
    const cp = B + 1850;
    later(cp, () => on(Q('.hs-copy')));
    QA('.hs-pr').forEach((r, i) => later(cp + 200 + i * 180, () => on(r)));
    later(cp + 800, () => on(Q('.hs-done')));
    later(cp + 1000, () => {
      Q('[data-k="2"]').classList.add('tick'); tween(margin, 2.03, 2.06, 900); glow(2, true); on(Q('.hs-plus'));
      addRow('&#10003;', 'Rates updated', '23 lines from your latest orders');
    });
    later(cp + 1700, () => on(Q('.hs-copy'), false));
    const qr = cp + 1900;
    later(qr, () => on(Q('.hs-qr')));
    later(qr + 1500, () => { Q('.hs-qr').classList.add('got'); Q('.hs-status').innerHTML = '&#10003; Received, photo saved'; addRow('&#9635;', 'Delivery received', 'DN-2231 &middot; matched to PO-1043'); });
    later(qr + 2300, () => on(Q('.hs-qr'), false));
    const rp = qr + 2500;
    later(rp, () => on(Q('.hs-rep')));
    later(rp + 250, () => Q('.hs-rep').classList.add('grow'));
    later(rp + 1000, () => Q('.hs-rep').classList.add('fmt'));
    later(narrow() ? 12600 : 10600, () => stage.classList.add('fading'));
    later(narrow() ? 13200 : 11200, () => { if (running) play(); });
  };
  // The still picture: everything filled in.
  const still = () => {
    stage.classList.add('is-on');
    QA('.hs-seg, .hs-ring, .hs-row, .hs-chip').forEach(el => on(el)); view(3);
    on(Q('.hs-bim')); on(Q('.hs-margin')); if (!narrow()) { on(Q('.hs-rep')); Q('.hs-rep').classList.add('grow', 'fmt'); }
    QA('[data-count]').forEach(el => { el.textContent = fmt(parseFloat(el.dataset.count), el); });
    typed.textContent = word;
  };
  const start = () => { if (running) return; running = true; play(); };
  const stop = () => { running = false; reset(); still(); };
  // Only animate while the hero is on screen and the tab is open.
  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { visible = es[0].isIntersecting; visible && !document.hidden ? start() : stop(); }, { threshold: .25 }).observe(stage);
  } else { start(); }
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : (visible && start()); });
})();
