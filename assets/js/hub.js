/* I-Cost integrations hub (3 Dec 2026): "what I-Cost connects to", I-Cost in the middle, the apps around it in groups,
   live pulses along the lines (a bill going to Xero, the paid date coming back...). Tap an app for what it does.
   <div class="hub" data-hub="full|compact" data-full="/integrations/"></div>
   Logos: an item with logo:'/assets/images/integrations/x.svg' shows it; otherwise our own badge (letters).
   English pages only (the es/fr/de copies drop the block). Gentle motion stays on for reduced motion (as anim.js). */
(function () {
  if (!/^en/i.test(document.documentElement.lang || 'en')) {
    document.querySelectorAll('[data-hub]').forEach(function (h) { var s = h.closest('.hub-section'); (s || h).remove(); });
    return;
  }
  // s: live = a live connection, free = included, soon = coming soon. dir: out = from I-Cost, in = into I-Cost.
  var G = [
    { k: 'accounts', n: 'Accounts', c: '#3fd6c4', side: 'l', items: [
      { k: 'xero', n: 'Xero', m: 'X', s: 'live', p: '£10 a month per company', home: 1, dir: 'out', pulse: ['Bill £1,240 → Xero', 'Paid ✓ back in I-Cost'],
        d: 'Approved supplier invoices go to Xero as draft bills, by themselves or with one click. Paid dates come back to the order, and suppliers can be told they have been paid.', w: 'Orders & deliveries › Purchase orders › Export bills' },
      { k: 'sage', n: 'Sage Accounting', m: 'S', s: 'live', home: 1, dir: 'out', pulse: ['Invoice → Sage', 'Paid ✓ back in I-Cost'],
        d: 'Connect your Sage Accounting once, then send supplier invoices and credit notes to it with one click and see when Sage says they are paid.', w: 'Orders & deliveries › Purchase orders › Export bills › Sage' },
      { k: 'qbo', n: 'QuickBooks Online', m: 'Q', s: 'free', p: 'Bills file today · direct link coming', home: 1, dir: 'out', pulse: ['Bills file → QuickBooks Online'],
        d: 'Download approved supplier invoices as a bills file in QuickBooks Online’s own import layout. A direct connection is coming.', w: 'Orders & deliveries › Purchase orders › Export bills › QuickBooks' },
      { k: 'sage50', n: 'Sage 50', m: '50', s: 'free', dir: 'out', pulse: ['Bills file → Sage 50'],
        d: 'A bills file for Sage 50 (the desktop program), with your supplier references.', w: 'Orders & deliveries › Purchase orders › Export bills › Sage' }
    ] },
    { k: 'design', n: 'Design & programme', c: '#9b8cff', side: 'l', items: [
      { k: 'revit', n: 'Autodesk® Revit®', m: 'R', s: 'free', home: 1, dir: 'in', pulse: ['Walls, floors, doors → estimate'],
        d: 'I-Cost Model Link, a free add-in on the Autodesk App Store, sends your model’s quantities by level and type into the estimate. The model stays on your computer.', w: 'My Account › Connected apps' },
      { k: 'ifc', sn: 'IFC models', n: 'IFC / BIM models', m: 'IFC', s: 'free', dir: 'in', pulse: ['IFC model → quantities'],
        d: 'Open an IFC model in the browser, turn it into estimate lines, then see the model coloured by buying stage or carbon.', w: 'Estimate › Import BIM model' },
      { k: 'bluebeam', n: 'Bluebeam Revu', m: 'BB', s: 'free', home: 1, dir: 'in', pulse: ['Markups → BOQ lines'],
        d: 'Import a Revu Markups List (CSV or XML) as BOQ lines or items, with a preview before anything is saved.', w: 'Estimate › Import BOQ' },
      { k: 'msproject', sn: 'Microsoft Project', n: 'Microsoft Project', m: 'MP', s: 'free', dir: 'out', pulse: ['Programme → MS Project'],
        d: 'Send the programme to Microsoft Project as an XML file and bring its updated dates back.', w: 'Programme' },
      { k: 'excel', sn: 'Excel & PDF', n: 'Excel, Word & PDF', m: 'XL', s: 'free', home: 1, dir: 'in', pulse: ['BOQ spreadsheet → estimate'],
        d: 'Import BOQs and item lists from Excel or CSV; download estimates, orders and reports as Excel, Word or PDF.', w: 'Estimate › Import BOQ, and every report' }
    ] },
    { k: 'ai', n: 'AI assistants', c: '#f0559a', side: 'l', items: [
      { k: 'chatgpt', n: 'ChatGPT', m: 'AI', s: 'free', home: 1, dir: 'out', pulse: ['Rough budget £1.2m → ChatGPT'],
        d: 'The free I-Cost app for ChatGPT prices a list of building items, gives a rough budget from a job’s size and works out the carbon of materials, from I-Cost’s own rate book.', w: 'i-cost.co.uk' },
      { k: 'claude', n: 'Claude', m: 'AI', s: 'free', dir: 'out', pulse: ['Carbon of materials → Claude'],
        d: 'The same free I-Cost app works in Claude: prices, rough budgets and the carbon of materials, each shown as a small dashboard.', w: 'i-cost.co.uk' }
    ] },
    { k: 'team', n: 'Your team', c: '#4fd4df', side: 'r', items: [
      { k: 'teams', n: 'Microsoft Teams', m: 'T', s: 'free', home: 1, dir: 'out', pulse: ['Site request: 20 bags of cement → Teams'],
        d: 'News goes to your team’s channel: deliveries, site requests, approvals and prices. You choose which.', w: 'My Account › Connected apps' },
      { k: 'slack', n: 'Slack', m: 'S', s: 'free', home: 1, dir: 'out', pulse: ['Price approved → Slack'],
        d: 'The same news in a Slack channel of your choice.', w: 'My Account › Connected apps' },
      { k: 'gchat', n: 'Google Chat', m: 'GC', s: 'free', dir: 'out', pulse: ['Delivery booked → Google Chat'],
        d: 'The same news in a Google Chat space.', w: 'My Account › Connected apps' },
      { k: 'calendar', sn: 'Calendars', n: 'Outlook, Google & iPhone calendars', m: 'Cal', s: 'free', home: 1, dir: 'out', pulse: ['Delivery Tue 8:00 → your calendar'],
        d: 'Deliveries and due dates appear in the calendar you already use, and keep themselves up to date.', w: 'My Account › Connected apps' },
      { k: 'whatsapp', sn: 'WhatsApp & email', n: 'WhatsApp & email', m: 'WA', s: 'free', home: 1, dir: 'out', pulse: ['PO 0142 shared on WhatsApp'],
        d: 'Share an order or a site request by WhatsApp, email or your phone’s share button, with a PDF.', w: 'Purchase orders and site requests › Share' },
      { k: 'push', sn: 'Phone alerts', n: 'Phone notifications', m: '🔔', s: 'free', dir: 'out', pulse: ['Delivery arriving → your phone'],
        d: 'I-Cost’s notices pop up on your phone like a text message.', w: 'My Account › Connected apps' },
      { k: 'maps', sn: 'Google Maps', n: 'Google Maps directions', m: 'GM', s: 'free', dir: 'out', pulse: ['Directions to site'],
        d: 'Directions to the site from orders, site requests and delivery scans.', w: 'Orders, site requests, deliveries' },
      { k: 'google', sn: 'Google sign-in', n: 'Sign in with Google', m: 'G', s: 'free', dir: 'in', pulse: ['Signed in with Google ✓'],
        d: 'Sign in with your Google account instead of a password.', w: 'Sign-in page' }
    ] },
    { k: 'data', n: 'Checks & live data', c: '#f5b942', side: 'r', items: [
      { k: 'ch', n: 'Companies House', m: 'CH', s: 'free', home: 1, dir: 'in', pulse: ['Supplier: Active ✓'],
        d: 'Check a supplier’s company in one click when you find suppliers nearby.', w: 'Suppliers › Find suppliers nearby' },
      { k: 'postcode', sn: 'Postcodes', n: 'Postcode lookup', m: 'PC', s: 'free', dir: 'in', pulse: ['AL10 9AB → Hatfield'],
        d: 'Type a postcode and the town fills itself in on the project form.', w: 'Projects › New project' },
      { k: 'weather', sn: 'Weather', n: 'Weather forecast', m: '☁', s: 'free', home: 1, dir: 'in', pulse: ['Frost Thursday: pour Friday'],
        d: 'The delivery calendar shows the weather at each site, with frost, heavy rain and strong wind warnings (MET Norway).', w: 'Orders & deliveries › Delivery calendar' },
      { k: 'becd', sn: 'BECD', n: 'BECD (UK carbon database)', m: 'BE', s: 'free', p: 'Export file · direct link asked for', dir: 'out', pulse: ['Whole life carbon → BECD file'],
        d: 'Share whole life carbon results with BECD, the UK’s free Built Environment Carbon Database (BCIS, for RICS): one button makes a file set out like BECD’s form, and you enter it in BECD yourself. We have asked BECD for a direct link.', w: 'Whole life › an assessment › Share with BECD' }
    ] }
  ];
  // what happens, step by step, and what people gain (shown when an app is picked, and in the page's list)
  var MORE = {
    xero: { how: ['You approve a supplier invoice in I-Cost.', 'I-Cost sends it to Xero as a draft bill, with the supplier and the project: by itself as each one is approved, or with one click.', 'When Xero shows it paid, the paid date comes back to the order, and the supplier can get an email in your company’s name.'],
      gain: ['No retyping invoices into Xero', 'Paid dates without chasing the accounts team', 'Suppliers stop asking whether they have been paid', 'Draft bills only: I-Cost never approves, pays or deletes anything in Xero'] },
    sage: { how: ['Your admin connects Sage Accounting once and picks the ledger account, VAT rate and payment terms from your own Sage lists.', 'Approved invoices and credit notes go to Sage with one click, or by themselves as each one is approved.', 'I-Cost asks Sage which are paid, part paid or deleted, and shows it next to each invoice.'],
      gain: ['No retyping invoices into Sage', 'VAT worked out from the rate you chose', 'An invoice is never sent twice'] },
    qbo: { how: ['You approve supplier invoices in I-Cost.', 'Download them as one bills file in QuickBooks Online’s import layout, VAT included.', 'Import the file in QuickBooks Online; I-Cost remembers which bills went out.'],
      gain: ['No typing bills in one by one', 'Up to 100 bills in one file', 'The same approved figures as in I-Cost'] },
    sage50: { how: ['You approve supplier invoices in I-Cost.', 'Download a Sage 50 file, with a suppliers file using your Sage account references.', 'Import them into Sage 50.'],
      gain: ['Supplier references made for you', 'No retyping invoices'] },
    revit: { how: ['Install the free add-in (Revit 2023 to 2027, Windows) and connect once with a short code.', 'Tick what to send: walls, floors, roofs, ceilings, doors, windows, structure and services, by level and type.', 'Check the preview in I-Cost, then save it into the estimate.'],
      gain: ['Quantities straight from the model, no take-off by hand', 'Only the totals are sent: the model stays on your computer', 'Nothing in Revit is changed'] },
    ifc: { how: ['Pick an IFC file: it is read in your browser.', 'Check the quantities as estimate lines in a preview before saving.', 'Follow the model in 3D, coloured by buying stage or by carbon.'],
      gain: ['Works with any design tool that exports IFC', 'Quantities without retyping', 'Progress you can see on the model'] },
    bluebeam: { how: ['In Revu, export the Markups List as CSV or XML.', 'Drop it on Import BOQ or Import items in I-Cost.', 'Check the preview, then add the lines.'],
      gain: ['Your take-off measurements become priced lines', 'No retyping quantities from drawings'] },
    becd: { how: ['Open a whole life carbon assessment and press Export to BECD.', 'You get an Excel file in the order of BECD’s online form: life-cycle totals (EN 15978), the RICS split by building element, and energy and water.', 'Sign in at carbon.becd.co.uk (free) and copy the figures in; you choose whether other users can see them.'],
      gain: ['Your results count towards UK carbon benchmarks', 'No re-working figures into BECD’s layout', 'No names or emails in the file'] },
    msproject: { how: ['Send the programme from I-Cost as an XML file.', 'Open it in Microsoft Project and change the dates there.', 'Bring the updated file back into I-Cost.'],
      gain: ['Planners keep working in Microsoft Project', 'Dates stay in step with orders and deliveries'] },
    excel: { how: ['Drop a BOQ or item list from Excel or CSV on Import.', 'Match the columns and check the preview, with the numbering shown live.', 'Download estimates, orders and reports as Excel, Word or PDF.'],
      gain: ['Start from the spreadsheets you already have', 'Send reports in the format people ask for'] },
    chatgpt: { how: ['Add the I-Cost app in ChatGPT.', 'Ask it to price a list of building items, give a rough budget from a job’s size, or work out the carbon of materials.', 'Each answer comes back as a small dashboard, with a page, Excel and PDF to download.'],
      gain: ['Quick guide prices from I-Cost’s own rate book', 'It never uses any company’s own prices', 'Free'] },
    claude: { how: ['Add the I-Cost app in Claude.', 'Ask for prices, a rough budget or the carbon of materials.', 'Each answer comes back as a small dashboard, with downloads.'],
      gain: ['Quick guide prices and carbon in the chat', 'It never uses any company’s own prices', 'Free'] },
    teams: { how: ['Your admin pastes the channel’s link into I-Cost once.', 'Choose what to post: deliveries, site requests, approvals and prices.', 'News appears in the channel as it happens.'],
      gain: ['The team hears about it where they already talk', 'Fewer emails and phone calls', 'Switch each kind of news on or off'] },
    slack: { how: ['Your admin pastes the channel’s link into I-Cost once.', 'Choose what to post.', 'News appears in the Slack channel as it happens.'],
      gain: ['The team hears about it where they already talk', 'Fewer emails and phone calls'] },
    gchat: { how: ['Your admin pastes the space’s link into I-Cost once.', 'Choose what to post.', 'News appears in Google Chat as it happens.'],
      gain: ['The team hears about it where they already talk', 'Fewer emails and phone calls'] },
    calendar: { how: ['Copy your calendar link from I-Cost once.', 'Add it to Outlook, Google Calendar or your iPhone.', 'Deliveries and due dates appear, and keep themselves up to date.'],
      gain: ['Deliveries next to your meetings', 'Nothing to type twice', 'Changes in I-Cost show in the calendar too'] },
    whatsapp: { how: ['Press Share on an order or a site request.', 'Pick WhatsApp, email or any app on your phone.', 'They get the details, with a PDF.'],
      gain: ['Reach site teams and suppliers on the app they use', 'No copying and pasting'] },
    push: { how: ['Allow notifications once on your phone or computer.', 'I-Cost’s notices pop up like a text message.'],
      gain: ['Hear about approvals and deliveries straight away', 'No need to keep I-Cost open'] },
    maps: { how: ['Press Directions on an order, a site request or a delivery scan.', 'Google Maps opens with the route to the site.'],
      gain: ['Drivers and staff find the site first time'] },
    google: { how: ['Connect your Google account once, or use the same email as your I-Cost login.', 'Next time, press Sign in with Google.'],
      gain: ['One less password to remember'] },
    ch: { how: ['Find suppliers near a site.', 'Press Check company.', 'See the company’s status from Companies House.'],
      gain: ['Spot dissolved or dormant companies before you order'] },
    postcode: { how: ['Type the site’s postcode on the project form.', 'The town fills itself in.'],
      gain: ['Fewer typing mistakes in addresses'] },
    weather: { how: ['Open the Delivery calendar.', 'Each day shows the forecast at each site.', 'Frost, heavy rain and strong wind are flagged.'],
      gain: ['Move a concrete pour or a crane delivery before the weather hits'] }
  };
  var TAG = { live: 'Live', free: 'Free', soon: 'Coming soon' };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var el = function (h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };

  function badge(it, g) {
    return it.logo ? '<span class="hub-logo has-img"><img src="' + esc(it.logo) + '" alt="" width="26" height="26" loading="lazy"></span>'
      : '<span class="hub-logo" style="--gc:' + g.c + '">' + esc(it.m) + '</span>';
  }
  function tag(it) { return '<span class="hub-tag ' + it.s + '">' + (it.s === 'live' ? '<i></i>' : '') + TAG[it.s] + '</span>'; }

  function mount(root) {
    var compact = root.getAttribute('data-hub') === 'compact', all = [], groups = [];
    G.forEach(function (g) {
      var items = g.items.filter(function (it) { return !compact || it.home; });
      if (items.length) groups.push({ g: g, items: items });
      items.forEach(function (it) { all.push({ it: it, g: g }); });
    });
    var free = all.filter(function (x) { return x.it.s !== 'soon'; }).length, soon = all.length - free;
    var card = function (x) {
      return '<div class="hub-g" data-g="' + x.g.k + '" style="--gc:' + x.g.c + '"><h3><i></i>' + esc(x.g.n) + '</h3><div class="hub-chips">'
        + x.items.map(function (it) { return '<button type="button" class="hub-n" data-k="' + it.k + '">' + badge(it, x.g) + '<span class="hub-nn">' + esc(it.sn || it.n) + '</span>' + tag(it) + '</button>'; }).join('')
        + '</div></div>';
    };
    var side = function (s) { return groups.filter(function (x) { return x.g.side === s; }).map(card).join(''); };
    root.innerHTML = ''
      + (compact ? '' : '<div class="hub-filters" role="group" aria-label="Show a group"><button type="button" class="on" data-f="">All</button>'
        + G.map(function (g) { return '<button type="button" data-f="' + g.k + '" style="--gc:' + g.c + '"><i></i>' + esc(g.n) + '</button>'; }).join('') + '</div>')
      + '<div class="hub-stage"><svg class="hub-lines" aria-hidden="true"></svg>'
      + '<div class="hub-col l">' + side('l') + '</div>'
      + '<div class="hub-core"><div class="hub-ring" aria-hidden="true"></div><div class="hub-core-in"><img src="/assets/images/icost-logo-200.webp" alt="" width="70" height="49"><b>I-Cost</b>'
      + '<span>' + (compact ? 'Connected to the tools you use' : all.length + ' connections') + '</span></div><div class="hub-feed" aria-hidden="true"></div></div>'
      + '<div class="hub-col r">' + side('r') + '</div></div>'
      + '<div class="hub-detail" aria-live="polite"><p class="hub-hint">' + (compact ? 'Tap an app to see what it does.' : 'Tap any app to see what it does, what it costs and where it is in I-Cost.') + '</p></div>'
      + (compact ? '<p class="hub-more"><a class="hub-cta" href="' + esc(root.getAttribute('data-full') || '/integrations/') + '">See all ' + G.reduce(function (a, g) { return a + g.items.length; }, 0) + ' integrations <span aria-hidden="true">→</span></a></p>' : '')
      + (compact ? '<p class="hub-tm">Product names are trademarks of their owners. I-Cost works with them and is not made, certified or endorsed by them. <a href="' + esc(root.getAttribute('data-full') || '/integrations/') + '#notices">Trademark notices</a></p>' : '<p class="hub-tm" id="notices">I-Cost works with these products; it is not made, certified or endorsed by their owners. Xero is a trademark of Xero Limited. Sage is a trademark of The Sage Group plc. Intuit and QuickBooks are registered trademarks of Intuit Inc. Autodesk and Revit are registered trademarks or trademarks of Autodesk, Inc., in the USA and other countries. Bluebeam and Revu are trademarks of Bluebeam, Inc., registered in the U.S. and other countries. Microsoft, Microsoft Teams, Outlook, Excel and Microsoft Project are trademarks of the Microsoft group of companies. Slack is a trademark and service mark of Slack Technologies, Inc., registered in the U.S. and in other countries. Google, Google Chat, Google Calendar and Google Maps are trademarks of Google LLC. WhatsApp is a trademark of WhatsApp LLC. iPhone is a trademark of Apple Inc., registered in the U.S. and other countries and regions. ChatGPT is a trademark of OpenAI. Claude is a trademark of Anthropic, PBC. Company details from Companies House contain public sector information licensed under the Open Government Licence v3.0. Weather data from MET Norway. Postcode data contains Ordnance Survey data © Crown copyright and database right, Royal Mail data © Royal Mail copyright and database right, and National Statistics data © Crown copyright and database right.</p>');
    var stage = root.querySelector('.hub-stage'), svg = root.querySelector('.hub-lines'), core = root.querySelector('.hub-core-in'), feed = root.querySelector('.hub-feed');
    var paths = {}, linked = {};

    // lines: from the I-Cost core to each group card
    function draw() {
      var sb = stage.getBoundingClientRect(); svg.setAttribute('viewBox', '0 0 ' + sb.width + ' ' + sb.height);
      var cb = core.getBoundingClientRect(), cx = cb.left + cb.width / 2 - sb.left, cy = cb.top + cb.height / 2 - sb.top, r = cb.width / 2;
      var h = '<defs>' + groups.map(function (x) { return '<linearGradient id="hubg-' + x.g.k + '" x1="0" x2="1"><stop offset="0" stop-color="' + x.g.c + '" stop-opacity=".15"/><stop offset=".5" stop-color="' + x.g.c + '" stop-opacity=".75"/><stop offset="1" stop-color="' + x.g.c + '" stop-opacity=".15"/></linearGradient>'; }).join('') + '</defs>';
      groups.forEach(function (x) {
        var c = root.querySelector('.hub-g[data-g="' + x.g.k + '"]'), b = c.getBoundingClientRect(), left = x.g.side === 'l';
        var ex = (left ? b.right : b.left) - sb.left, ey = b.top + b.height / 2 - sb.top, sx = cx + (left ? -r : r), sy = cy;
        var mx = (sx + ex) / 2, d = 'M' + sx.toFixed(1) + ',' + sy.toFixed(1) + ' C' + mx.toFixed(1) + ',' + sy.toFixed(1) + ' ' + mx.toFixed(1) + ',' + ey.toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1);
        h += '<path class="hub-line' + (linked[x.g.k] ? ' on' : '') + (stage.getAttribute('data-only') && stage.getAttribute('data-only') !== x.g.k ? ' dim' : '') + '" data-g="' + x.g.k + '" d="' + d + '" stroke="url(#hubg-' + x.g.k + ')" pathLength="1"/>';
      });
      svg.innerHTML = h;
      svg.querySelectorAll('.hub-line').forEach(function (p) { paths[p.getAttribute('data-g')] = p; });
    }

    // detail card
    var detail = root.querySelector('.hub-detail'), current = null;
    function show(k) {
      var x = all.filter(function (y) { return y.it.k === k; })[0]; if (!x || k === current) return; current = k;
      root.querySelectorAll('.hub-n').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-k') === k); });
      var m = MORE[k] || {}, inward = x.it.dir === 'in';
      detail.innerHTML = '<div class="hub-card" style="--gc:' + x.g.c + '"><div class="hub-card-top">' + badge(x.it, x.g) + '<div><p class="hub-cg">' + esc(x.g.n) + '</p><h4>' + esc(x.it.n) + ' ' + tag(x.it)
        + (x.it.p ? ' <span class="hub-tag price">' + esc(x.it.p) + '</span>' : (x.it.s === 'live' ? ' <span class="hub-tag price">Free</span>' : '')) + '</h4><p>' + esc(x.it.d) + '</p></div></div>'
        // a small flow: I-Cost and the app, with what moves between them
        + '<div class="hub-flow' + (inward ? ' in' : '') + '" aria-hidden="true"><span class="hub-fn"><img src="/assets/images/icost-logo-200.webp" alt="" width="22" height="15">I-Cost</span><span class="hub-ft"><i></i><em>' + esc((x.it.pulse || [''])[0]) + '</em></span><span class="hub-fn">' + badge(x.it, x.g) + esc(x.it.n) + '</span></div>'
        + (m.how ? '<div class="hub-cols"><div><h5>What happens</h5><ol class="hub-how">' + m.how.map(function (s, i) { return '<li style="--i:' + i + '"><b>' + (i + 1) + '</b><span>' + esc(s) + '</span></li>'; }).join('') + '</ol></div>'
          + '<div><h5>What you gain</h5><ul class="hub-gain">' + m.gain.map(function (s, i) { return '<li style="--i:' + (i + m.how.length) + '"><i aria-hidden="true">✓</i><span>' + esc(s) + '</span></li>'; }).join('') + '</ul></div></div>' : '')
        + (x.it.w ? '<p class="hub-where">In I-Cost: <b>' + esc(x.it.w) + '</b></p>' : '') + '</div>';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('.hub-n'); if (b) { current = null; show(b.getAttribute('data-k'));
        var r = detail.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) detail.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      var f = e.target.closest('[data-f]'); if (f) {
        root.querySelectorAll('[data-f]').forEach(function (x) { x.classList.toggle('on', x === f); });
        var g = f.getAttribute('data-f'); stage.setAttribute('data-only', g);
        root.querySelectorAll('.hub-g, .hub-line').forEach(function (x) { x.classList.toggle('dim', !!g && x.getAttribute('data-g') !== g); });
      }
    });
    root.addEventListener('mouseover', function (e) { var b = e.target.closest('.hub-n'); if (b && window.matchMedia('(hover: hover)').matches) show(b.getAttribute('data-k')); });
    root.addEventListener('focusin', function (e) { var b = e.target.closest('.hub-n'); if (b) show(b.getAttribute('data-k')); });

    // pulses: a dot runs along a group's line, the app lights up and says what moved
    var live = all.filter(function (x) { return x.it.pulse; }), n = 0, running = 0;
    function label(btn, text, cls) {
      var sb = stage.getBoundingClientRect(), b = btn.getBoundingClientRect();
      var t = el('<span class="hub-say ' + (cls || '') + '">' + esc(text) + '</span>');
      t.style.left = (b.left + b.width / 2 - sb.left) + 'px'; t.style.top = (b.top - sb.top) + 'px';
      stage.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
      feed.textContent = text; feed.classList.remove('go'); void feed.offsetWidth; feed.classList.add('go');
    }
    function run(path, back, col, done) {
      var dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 5); dot.setAttribute('class', 'hub-dot'); dot.style.fill = col; dot.style.color = col; svg.appendChild(dot);
      var L = path.getTotalLength(), t0 = performance.now(), dur = 1100;
      (function step(t) {
        var k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, p = path.getPointAtLength((back ? 1 - e : e) * L);
        dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
        if (k < 1) requestAnimationFrame(step); else { dot.remove(); done(); }
      })(t0);
    }
    function pulse() {
      if (document.hidden || !root.hub_on || running > 2) return;
      var only = stage.getAttribute('data-only') || '';
      var pool = live.filter(function (x) { return !only || x.g.k === only; }); if (!pool.length) return;
      var x = pool[n++ % pool.length], btn = root.querySelector('.hub-n[data-k="' + x.it.k + '"]'), path = paths[x.g.k], wide = getComputedStyle(svg).display !== 'none';
      if (!btn) return; running++;
      var hit = function (text, cls) { btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); label(btn, text, cls); };
      var finish = function () { running--; };
      if (!wide || !path) { hit(x.it.pulse[0]); setTimeout(function () { if (x.it.pulse[1]) hit(x.it.pulse[1], 'back'); finish(); }, 1500); return; }
      var inward = x.it.dir === 'in';
      run(path, inward, x.g.c, function () {
        if (!inward) hit(x.it.pulse[0]); else { core.classList.remove('hit'); void core.offsetWidth; core.classList.add('hit'); hit(x.it.pulse[0]); }
        if (x.it.pulse[1]) setTimeout(function () { run(path, true, '#5fd38a', function () { core.classList.remove('hit'); void core.offsetWidth; core.classList.add('hit'); hit(x.it.pulse[1], 'back'); finish(); }); }, 700);
        else finish();
      });
    }
    // shuffle a little so neighbours do not repeat
    live.sort(function (a, b) { return (a.it.k.charCodeAt(0) * 7 % 11) - (b.it.k.charCodeAt(0) * 7 % 11); });

    // the story: the apps float about, unconnected and grey; I-Cost appears; each group is connected in turn
    // (its line draws out, its apps snap into place and light up, the counter ticks), then the live pulses start
    var chips = [].slice.call(root.querySelectorAll('.hub-n')), small = window.matchMedia('(max-width: 860px)').matches;
    chips.forEach(function (b, i) {
      var left = !!b.closest('.hub-col.l'), a = small ? 36 : 150, rnd = function (s) { var x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
      b.style.setProperty('--sx', ((left ? -1 : 1) * rnd(1) * a * .9 + (rnd(2) - .5) * a * .5).toFixed(0) + 'px');
      b.style.setProperty('--sy', ((rnd(3) - .5) * a * .9).toFixed(0) + 'px');
      b.style.setProperty('--sr', ((rnd(4) - .5) * 24).toFixed(1) + 'deg');
      b.style.setProperty('--fd', (rnd(5) * 3).toFixed(2) + 's');
      b.classList.add('loose');
    });
    var counter = root.querySelector('.hub-core-in span'), done = 0, finalText = counter.textContent;
    var start = function () {
      if (root.hub_on) return; root.hub_on = true; root.classList.add('hub-on'); draw();
      var t = 700;
      groups.forEach(function (x) {
        setTimeout(function () {
          linked[x.g.k] = 1; var p = paths[x.g.k]; if (p) p.classList.add('on');
          feed.textContent = 'Connecting ' + x.g.n.toLowerCase() + '…'; feed.classList.remove('go'); void feed.offsetWidth; feed.classList.add('go');
          root.querySelector('.hub-g[data-g="' + x.g.k + '"]').classList.add('linked');
          [].slice.call(root.querySelectorAll('.hub-g[data-g="' + x.g.k + '"] .hub-n')).forEach(function (b, j) {
            setTimeout(function () {
              b.classList.remove('loose'); b.classList.add('snap'); done++;
              counter.textContent = 'Connecting… ' + done + ' / ' + all.length;
              setTimeout(function () { b.classList.remove('snap'); }, 900);
            }, 500 + j * 110);
          });
        }, t);
        t += 600 + x.items.length * 110;
      });
      setTimeout(function () {
        counter.textContent = finalText; core.classList.remove('hit'); void core.offsetWidth; core.classList.add('hit'); root.classList.add('hub-ready');
        pulse(); setInterval(pulse, 1700);
        if (!current) show(all[0].it.k);   // open the first app's card, so people see what a card tells them
      }, t + 500);
    };
    window.addEventListener('resize', function () { if (root.hub_on) draw(); });
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (root.hub_on) draw(); }).observe(stage);
    if (!('IntersectionObserver' in window)) { start(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { start(); io.disconnect(); } }); }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    io.observe(root);
  }
  document.querySelectorAll('.hub[data-hub]').forEach(mount);
  // the header picture on the Integrations page: I-Cost's own screens for each kind of integration, one after another,
  // with the apps it works with popping up around the frame (no third-party screens or logos: their rules)
  var SCREENS = [
    { img: '/assets/images/live/xero.webp', w: 1100, h: 692, t: 'I-Cost · Bills for Xero', cap: 'Approved invoices go straight to your accounts', apps: ['xero', 'sage', 'qbo'] },
    { img: '/assets/images/live/revit-send.webp', w: 620, h: 708, t: 'I-Cost Model Link · in Revit', cap: 'Model quantities into the estimate', apps: ['revit', 'ifc'] },
    { img: '/assets/images/modules/est-import.webp', w: 1100, h: 849, t: 'I-Cost · Import BOQ', cap: 'Spreadsheets and markups become priced lines', apps: ['excel', 'bluebeam'] },
    { img: '/assets/images/live/programme.webp', w: 1100, h: 473, t: 'I-Cost · Programme', cap: 'Dates out to Project, news to your team', apps: ['msproject', 'calendar', 'teams'] }
  ];
  function screens(o) {
    var find = function (k) { var r = null; G.forEach(function (g) { g.items.forEach(function (it) { if (it.k === k) r = { it: it, g: g }; }); }); return r; };
    o.innerHTML = '<div class="hs-frame"><div class="hs-bar"><i></i><i></i><i></i><span data-hs-t>' + esc(SCREENS[0].t) + '</span><b>Live</b></div><div class="hs-shots">'
      + SCREENS.map(function (s, i) { return '<img src="' + s.img + '" alt="" width="' + s.w + '" height="' + s.h + '"' + (i ? ' loading="lazy"' : '') + ' class="' + (s.h > s.w ? 'tall' : '') + '">'; }).join('')
      + '</div><p class="hs-cap" data-hs-cap></p></div><div class="hs-chips" data-hs-chips></div><div class="hs-dots">' + SCREENS.map(function () { return '<i></i>'; }).join('') + '</div>';
    var shots = o.querySelectorAll('.hs-shots img'), dots = o.querySelectorAll('.hs-dots i'), chips = o.querySelector('[data-hs-chips]'), i = -1;
    var spots = ['left:0;top:14%', 'right:0;top:30%', 'left:2%;top:68%', 'right:2%;top:80%'];   // inside the picture's edges, never off the page
    function go() {
      i = (i + 1) % SCREENS.length; var s = SCREENS[i];
      shots.forEach(function (im, j) { im.classList.toggle('on', j === i); }); dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
      o.querySelector('[data-hs-t]').textContent = s.t;
      var cap = o.querySelector('[data-hs-cap]'); cap.textContent = s.cap; cap.classList.remove('go'); void cap.offsetWidth; cap.classList.add('go');
      chips.innerHTML = s.apps.map(function (k, j) { var x = find(k); if (!x) return ''; var sp = spots[j % spots.length];
        return '<span class="hs-chip" style="' + sp + ';--gc:' + x.g.c + ';animation-delay:' + (0.5 + j * 0.35) + 's">' + badge(x.it, x.g) + esc(x.it.n) + '</span>'; }).join('');
    }
    go(); setInterval(function () { if (!document.hidden) go(); }, 4800);
  }
  document.querySelectorAll('[data-hub-screens]').forEach(screens);

})();
