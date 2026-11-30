/* Packages as building blocks (blocks.css). Each figure.bx: the tabs pick a package; the blocks in it are solid, the
   others ghosted "+£10". With data-film="loop|once" it plays as a short film while in view: the core, then each block drops
   in (a chip flies into it), the links light up, then all three lock together as Complete, with a subtitle for each scene
   (the subtitles are the hidden list .bx-script, so they are translated). "loop" starts again; "once" ends on the page's
   own package. Pause stops it; pressing a package stops the film; "Play the film" starts it again. With reduced motion
   it still plays, with fades only. Text all lives in the HTML (translated pages). */
(function () {
  var MODS = { est: ['est'], proc: ['proc'], site: ['site'], complete: ['est', 'proc', 'site'] };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  function apply(bx, on) {
    bx.querySelectorAll('[data-mod]').forEach(function (el) { el.classList.toggle('is-off', on.indexOf(el.getAttribute('data-mod')) < 0); });
    bx.querySelectorAll('[data-link]').forEach(function (el) {
      if (el.getAttribute('data-link') === 'core') { el.classList.toggle('is-off', on.length === 0); return; }
      var ends = el.getAttribute('data-link').split('-');
      el.classList.toggle('is-off', !(on.indexOf(ends[0]) >= 0 && on.indexOf(ends[1]) >= 0));
    });
  }
  function show(bx, pkg) {
    bx.setAttribute('data-pkg', pkg);
    bx.querySelectorAll('.bx-tab').forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-pkg') === pkg ? 'true' : 'false'); });
    apply(bx, MODS[pkg] || MODS.complete);
  }

  function setup(bx) {
    var start = bx.getAttribute('data-pkg') || 'complete';
    var mode = bx.getAttribute('data-film');
    var script = [].slice.call(bx.querySelectorAll('.bx-script li')).map(function (li) { return li.innerHTML; });
    var sub = bx.querySelector('.bx-sub'), play = bx.querySelector('.bx-play'), prog = [].slice.call(bx.querySelectorAll('.bx-prog i'));
    var st = { run: 0, paused: false, visible: false };
    show(bx, start);

    function stopFilm() {
      st.run++;
      bx.classList.remove('is-film', 'is-complete');
      bx.querySelectorAll('.is-in').forEach(function (e) { e.classList.remove('is-in'); });
      if (play) { play.setAttribute('aria-pressed', 'true'); }
    }
    async function wait(my, ms) {
      var t = 0;
      while (t < ms) { await sleep(100); if (my !== st.run) { return false; } if (!st.paused && st.visible) { t += 100; } }
      return true;
    }
    function scene(n) {
      if (sub) { sub.innerHTML = script[n] || ''; }
      prog.forEach(function (p, i) { p.classList.toggle('on', i <= n); });
    }
    function fly(mod) {
      var f = bx.querySelector('.bx-fly[data-for="' + mod + '"]');
      if (!f) { return; }
      f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    }
    function drop(mod) { var b = bx.querySelector('.bx-block[data-mod="' + mod + '"]'); if (b) { b.classList.add('is-in'); } }
    async function film() {
      var my = ++st.run;
      if (play) { play.setAttribute('aria-pressed', 'false'); }
      for (;;) {
        bx.classList.add('is-film'); bx.classList.remove('is-complete');
        bx.querySelectorAll('.is-in').forEach(function (e) { e.classList.remove('is-in'); });
        bx.querySelectorAll('.bx-tab').forEach(function (t) { t.setAttribute('aria-pressed', 'false'); });
        bx.setAttribute('data-pkg', 'film');
        apply(bx, []);
        scene(0);
        var core = bx.querySelector('.bx-core'); if (core) { core.classList.add('is-in'); }
        if (!await wait(my, 2600)) { return; }
        var steps = [['est', ['est']], ['proc', ['est', 'proc']], ['site', ['est', 'proc', 'site']]];
        for (var i = 0; i < steps.length; i++) {
          scene(i + 1); fly(steps[i][0]);
          if (!await wait(my, 700)) { return; }
          drop(steps[i][0]); apply(bx, steps[i][1]);
          if (!await wait(my, 2500)) { return; }
        }
        scene(4); bx.classList.add('is-complete'); show(bx, 'complete');
        if (!await wait(my, 3800)) { return; }
        if (mode !== 'loop') {
          bx.classList.remove('is-film', 'is-complete');
          show(bx, start); if (sub) { sub.innerHTML = ''; }
          if (play) { play.setAttribute('aria-pressed', 'true'); }
          return;
        }
        bx.classList.add('is-reset');
        if (!await wait(my, 700)) { bx.classList.remove('is-reset'); return; }
        bx.classList.remove('is-reset');
      }
    }

    bx.querySelectorAll('.bx-tab').forEach(function (t) {
      t.addEventListener('click', function () { stopFilm(); show(bx, t.getAttribute('data-pkg')); if (sub) { sub.innerHTML = ''; } prog.forEach(function (p) { p.classList.remove('on'); }); });
    });
    if (play) {
      play.addEventListener('click', function () {
        if (!bx.classList.contains('is-film')) { st.paused = false; film(); return; }
        st.paused = !st.paused; play.setAttribute('aria-pressed', st.paused ? 'true' : 'false');
      });
    }
    // Reduced motion: the film still plays (the site keeps gentle fades for everyone), without flying chips or bounces (CSS).
    if (!mode || !('IntersectionObserver' in window)) {
      if (play && !mode) { play.closest('.bx-film').hidden = true; }
      return;
    }
    var started = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { st.visible = e.isIntersecting; if (e.isIntersecting && !started) { started = true; film(); } });
    }, { threshold: 0.4 }).observe(bx);
  }

  function init() { document.querySelectorAll('figure.bx').forEach(setup); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();

/* "Inside each package": a guided walk through each package's screens. On the screen showing, a ring moves to each marked
   part, the picture leans in and a card says what it is (the text is the hidden list .mx-spots in the HTML, so it is
   translated and read by screen readers); then the next screen. Runs while in view; Pause stops it; a dot picks a screen.
   With reduced motion the walk still runs, with fades only (no zoom or pulse, in CSS); Pause stops it. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function setupShow(sh) {
    var slides = [].slice.call(sh.querySelectorAll('.mx-slide')), dots = [].slice.call(sh.querySelectorAll('.mx-dot'));
    var pause = sh.querySelector('.mx-pause');
    var st = { n: 0, run: 0, paused: false, visible: false };
    function blocked(my) { return (st.paused || !st.visible || !!sh.closest('[hidden]')) && my === st.run; }
    function mark(n) {
      slides.forEach(function (s, i) {
        s.classList.toggle('is-on', i === n); s.classList.remove('is-zoom');
        var r = s.querySelector('.mx-ring'), c = s.querySelector('.mx-card');
        if (r) { r.classList.remove('on'); } if (c) { c.classList.remove('on'); }
      });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === n); d.setAttribute('aria-current', i === n ? 'true' : 'false'); });
      st.n = n;
    }
    async function play(n) {
      var my = ++st.run;
      mark(n);
      var s = slides[n], ring = s.querySelector('.mx-ring'), card = s.querySelector('.mx-card');
      var spots = [].slice.call(s.querySelectorAll('.mx-spots li'));
      await sleep(900);
      for (var k = 0; k < spots.length; k++) {
        while (blocked(my)) { await sleep(300); }
        if (my !== st.run) { return; }
        var x = parseFloat(spots[k].getAttribute('data-x')), y = parseFloat(spots[k].getAttribute('data-y'));
        var img = s.querySelector('img'), pic = s.querySelector('.mx-pic');
        var yy = y * img.offsetHeight / Math.max(1, pic.offsetHeight);   // the picture can be shorter than the frame
        s.style.setProperty('--zx', x + '%'); s.style.setProperty('--zy', y + '%');
        s.classList.add('is-zoom');
        ring.style.left = x + '%'; ring.style.top = Math.min(96, yy) + '%'; ring.classList.add('on');
        card.classList.remove('on');
        await sleep(350);
        card.innerHTML = '<b>' + (k + 1) + ' / ' + spots.length + '</b>' + spots[k].innerHTML;
        card.style.left = x < 52 ? 'calc(' + x + '% + 40px)' : 'auto';
        card.style.right = x < 52 ? 'auto' : 'calc(' + (100 - x) + '% + 40px)';
        card.style.top = Math.max(3, Math.min(78, yy - 6)) + '%';
        card.classList.add('on');
        await sleep(2900);
      }
      if (my !== st.run) { return; }
      s.classList.remove('is-zoom'); ring.classList.remove('on'); card.classList.remove('on');
      await sleep(spots.length ? 700 : 3200);
      while (blocked(my)) { await sleep(300); }
      if (my === st.run) { play((n + 1) % slides.length); }
    }
    dots.forEach(function (d, i) { d.addEventListener('click', function () { play(i); }); });
    if (pause) {
      pause.addEventListener('click', function () { st.paused = !st.paused; pause.setAttribute('aria-pressed', st.paused ? 'true' : 'false'); });
    }
    if (!('IntersectionObserver' in window)) { st.visible = true; play(0); return; }
    var started = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { st.visible = e.isIntersecting; if (e.isIntersecting && !started) { started = true; play(0); } });
    }, { threshold: 0.35 }).observe(sh);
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
