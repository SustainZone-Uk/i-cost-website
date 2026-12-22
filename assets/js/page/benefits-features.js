// Moved out of the page (22 Dec 2026) so the site can ban inline scripts (Content-Security-Policy).
(() => {
  const box = document.getElementById('all-features');
  box.querySelectorAll('.af-chip').forEach(chip => chip.addEventListener('click', () => {
    box.querySelectorAll('.af-chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    const role = chip.dataset.role;
    box.classList.toggle('af-filtered', !!role);
    box.querySelectorAll('.af-group li').forEach(li => {
      const roles = li.dataset.roles.split(' ');
      li.classList.toggle('is-match', !!role && (roles.includes(role) || (role !== 'hl' && roles.includes('all'))));
    });
  }));
})();
