/* Packages as building blocks (blocks.css). Each figure.bx: the tabs pick a package; the blocks in it are solid, the
   others ghosted. When it first comes into view it builds (core, then each block), then walks through the packages once
   (data-tour="1") unless the person picks one or prefers less motion. Text all lives in the HTML (translated pages). */
(function () {
  var MODS = { est: ['est'], proc: ['proc'], site: ['site'], complete: ['est', 'proc', 'site'] };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(bx, pkg) {
    var on = MODS[pkg] || MODS.complete;
    bx.setAttribute('data-pkg', pkg);
    bx.querySelectorAll('.bx-tab').forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-pkg') === pkg ? 'true' : 'false'); });
    bx.querySelectorAll('[data-mod]').forEach(function (el) { el.classList.toggle('is-off', on.indexOf(el.getAttribute('data-mod')) < 0); });
    bx.querySelectorAll('[data-link]').forEach(function (el) {
      if (el.getAttribute('data-link') === 'core') { el.classList.remove('is-off'); return; }
      var ends = el.getAttribute('data-link').split('-');
      el.classList.toggle('is-off', !(on.indexOf(ends[0]) >= 0 && on.indexOf(ends[1]) >= 0));
    });
  }

  function setup(bx) {
    var start = bx.getAttribute('data-pkg') || 'complete';
    var timer = null, picked = false;
    show(bx, start);
    bx.querySelectorAll('.bx-tab').forEach(function (t) {
      t.addEventListener('click', function () { picked = true; if (timer) { clearInterval(timer); timer = null; } show(bx, t.getAttribute('data-pkg')); });
    });
    if (reduce || !('IntersectionObserver' in window)) { return; }
    bx.classList.add('bx-wait');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        io.disconnect();
        bx.classList.remove('bx-wait');
        bx.classList.add('bx-built');
        if (bx.getAttribute('data-tour') !== '1') { return; }
        var order = ['est', 'proc', 'site', 'complete'], i = 0;
        setTimeout(function () {
          if (picked) { return; }
          timer = setInterval(function () {
            if (picked) { clearInterval(timer); return; }
            show(bx, order[i]);
            i++;
            if (i >= order.length) { clearInterval(timer); timer = null; }
          }, 2400);
        }, 1600);
      });
    }, { threshold: 0.35 });
    io.observe(bx);
  }

  function init() { document.querySelectorAll('figure.bx').forEach(setup); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();

/* "Inside each package": tabs show one package; its screens turn over every few seconds while in view (dots pick one;
   no turning for people who prefer less motion, and it stops once someone picks a screen). */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(sh, n) {
    var s = sh.querySelectorAll('.mx-slide'), d = sh.querySelectorAll('.mx-dot');
    s.forEach(function (x, i) { x.classList.toggle('is-on', i === n); });
    d.forEach(function (x, i) { x.classList.toggle('is-on', i === n); x.setAttribute('aria-current', i === n ? 'true' : 'false'); });
    sh._n = n;
  }
  function setupShow(sh) {
    sh._n = 0; var stopped = false, t = null;
    sh.querySelectorAll('.mx-dot').forEach(function (b, i) { b.addEventListener('click', function () { stopped = true; if (t) { clearInterval(t); } show(sh, i); }); });
    if (reduce || !('IntersectionObserver' in window)) { return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !stopped && !t) {
          t = setInterval(function () { if (sh.closest('[hidden]')) { return; } var n = sh.querySelectorAll('.mx-slide').length; show(sh, (sh._n + 1) % n); }, 4200);
        } else if (!e.isIntersecting && t) { clearInterval(t); t = null; }
      });
    }, { threshold: 0.4 });
    io.observe(sh);
  }
  function setupTabs(sec) {
    var tabs = sec.querySelectorAll('.mx-tab');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-panel');
        tabs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        sec.querySelectorAll('.mx-panel').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== k; });
      });
    });
  }
  function init() {
    document.querySelectorAll('.mx-show').forEach(setupShow);
    document.querySelectorAll('.mx-section').forEach(setupTabs);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
