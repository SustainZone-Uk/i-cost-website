(() => {
  'use strict';
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  const closeMenu = (restoreFocus = false) => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('is-open');
    if (restoreFocus) toggle.focus();
  };
  document.documentElement.classList.add('js');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  const desktop = window.matchMedia('(min-width: 861px)');
  desktop.addEventListener('change', () => closeMenu());

  // Progressive enhancement: all four captioned screenshots remain visible without JS.
  const tabs = [...document.querySelectorAll('[data-view]')];
  const panels = [...document.querySelectorAll('.workflow-panel')];
  const tablist = document.querySelector('.workflow-tabs');
  if (tablist) {
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Explore the I-Cost workflow');
  tabs.forEach(tab => tab.setAttribute('role', 'tab'));
  panels.forEach(panel => panel.setAttribute('role', 'tabpanel'));
  const selectView = index => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectView(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectView(next);
      tabs[next].focus();
    });
  });
  selectView(0);
  }

  // Preserve the original subtle reveal, without hiding content if scripting fails.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.animate([{ opacity: 0.55, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 400, easing: 'ease-out' });
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  }
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();

/* web83 (owner 7 Dec 2026): in South and Southeast Asia I-Cost is priced by quotation after the 7-day free trial;
   web106 (owner 23 Dec 2026): all of Asia, including the Middle East (not Russia, Turkey, Cyprus, Iran, North Korea)
   (the UK prices are too high there). Only visitors whose device time zone is in that region see a short notice
   and "Quote" instead of the £ amounts on the price cards; everyone else, search engines and AI tools get the page
   exactly as written. Same country list as the app (App\Support\PriceRegion). Try it with ?region=quote, undo
   with ?region=uk (kept for the visit). */
(() => {
  const ZONES = ['Asia/Kolkata', 'Asia/Calcutta', 'Asia/Colombo', 'Asia/Karachi', 'Asia/Dhaka', 'Asia/Dacca', 'Asia/Kathmandu',
    'Asia/Katmandu', 'Asia/Thimphu', 'Asia/Thimbu', 'Indian/Maldives', 'Asia/Kabul', 'Asia/Kuala_Lumpur', 'Asia/Kuching',
    'Asia/Jakarta', 'Asia/Pontianak', 'Asia/Makassar', 'Asia/Ujung_Pandang', 'Asia/Jayapura', 'Asia/Manila',
    'Asia/Ho_Chi_Minh', 'Asia/Saigon', 'Asia/Bangkok', 'Asia/Phnom_Penh', 'Asia/Vientiane', 'Asia/Yangon', 'Asia/Rangoon',
    'Asia/Dili', 'Asia/Singapore', 'Singapore', 'Asia/Brunei', 'Asia/Hong_Kong', 'Hongkong', 'Asia/Macau', 'Asia/Macao',
    'Asia/Shanghai', 'Asia/Chongqing', 'Asia/Chungking', 'Asia/Harbin', 'Asia/Urumqi', 'Asia/Kashgar', 'PRC', 'Asia/Taipei',
    'ROC', 'Asia/Tokyo', 'Japan', 'Asia/Seoul', 'ROK', 'Asia/Ulaanbaatar', 'Asia/Ulan_Bator', 'Asia/Hovd', 'Asia/Choibalsan',
    'Asia/Almaty', 'Asia/Qostanay', 'Asia/Qyzylorda', 'Asia/Aqtobe', 'Asia/Aqtau', 'Asia/Atyrau', 'Asia/Oral', 'Asia/Tashkent',
    'Asia/Samarkand', 'Asia/Ashgabat', 'Asia/Ashkhabad', 'Asia/Bishkek', 'Asia/Dushanbe', 'Asia/Tbilisi', 'Asia/Yerevan',
    'Asia/Baku', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Qatar', 'Asia/Muscat', 'Asia/Kuwait', 'Asia/Bahrain', 'Asia/Aden',
    'Asia/Baghdad', 'Asia/Amman', 'Asia/Beirut', 'Asia/Damascus', 'Asia/Jerusalem', 'Asia/Tel_Aviv', 'Israel', 'Asia/Gaza',
    'Asia/Hebron'];
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { zone = ''; }
  let choice = (location.search.match(/[?&]region=(quote|uk)\b/) || [])[1] || '';
  try {
    if (choice) sessionStorage.setItem('icost-region', choice); else choice = sessionStorage.getItem('icost-region') || '';
  } catch (e) { /* private mode: no memory, fine */ }
  if (!(choice ? choice === 'quote' : ZONES.includes(zone))) return;

  const QUOTE_URL = 'https://www.i-cost.co.uk/uat/public/get-a-quote';
  const TRIAL_URL = 'https://www.i-cost.co.uk/uat/public/register';
  document.documentElement.classList.add('quote-region');
  const style = document.createElement('style');
  style.textContent = '.quote-region .bx-tab small,.quote-region .bx-plus{display:none!important}'
    + '.qr-bar{background:#e6f4f3;color:#0b2340;border-bottom:1px solid #b9dedb;font:500 15px/1.45 inherit;padding:12px 16px}'
    + '.qr-bar .qr-in{max-width:1180px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;justify-content:space-between}'
    + '.qr-bar p{margin:0;flex:1 1 420px;color:#0b2340!important;opacity:1!important;transform:none!important}.qr-bar strong{font-weight:800;color:#0b2340!important}.qr-bar small{display:block;color:#3f5163!important;font-size:13px;margin-top:2px}'
    + '.qr-bar .qr-acts{display:flex;gap:8px;flex-wrap:wrap}'
    + '.qr-bar a{display:inline-block;padding:9px 16px;border-radius:8px;font-weight:700;text-decoration:none;white-space:nowrap}'
    + '.qr-bar a.qr-main{background:#148189;color:#fff}.qr-bar a.qr-alt{background:#fff;color:#0b2340;border:1px solid #b9dedb}'
    + '.qr-bar a:focus-visible{outline:3px solid #0b2340;outline-offset:2px}'
    + '.quote-region .price .amount.qr-amount{font-size:.8em}';
  document.head.appendChild(style);

  const run = () => {
    const main = document.querySelector('main') || document.body;
    if (!document.querySelector('.qr-bar')) {
      const bar = document.createElement('div');
      bar.className = 'qr-bar';
      bar.setAttribute('role', 'note');
      bar.innerHTML = '<div class="qr-in"><p><strong>Priced by quotation in your region.</strong> '
        + 'In Asia and the Middle East, start with the 7-day free trial (no bank card), then we send you a price for your team.'
        + '<small>The £ prices on this site are our UK prices.</small></p>'
        + '<span class="qr-acts"><a class="qr-main" href="' + QUOTE_URL + '">Ask for a quote</a>'
        + '<a class="qr-alt" href="' + TRIAL_URL + '">Start free trial</a></span></div>';
      main.insertBefore(bar, main.firstChild);
    }
    // Price cards (pricing page): "Quote, after your free trial" instead of the £ amount
    document.querySelectorAll('.price').forEach(card => {
      const amount = card.querySelector('.amount');
      const per = card.querySelector('.per');
      if (amount && /£/.test(amount.textContent)) {
        amount.textContent = 'Quote';
        amount.classList.add('qr-amount');
        if (per) per.textContent = 'after your 7-day free trial';
      }
    });
    // Package names with a price under them (pricing page "Inside each package")
    document.querySelectorAll('.mx-name small').forEach(s => { if (/£/.test(s.textContent)) s.textContent = 'priced by quotation'; });
    // Homepage line under the hero buttons
    document.querySelectorAll('.trial-note').forEach(note => {
      note.childNodes.forEach(n => {
        if (n.nodeType === 3 && /£\s?35/.test(n.nodeValue)) {
          n.nodeValue = n.nodeValue.replace(/£\s?35 \/ USER \/ MONTH FOR EVERYTHING · MODULES FROM £\s?25/, 'PRICED BY QUOTATION IN YOUR REGION');
        }
      });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
