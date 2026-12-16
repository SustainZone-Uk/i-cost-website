/* I-Cost website visit counter (our own, no cookies, nothing stored on your device).
   Sends the page, where you came from and clicks into iCost to our own server.
   See https://i-cost.co.uk/privacy-policy/#visit-counter */
(function () {
  try {
    var n = window.navigator || {};
    if (n.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(n.userAgent || '')) return;
    var END = '/uat/public/api/visit';
    var send = function (d) {
      var body = JSON.stringify(d);
      if (n.sendBeacon && n.sendBeacon(END, new Blob([body], { type: 'text/plain' }))) return;
      var x = new XMLHttpRequest();
      x.open('POST', END, true);
      x.setRequestHeader('Content-Type', 'text/plain');
      x.send(body);
    };
    var l = window.location;
    send({ k: 'view', p: l.pathname, q: (l.search || '').slice(0, 300), r: (document.referrer || '').slice(0, 300) });
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var u;
      try { u = new URL(a.getAttribute('href'), l.href); } catch (err) { return; }
      if (u.host.replace(/^www\./, '') === l.host.replace(/^www\./, '') && u.pathname.indexOf('/uat/') === 0) {
        send({ k: 'go', p: l.pathname, t: u.pathname });
      }
    }, true);
  } catch (err) { /* counting never gets in the way */ }
})();
