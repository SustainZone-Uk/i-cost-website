// Moved out of the page (22 Dec 2026) so the site can ban inline scripts (Content-Security-Policy).
(() => {
  const t = document.getElementById('turnover'), l = document.getElementById('leak'), o = document.getElementById('calc-out');
  const run = () => { const v = Math.max(0, parseFloat(t.value) || 0) * 1e6 * Math.max(0, parseFloat(l.value) || 0) / 100; o.textContent = '£' + Math.round(v).toLocaleString('en-GB'); };
  t.addEventListener('input', run); l.addEventListener('input', run); run();
})();
