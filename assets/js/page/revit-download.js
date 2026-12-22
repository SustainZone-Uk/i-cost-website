// Moved out of the page (22 Dec 2026) so the site can ban inline scripts (Content-Security-Policy).
(function () {
  var box = document.getElementById('afterDownload'), toast = document.getElementById('dlToast');
  toast.querySelector('button').addEventListener('click', function () { toast.hidden = true; });
  toast.querySelector('a').addEventListener('click', function () { toast.hidden = true; });
  document.querySelectorAll('a[download][href$="Setup.zip"]').forEach(function (a) {
    a.addEventListener('click', function () {
      box.classList.add('is-active'); box.querySelector('.dl-status').hidden = false;
      var r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) toast.hidden = false;   // the box above is off screen
    });
  });
})();
