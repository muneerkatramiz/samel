(function () {
  var cf = document.getElementById('samel-app-cfg'), host = document.getElementById('samel-app');
  if (!cf || !host || host.shadowRoot) return;
  var C; try { C = JSON.parse(cf.textContent); } catch (e) { return; }
  var TX = C.tax || {};
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style></style><div class="splash" id="splash"><div class="splash-shape one"></div><div class="splash-shape two"></div><img src="' + (C.splashLogo || C.logo || '') + '" alt="صامل"><span>بيع، اشترِ، وخلّها على صامل</span></div><div class="app" dir="rtl"><main id="v"></main><nav id="nav"></nav><div class="toast" id="toast"></div></div>';
  var $ = function (i) { return root.getElementById(i); };
  root.querySelector('style').textContent = C.css;
  root.querySelector('.app').style.setProperty('--g', C.color || '#064b2e');
  if (!sessionStorage.getItem('samel_splash_seen')) { window.setTimeout(function () { var sp = $('splash'); if (sp) sp.classList.add('out'); sessionStorage.setItem('samel_splash_seen', '1'); }, 1050); } else { var firstSplash = $('splash'); if (firstSplash) firstSplash.remove(); }

  /* ---------- أدوات ---------- */
  var P = {
    cars: '<path d="M5 16l1.5-5a2 2 0 0 1 1.9-1.4h7.2a2 2 0 0 1 1.9 1.4L19 16"/><rect x="3" y="16" width="18" height="4" rx="1.5"/><path d="M7.5 18h.01M16.5 18h.01"/>',
    realestate: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
    electronics: '<rect x="3" y="5" width="13" height="10" rx="1.5"/><path d="M8 19h3"/><rect x="17" y="9" width="4" height="10" rx="1"/>',
    motorcycles: '<circle cx="6" cy="16" r="3"/><circle cx="18" cy="16" r="3"/><path d="M6 16l4-7h5l3 7M10 9 9 7H7"/>',
    bikes: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h4l4 8M10 8H8M13 12l-3 4"/>',
    furniture: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v5H3z"/><path d="M6 17v2M18 17v2"/>',
    appliances: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M6 10h12M9 6v1M9 13v3"/>',
    clothes: '<path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
    rent: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><circle cx="12" cy="14" r="2"/><path d="M12 16v3"/>',
    jobs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    services: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 20h20"/>',
    gamepad: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5M16 11h.01M18 14h.01"/>',
    sports: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>',
    paw: '<circle cx="6" cy="11" r="1.8"/><circle cx="10" cy="6.5" r="1.8"/><circle cx="14" cy="6.5" r="1.8"/><circle cx="18" cy="11" r="1.8"/><path d="M12 12c-3 0-5 3-5 5.5 0 1.8 2 2 3.5 1.5l1.5-.5 1.5.5c1.5.5 3.5.3 3.5-1.5C17 15 15 12 12 12z"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v15h-6a3 3 0 0 0-2 1 3 3 0 0 0-2-1H4z"/><path d="M12 5v15"/>',
    food: '<path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7a2 2 0 0 1-2 2M18 21V3c-3 1-4 4-4 8h4"/>',
    beauty: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/>',
    business: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 21v-5h6v5M8 7h2M14 7h2M8 11h2M14 11h2"/>',
    edu: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
    seeker: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 11-5.5"/><circle cx="17" cy="17" r="3"/><path d="m22 22-2.8-2.8"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.8l-5.4 3 1.1-6.1L3.2 9.4l6.1-.8z"/>',
    commercial: '<path d="M3 11v3l12 5V6z"/><path d="M15 9a3 3 0 0 1 0 6M6 15v4"/>',
    stores: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v8h14v-8"/>',
    filter: '<path d="M3 5h18M6 12h12M10 19h4"/>',
    home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/>',
    list: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
    back: '<path d="M5 12h14M13 6l6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.500l-6.8 4"/>',
    cond: '<path d="M20 6 9 17l-5-5"/>', rocket: '<path d="M5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.500M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-4-4zM9 12 5 11l2-3h4"/>',
    eyeoff: '<path d="M3 3l18 18M10.5 6.200A9 9 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3 3.500M6.5 7.500A15 15 0 0 0 3 12s4 6 9 6a8 8 0 0 0 3-.6"/>',
    eye: '<path d="M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="3"/>', wa: '<path d="M21 16.900v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.700c.1 1 .4 1.9.7 2.800a2 2 0 0 1-.5 2.100L8 9.900a16 16 0 0 0 6 6l1.3-1.300a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'
  };
  function ic(n, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round">' + (P[n] || P[(TX[n] || {}).i] || '') + '</svg>'; }
  /* أيقونات الأقسام الملوّنة (فلات) */
  var D='#006478',T='#2abb9b',M='#009682',G='#bef4fa',Y='#ffd103',O='#ffb800',K='#006400',B='#3c1e1e',W='#fff';
  function r(x,y,w,h,f,q){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(q||0)+'" fill="'+f+'"/>';}
  function c(x,y,q,f){return '<circle cx="'+x+'" cy="'+y+'" r="'+q+'" fill="'+f+'"/>';}
  function p(d,f){return '<path d="'+d+'" fill="'+f+'"/>';}
  function l(d,s,w){return '<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+(w||3)+'" stroke-linecap="round" stroke-linejoin="round"/>';}
  function wheels(){return c(13,35,6,B)+c(35,35,6,B)+c(13,35,2.5,G)+c(35,35,2.5,G);}
  var F={
    stores:p('M6 9h36l3 9H3z',D)+r(6,18,36,24,T)+r(15,4,18,11,Y)+r(9,23,9,14,G,4)+r(30,23,9,14,G,4)+r(20,23,8,19,M)+r(22,25,4,8,G)+r(3,42,42,3,D)+c(8,36,4,K)+c(40,36,4,K)+r(5,39,6,5,O)+r(37,39,6,5,O),
    commercial:p('M8 19h10l20-10v30L18 29H8z',Y)+r(36,7,6,34,D,3)+r(5,18,8,12,T,3)+p('M14 29h7l3 13h-7z',M),
    cars:p('M10 24l4-11h20l4 11z',D)+p('M15 22l2-6h14l2 6z',G)+r(5,23,38,13,T,5)+r(8,27,7,4,Y,2)+r(33,27,7,4,Y,2)+r(9,35,7,7,B,2)+r(32,35,7,7,B,2),
    motorcycles:wheels()+p('M11 33l8-12h13l3 14H20z',T)+r(15,18,13,5,B,2)+l('M36 34L31 13h-6',D)+c(33,18,3,Y),
    realestate:r(10,6,28,38,T,2)+r(10,6,28,5,D)+r(15,15,7,7,G)+r(26,15,7,7,G)+r(15,26,7,7,G)+r(26,26,7,7,G)+r(20,36,8,8,Y)+r(5,43,38,3,D),
    rent:r(10,21,28,22,T)+p('M4 24L24 7l20 17z',D)+r(19,29,10,14,M)+c(34,32,6,Y)+l('M34 36v8h4',O),
    jobs:l('M18 15V9h12v6',D,4)+r(5,14,38,27,T,5)+r(5,24,38,4,D)+r(20,21,8,10,Y,2),
    services:l('M12 38L29 21',D,8)+c(32,17,10,D)+p('M30 5l8 0-7 11 10 6 4-8V5z',W)+c(12,38,3,Y),
    mobile:r(12,4,24,40,D,5)+r(15,9,18,28,G)+p('M15 9h8l10 12v8z',W)+c(24,41,2,Y),
    laptop:r(8,8,32,25,D,3)+r(11,11,26,19,G)+p('M14 11h8l13 19h-8z',W)+p('M3 35h42l-3 6H6z',T)+r(19,35,10,3,Y),
    gamepad:r(4,15,40,22,D,11)+r(11,24,12,4,W,1)+r(15,20,4,12,W,1)+c(33,22,3,Y)+c(36,29,3,T),
    sports:r(12,21,24,6,D)+r(6,12,8,24,T,3)+r(34,12,8,24,T,3)+r(2,18,5,12,Y,2)+r(41,18,5,12,Y,2),
    electronics:r(3,8,34,24,D,3)+r(6,11,28,18,G)+r(17,32,6,7,M)+r(10,39,20,3,M)+r(30,18,14,25,T,3)+c(37,35,4,Y),
    appliances:r(11,4,26,40,T,4)+r(11,18,26,3,D)+r(16,9,3,6,Y)+r(16,25,3,11,Y),
    furniture:r(9,12,30,20,T,6)+r(4,23,10,15,M,4)+r(34,23,10,15,M,4)+r(11,28,26,10,D,2)+r(9,38,4,5,B)+r(35,38,4,5,B)+r(19,16,10,9,Y,3),
    clothes:p('M16 6L4 13l5 10 5-2v22h20V21l5 2 5-10-12-7z',T)+p('M17 6h14c-1 9-13 9-14 0z',D)+r(27,24,5,6,Y),
    paw:c(10,21,5,D)+c(19,11,5,D)+c(30,11,5,D)+c(39,21,5,D)+p('M24 21c-9 0-16 12-12 18 3 4 8 1 12 1s9 3 12-1c4-6-3-18-12-18z',T),
    book:p('M4 9q11-4 20 3 9-7 20-3v30q-11-3-20 3-9-6-20-3z',D)+p('M8 13q9-2 14 3v21q-7-4-14-3zM40 13q-9-2-14 3v21q7-4 14-3z',G)+r(31,10,5,15,Y),
    food:p('M6 23c0-22 36-22 36 0z',O)+r(5,25,38,6,K,3)+r(7,32,34,4,B,2)+p('M7 37h34q0 7-7 7H14q-7 0-7-7z',Y),
    beauty:r(15,18,18,26,T,4)+r(19,11,10,7,D)+r(17,5,17,6,D,2)+r(19,25,10,10,W,2)+l('M24 27v6M21 30h6',M,2)+c(39,12,3,Y),
    business:r(6,13,22,31,D,2)+r(24,5,18,39,T,2)+r(11,19,5,5,G)+r(19,19,5,5,G)+r(11,29,5,5,G)+r(29,11,8,5,G)+r(29,21,8,5,G)+r(29,33,8,11,Y),
    edu:p('M3 17L24 7l21 10-21 10z',D)+p('M11 23l13 6 13-6v12c-6 7-20 7-26 0z',T)+l('M41 20v14',O)+c(41,36,3,Y),
    seeker:c(18,13,8,M)+p('M4 42c0-24 28-24 28 0z',T)+l('M37 34l7 8',D,5)+c(32,28,9,D)+c(32,28,6,G),
    star:p('M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z',Y)+p('M24 4l6 13 14 2-10 10 3 14-13-7z',O)
  };
  function fi(k){var n=F[k]?k:(TX[k]||{}).i;return F[n]?'<svg class="fi" viewBox="0 0 48 48" aria-hidden="true">'+F[n]+'</svg>':ic(k,1.3);}
  var HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.800A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/></svg>';
  function cx(k) { return 'x' + (Object.keys(C.cats).indexOf(k) % 8); }
  function pr(a) { return a.au ? kd(a.au.cur) : (a.p > 0 ? kd(a.p) : 'السعر بالتواصل'); }
  function subName(a) { var T = TX[a.cat]; return (T && T.s && T.s[a.sub]) || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function kd(n) { return 'KD ' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 3 }); }
  function ago(ts) {
    var s = Math.max(0, Date.now() / 1000 + off - ts);
    if (s < 60) return 'الحين'; if (s < 3600) return 'قبل ' + Math.floor(s / 60) + ' دقيقة';
    if (s < 86400) return 'قبل ' + Math.floor(s / 3600) + ' ساعة'; return 'قبل ' + Math.floor(s / 86400) + ' يوم';
  }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function api(a, d) {
    return fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ t: C.token, a: a }, d || {})) })
      .then(function (r) { return r.json().catch(function () { return { error: 'x', msg: 'خطأ غير متوقع' }; }); })
      .catch(function () { return { error: 'net', msg: 'تعذّر الاتصال، تأكد من الإنترنت.' }; });
  }
  function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  var off = C.now - Date.now() / 1000;
  var favs = ls('samel_fav') || [], tickT, pollT;
  function byId(id) { return C.ads.filter(function (a) { return a.id == id; })[0]; }
  function wa(num, text) { return 'https://wa.me/' + String(num).replace(/\D/g, '') + (text ? '?text=' + encodeURIComponent(text) : ''); }

  /* ---------- عرض بعرض الشاشة كاملًا ---------- */
  function fit() {
    var st = function (k, v) { host.style.setProperty(k, v, 'important'); };
    st('position', 'relative'); st('left', '0px'); st('max-width', 'none'); st('margin-left', '0'); st('margin-right', '0');
    st('width', document.documentElement.clientWidth + 'px');
    st('left', -host.getBoundingClientRect().left + 'px');
    st('--ab', document.body.classList.contains('admin-bar') && window.innerWidth > 782 ? '32px' : '0px');
  }
  fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit);

  /* ---------- نماذج للأقسام الفارغة ---------- */
  var CITY = ['حولي', 'السالمية', 'الفروانية', 'الأحمدي'];
  Object.keys(C.cats).forEach(function (k, c) {
    if (C.ads.some(function (a) { return a.cat === k; })) return;
    ((C.ex || {})[k] || []).forEach(function (r, i) {
      C.ads.push({ id: -(c * 1000 + i + 1), t: r[0], d: 'هذا نموذج يوضح شكل الإعلان في قسم ' + C.cats[k] + '، وليس عرضًا حقيقيًا للبيع.', p: r[1], city: r[4] || CITY[i % 4], cat: k, sub: r[2], at: r[3] || {}, cond: 'used', v: 0, f: 0, img: '', ts: C.now, contact: '', demo: 1, sample: 1 });
    });
  });

  if (!C.ads.some(function (a) { return a.au && a.au.end > C.now; })) {
    [['cars', 'لاندكروزر 2021 للمزاد', 9000, 9600, 5], ['mobiles', 'آيفون مستعمل نظيف للمزاد', 100, 135, 2], ['home', 'طقم كنب مودرن للمزاد', 80, 110, 26]].forEach(function (r, i) {
      var bids = [['أبو فهد', r[3], C.now - 300], ['نورة', Math.round((r[2] + r[3]) / 2), C.now - 2400]];
      C.ads.push({ id: -(900001 + i), t: r[1], d: 'مزاد تجريبي للتجربة فقط، والمزايدات فيه لا تُحفظ.', p: r[3], city: 'حولي', cat: r[0], cond: 'used', v: 0, f: 0, img: '', ts: C.now, contact: '', demo: 1, sample: 1, au: { start: r[2], cur: r[3], end: C.now + r[4] * 3600, bids: bids, n: 2 } });
    });
  }
  function left(end) {
    var s = Math.max(0, Math.floor(end - (Date.now() / 1000 + off))), z = function (n) { return String(n).padStart(2, '0'); };
    return s ? '⏱ ' + z(Math.floor(s / 3600)) + ':' + z(Math.floor(s / 60) % 60) + ':' + z(s % 60) : 'انتهى';
  }
  setInterval(function () { root.querySelectorAll('.cd').forEach(function (e) { e.textContent = left(Number(e.dataset.end)); }); }, 1000);
  var used = {};
  C.ads.forEach(function (a) {
    var l = (C.demo || {})[a.cat];
    if (a.demo && !a.img && l && l.length) { used[a.cat] = used[a.cat] || 0; a.img = l[used[a.cat]++ % l.length]; }
  });
  window.__samelAds = C.ads;
  window.addEventListener('samel-open-ad', function (e) { if (byId(e.detail)) { go('detail', { id: e.detail }); host.scrollIntoView(); } });

  /* ---------- تنقل ---------- */
  var S = { view: 'home', stack: [], p: {} };
  function go(view, p, noPush) {
    if (!noPush) { S.stack.push({ view: S.view, p: S.p }); history.pushState({ samel: 1 }, ''); }
    S.view = view; S.p = p || {}; draw();
    var r = host.getBoundingClientRect(); if (r.top < 0) window.scrollBy(0, r.top);
  }
  function back() { var x = S.stack.pop(); if (x) { S.view = x.view; S.p = x.p; draw(); } else go('home', {}, true); }
  function tab(view) { S.stack = []; go(view, {}, true); }

  /* ---------- مكوّنات ---------- */
  function photo(a) { return a.img ? '<img loading="lazy" alt="" src="' + esc(a.img) + '">' : '<div class="noimg c-' + esc(a.cat) + ' ' + cx(a.cat) + '">' + ic(a.cat, 1.1) + '</div>'; }
  function active(a) { return a.au && a.au.end > Date.now() / 1000 + off; }
  function card(a) {
    var fv = favs.indexOf(a.id) > -1;
    return '<article class="card" tabindex="0" data-act="open" data-id="' + a.id + '"><div class="ph">' + photo(a) +
      '<button class="hrt' + (fv ? ' on' : '') + '" data-act="fav" data-id="' + a.id + '" aria-label="المفضلة">' + HEART + '</button>' +
      (a.au ? '<span class="cd" data-end="' + a.au.end + '">' + left(a.au.end) + '</span>' : '') + (a.demo ? '<span class="bd demo-badge">' + (a.sample ? 'نموذج' : 'عرض تجريبي') + '</span>' : (active(a) ? '<span class="live">مباشر</span>' : '<span class="bd">' + ago(a.ts) + '</span>')) + '</div>' +
      '<div class="ci"><h3>' + esc(a.t) + '</h3><div class="loc">' + esc(a.city) + '</div><div class="pr">' + pr(a) + '</div>' + (a.au ? '<span class="bidbtn">زايد الآن</span>' : '') + '</div></article>';
  }
  function bar(title, sub, right) {
    return '<div class="bar"><button class="ib" data-act="back" aria-label="رجوع">' + ic('back') + '</button><h1>' + esc(title) + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</h1>' + (right || '<span style="width:36px"></span>') + '</div>';
  }
  function match(a, f) {
    if (f.cat && a.cat !== f.cat) return false; if (f.f && !a.f) return false; if (f.cond && a.cond !== f.cond) return false;
    if (f.au && !a.au) return false;
    if (f.sub && a.sub !== f.sub) return false;
    if (f.city && a.city !== f.city) return false;
    var pv = a.au ? a.au.cur : a.p;
    if (f.pmin !== undefined && f.pmin !== '' && pv < Number(f.pmin)) return false;
    if (f.pmax !== undefined && f.pmax !== '' && pv > Number(f.pmax)) return false;
    if (f.at) {
      var ks = Object.keys(f.at);
      for (var i = 0; i < ks.length; i++) {
        var w = f.at[ks[i]], x = a.at ? a.at[ks[i]] : undefined;
        if (w && typeof w === 'object') {
          if (x === undefined) return false;
          if (w.min !== undefined && w.min !== '' && Number(x) < Number(w.min)) return false;
          if (w.max !== undefined && w.max !== '' && Number(x) > Number(w.max)) return false;
        } else if (w !== undefined && w !== '' && String(x) !== String(w)) return false;
      }
    }
    if (f.q) { var q = f.q.toLowerCase(); if ((a.t + ' ' + a.d + ' ' + a.city + ' ' + subName(a)).toLowerCase().indexOf(q) < 0) return false; }
    return true;
  }

  /* ---------- أقسام الرئيسية ---------- */
  var slideT;
  function btn(act, attrs, html, cls) { return '<button class="' + (cls || '') + '" data-act="' + act + '" ' + (attrs || '') + '>' + html + '</button>'; }
  function slider() {
    var L = [['صامل؟ حط إعلانك', 'صوّر، اكتب السعر، ووصل للمشترين على واتساب.', 'أضف إعلانك', 'post', '', 'plus'],
      ['سيارات للبيع', 'تصفّح السيارات وتواصل مع البائع مباشرة.', 'تصفّح السيارات', 'cat', 'cars', 'cars'],
      ['عقارات في الكويت', 'شقق وبيوت ومحلات للبيع والإيجار.', 'تصفّح العقارات', 'cat', 'realestate_sale', 'realestate']];
    return '<section class="sl" aria-label="عروض صامل">' + L.map(function (s, i) {
      return '<div class="slide s' + i + (i ? '' : ' on') + '"><div><h1>' + s[0] + '</h1><p>' + s[1] + '</p>' + btn(s[3], 'data-k="' + s[4] + '"', s[2]) + '</div>' + ic(s[5], 1) + '</div>';
    }).join('') + btn('slide', 'data-d="-1" aria-label="السابق"', '›', 'ar p') + btn('slide', 'data-d="1" aria-label="التالي"', '‹', 'ar n') +
      '<div class="dots">' + L.map(function (s, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div></section>';
  }
  function slide(d) {
    var s = root.querySelectorAll('.slide'), dots = root.querySelectorAll('.dots i'); if (!s.length) return;
    var c = 0; s.forEach(function (x, i) { if (x.classList.contains('on')) c = i; });
    var n = (c + d + s.length) % s.length;
    [s, dots].forEach(function (l) { l[c].classList.remove('on'); l[n].classList.add('on'); });
  }
  function row(title, list, act) {
    return '<div class="sh"><h2>' + esc(title) + '</h2>' + act + '</div><div class="car">' + btn('scroll', 'data-d="1" aria-label="السابق"', '›', 'ar p') +
      '<div class="grid row">' + list.map(card).join('') + '</div>' + btn('scroll', 'data-d="-1" aria-label="التالي"', '‹', 'ar n') + '</div>';
  }
  function extras() {
    var tips = [['اختر القسم الصحيح', 'يوصل إعلانك للمهتمين فعلًا.'], ['صوّر بوضوح', 'إضاءة جيدة وصورة للمنتج نفسه.'], ['اكتب عنوانًا دقيقًا', 'النوع والموديل والسنة.'], ['حدد سعرًا واقعيًا', 'قارن بإعلانات مشابهة قبل النشر.']];
    var store = (C.ios ? '<a target="_blank" rel="noopener" href="' + esc(C.ios) + '">App Store</a>' : '') + (C.android ? '<a target="_blank" rel="noopener" href="' + esc(C.android) + '">Google Play</a>' : '');
    var wn = C.whatsapp ? '<a target="_blank" rel="noopener" href="' + wa(C.whatsapp) + '">تواصل معنا على واتساب</a>' : '';
    return '<div class="sh"><h2>بحث سريع</h2></div><div class="chips">' + ['شقة', 'تويوتا', 'iPhone', 'كنب', 'مكيف', 'سيكل'].map(function (q) { return btn('q', 'data-q="' + q + '"', q); }).join('') + '</div>' +
      '<div class="sh"><h2>نصائح لإعلان ناجح على صامل</h2></div><ol class="tips">' + tips.map(function (t) { return '<li><b>' + t[0] + '</b><span>' + t[1] + '</span></li>'; }).join('') + '</ol>' +
      (store ? '<section class="band"><div><h2>صامل بجيبك</h2><p>حمّل التطبيق وتابع إعلاناتك من أي مكان.</p></div><div class="links">' + store + '</div></section>' : '') +
      '<footer><div><img alt="صامل" src="' + esc(C.splashLogo || C.logo) + '"><p>بيع، اشترِ، وخلّها على صامل.</p>' + btn('post', '', 'أضف إعلانك', 'fcta') + '</div><div class="cols"><b>الأقسام</b>' + Object.keys(C.cats).map(function (k) { return btn('cat', 'data-k="' + k + '"', esc(C.cats[k])); }).join('') + '</div><div><b>حسابي</b>' + btn('nav', 'data-k="mine"', 'إعلاناتي') + wn + '</div><small>© ' + new Date().getFullYear() + ' صامل. جميع الحقوق محفوظة.</small></footer>';
  }

  var STORIES = [
    { t: 'عروض اليوم', f: { f: 1 } }, { t: 'سيارات VIP', f: { cat: 'cars', f: 1 } }, { t: 'عقارات', f: { cat: 'realestate_sale' } }, { t: 'مستعمل نظيف', f: { cond: 'used' } }
  ];

  /* ---------- الشاشات ---------- */
  function vHome() {
    var ads = C.ads, feat = ads.filter(function (a) { return a.f && !a.au; }); if (!feat.length) feat = ads.filter(function (a) { return !a.au && !a.sample; });
    var aus = ads.filter(active);
    var stories = STORIES;
    var h = '<div class="top"><button class="ib notif" data-act="notif" aria-label="الإشعارات">' + ic('bell') + '<i></i></button><form class="search" data-form="search">' + ic('search') + '<input name="q" placeholder="ابحث عن سيارة، عقار، أو إلكترونيات..." autocomplete="off" aria-label="بحث"></form></div>';
    h += '<div class="stories"><button class="st add" data-act="post"><div class="c">+</div>قصتي</button>';
    stories.forEach(function (s, i) {
      var m = ads.filter(function (a) { return match(a, s.f); })[0];
      h += '<button class="st" data-act="story" data-i="' + i + '"><div class="c">' + (m && m.img ? '<img alt="" src="' + esc(m.img) + '">' : ic(s.f.cat || 'home', 1.5)) + '</div>' + esc(s.t) + '</button>';
    });
    h += '</div>' + slider() + '<div class="sh"><h2>اكتشف أقسامنا</h2></div><div class="cats">';
    Object.keys(C.cats).forEach(function (k) { h += '<button class="cat" data-act="cat" data-k="' + k + '"><div class="b c-' + k + ' ' + cx(k) + '">' + fi(k) + '</div>' + esc(C.cats[k]) + '</button>'; });
    h += '</div><button class="post" data-act="post">صامل؟ حط إعلانك' + ic('plus', 2.4) + '</button>';
    var more = function (k) { return btn(k ? 'cat' : 'all', k ? 'data-k="' + k + '"' : '', 'عرض الكل'); };
    if (aus.length) h += row('مزادات مباشرة', aus.slice(0, 8), '');
    if (feat.length) h += row('إعلانات مميزة', feat.slice(0, 10), more());
    Object.keys(C.cats).forEach(function (k) {
      var r = ads.filter(function (a) { return a.cat === k && !a.au; });
      if (r.length) h += row('إعلانات ' + C.cats[k], r.slice(0, 10), more(k));
    });
    h += extras();
    return h;
  }
  function cityList() { var m = {}; C.ads.forEach(function (a) { if (a.city) m[a.city] = 1; }); return Object.keys(m).sort(); }
  function selHtml(name, list, val, ph) {
    return '<select name="' + name + '"><option value="">' + ph + '</option>' + list.map(function (o) { return '<option' + (String(o) === String(val) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
  }
  function nFilters(f) {
    var n = 0; ['city', 'pmin', 'pmax', 'cond', 'au'].forEach(function (k) { if (f[k] !== undefined && f[k] !== '') n++; });
    return n + Object.keys(f.at || {}).length;
  }
  function fltPanel(f) {
    var T = f.cat ? TX[f.cat] : null, at = f.at || {};
    var h = '<form class="flt" data-form="flt"><div class="two"><label>المنطقة' + selHtml('city', cityList(), f.city, 'كل المناطق') + '</label>' +
      '<label>الحالة<select name="cond"><option value="">الكل</option><option value="new"' + (f.cond === 'new' ? ' selected' : '') + '>جديد</option><option value="used"' + (f.cond === 'used' ? ' selected' : '') + '>مستعمل</option></select></label></div>' +
      '<div class="two"><label>السعر من (KD)<input name="pmin" type="number" min="0" step="any" inputmode="decimal" value="' + esc(f.pmin || '') + '"></label>' +
      '<label>إلى (KD)<input name="pmax" type="number" min="0" step="any" inputmode="decimal" value="' + esc(f.pmax || '') + '"></label></div>';
    if (T) (T.f || []).forEach(function (fd) {
      if (fd.on && f.sub && fd.on.indexOf(f.sub) < 0) return;
      var v = at[fd.k];
      if (fd.t === 's') h += '<label>' + esc(fd.n) + selHtml('at_' + fd.k, fd.o, v, 'الكل') + '</label>';
      else h += '<label>' + esc(fd.n) + (fd.u ? ' (' + esc(fd.u) + ')' : '') + '<div class="two"><input name="at_' + fd.k + '_min" type="number" min="0" step="any" inputmode="decimal" placeholder="من" value="' + esc(v && v.min || '') + '"><input name="at_' + fd.k + '_max" type="number" min="0" step="any" inputmode="decimal" placeholder="إلى" value="' + esc(v && v.max || '') + '"></div></label>';
    });
    return h + '<label class="ck"><input type="checkbox" name="au" value="1"' + (f.au ? ' checked' : '') + '>المزادات فقط</label>' +
      '<div class="acts"><button class="btn" type="submit">عرض النتائج</button><button class="btn o" type="button" data-act="freset">مسح الفلاتر</button></div></form>';
  }
  function applyFilters(fd) {
    var p = S.p, f = p.f || (p.f = {}), T = f.cat ? TX[f.cat] : null;
    ['city', 'cond', 'pmin', 'pmax'].forEach(function (k) { var v = String(fd.get(k) || '').trim(); if (v) f[k] = v; else delete f[k]; });
    if (fd.get('au')) f.au = 1; else delete f.au;
    f.at = {};
    if (T) (T.f || []).forEach(function (x) {
      if (x.t === 's') { var v = fd.get('at_' + x.k); if (v) f.at[x.k] = v; }
      else { var lo = String(fd.get('at_' + x.k + '_min') || '').trim(), hi = String(fd.get('at_' + x.k + '_max') || '').trim(); if (lo || hi) f.at[x.k] = { min: lo, max: hi }; }
    });
    if (!Object.keys(f.at).length) delete f.at;
    p.fo = false; draw();
  }
  function vList() {
    var p = S.p, f = p.f || (p.f = {}), T = f.cat ? TX[f.cat] : null, srt = p.sort || 'new';
    var r = C.ads.filter(function (a) { return match(a, f); });
    var key = function (a) { return a.au ? a.au.cur : a.p; };
    r.sort(function (a, b) { return srt === 'low' ? key(a) - key(b) : srt === 'high' ? key(b) - key(a) : (b.ts - a.ts) || (b.id - a.id); });
    var h = bar(p.title || 'الإعلانات');
    if (T && T.s) {
      var base = C.ads.filter(function (a) { return a.cat === f.cat; }), subs = Object.keys(T.s);
      h += '<div class="subs"><button class="' + (f.sub ? '' : 'on') + '" data-act="sub" data-k="">الكل<small>' + base.length + '</small></button>' + subs.map(function (k) {
        var c = base.filter(function (a) { return a.sub === k; }).length;
        return '<button class="' + (f.sub === k ? 'on' : '') + '" data-act="sub" data-k="' + k + '">' + esc(T.s[k]) + (c ? '<small>' + c + '</small>' : '') + '</button>';
      }).join('') + '</div>';
    }
    var nf = nFilters(f);
    h += '<div class="tb"><button class="fb" data-act="fopen">' + ic('filter', 2) + 'فلاتر' + (nf ? '<i>' + nf + '</i>' : '') + '</button>' + (nf ? '<button class="fb" data-act="freset">مسح</button>' : '') +
      '<select data-chg="sort" aria-label="الترتيب">' + [['new', 'الأحدث'], ['low', 'الأقل سعرًا'], ['high', 'الأعلى سعرًا']].map(function (o) { return '<option value="' + o[0] + '"' + (srt === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<span class="cn">' + r.length + ' إعلان</span></div>';
    if (p.fo) h += fltPanel(f);
    return h + (r.length ? '<div class="grid" style="padding-top:6px">' + r.map(card).join('') + '</div>' : '<div class="empty">ما لقينا نتائج مطابقة.' + (nf || f.sub ? '<br><br><button class="btn o" style="margin:auto;max-width:200px" data-act="freset">مسح الفلاتر</button>' : '') + '</div>');
  }
  function attrBox(a) {
    var T = TX[a.cat], rows = '';
    if (T && a.at) (T.f || []).forEach(function (fd) {
      var v = a.at[fd.k]; if (v === undefined || v === '') return;
      rows += '<div class="r"><span>' + esc(fd.n) + '</span><b>' + esc(fd.t === 'n' ? (fd.k === 'year' ? v : Number(v).toLocaleString('en-US')) + (fd.u ? ' ' + fd.u : '') : v) + '</b></div>';
    });
    return rows ? '<div class="box at"><h3>المواصفات</h3>' + rows + '</div>' : '';
  }
  function vDetail() {
    var a = byId(S.p.id); if (!a) return bar('تفاصيل المنتج') + '<div class="empty">الإعلان غير متوفر.</div>';
    if (a.au) return vAuction(a);
    var fv = favs.indexOf(a.id) > -1, num = a.contact || C.whatsapp;
    return bar('تفاصيل المنتج', '', '<span style="display:flex"><button class="ib hrt" style="position:static;background:none;' + (fv ? 'color:#e53935' : '') + '" data-act="fav" data-id="' + a.id + '" aria-label="المفضلة">' + HEART + '</button><button class="ib" data-act="share" data-id="' + a.id + '" aria-label="مشاركة">' + ic('share') + '</button></span>') +
      '<div class="dt"><div class="hero">' + photo(a) + '</div><div class="side">' +
      '<div class="box"><div class="meta"><span>' + ago(a.ts) + '</span>' + (a.v ? '<span class="vf">✔ صامل موثوق</span>' : '') + '</div><h2>' + esc(a.t) + '</h2><div class="big">' + pr(a) + '</div></div>' +
      '<div class="tiles"><div class="tile">' + ic('pin') + 'الموقع<b>' + esc(a.city || 'الكويت') + '</b></div><div class="tile">' + ic(a.cat) + 'الفئة<b>' + esc(C.cats[a.cat] || '') + (subName(a) ? ' › ' + esc(subName(a)) : '') + '</b></div><div class="tile">' + ic('cond') + 'الحالة<b>' + (a.cond === 'new' ? 'جديد' : 'مستعمل') + '</b></div></div>' +
      '<div class="cta">' + (a.sample ? '<button class="btn" data-act="post">أضف إعلانًا مثله</button>' : (num ? '<a class="btn" target="_blank" rel="noopener" href="' + wa(num, 'مرحبا، بخصوص إعلان: ' + a.t) + '">' + ic('wa') + 'تواصل واتساب</a>' : '') + '<button class="btn o" data-act="chat">اسأل المساعد</button>') + '</div></div></div>' +
      attrBox(a) + (a.d ? '<div class="box dsc"><h3>الوصف</h3><p>' + esc(a.d) + '</p></div>' : '');
  }
  function bidsHtml(L) {
    if (!L.length) return '<div class="empty" style="padding:18px">كن أول من يزايد!</div>';
    return L.map(function (b) {
      var n = String(b[0]), ini = n.split(/\s+/).map(function (w) { return w.charAt(0); }).join('.').slice(0, 4);
      return '<div class="bid"><div class="av">' + esc(ini) + '</div><div><b>' + esc(n) + '</b><small>' + ago(b[2]) + '</small></div><em>' + kd(b[1]) + '</em></div>';
    }).join('');
  }
  var AU;
  function vAuction(a) {
    AU = { sample: a.sample, ref: a, id: a.id, end: a.au.end, cur: a.au.cur, bids: a.au.bids, n: a.au.n, start: a.au.start };
    var l = AU.bids[0];
    return bar(a.t, 'مزاد مباشر الآن', '<button class="ib" data-act="share" data-id="' + a.id + '" aria-label="مشاركة">' + ic('share') + '</button>') +
      '<div class="ax"><div><div class="tm" id="tm"></div><div class="box" style="padding:0"><div class="hero" style="margin:0;border-radius:18px 18px 0 0">' + photo(a) + '<span class="live">● مباشر</span></div></div>' +
      '</div><div><div class="box"><div class="hi">أعلى مزايدة حالية</div><div class="cur"><span id="cur"></span><span class="inc" id="inc"></span></div><div class="row2"><span class="hi">سعر البداية</span><b>' + kd(AU.start) + '</b></div></div>' +
      '<div class="note" id="lastb"></div>' +
      '<div class="dock" id="dock"><input class="nm" id="bn" placeholder="اسمك (يظهر في سجل المزايدات)" maxlength="30" value="' + esc(ls('samel_name') || '') + '">' +
      '<div class="qs">' + [50, 100, 500, 1000].map(function (n) { return '<button data-act="inc" data-n="' + n + '">+' + n + '</button>'; }).join('') + '</div>' +
      '<div class="r"><button class="btn" id="bb" data-act="bid">قدّم مزايدة</button><input id="amt" inputmode="decimal" aria-label="مبلغ المزايدة"></div></div>' +
      '<div class="bh"><span>سجل المزايدات</span><small id="cnt"></small></div><div id="hist"></div>' + '</div></div>';
  }
  function auUpd(first) {
    if (!AU || !$('cur')) return;
    var prev = $('cur').dataset.v; $('cur').textContent = kd(AU.cur); $('cur').dataset.v = AU.cur;
    var l = AU.bids[0], p2 = AU.bids[1];
    $('inc').textContent = l && p2 ? '+ ' + kd(l[1] - p2[1]) : (l ? '+ ' + kd(l[1] - AU.start) : '');
    $('inc').style.display = l ? '' : 'none';
    $('lastb').textContent = l ? 'قام "' + l[0] + '" بتقديم مزايدة بقيمة ' + kd(l[1]) : 'ما في مزايدات بعد، ابدأ أنت!';
    $('hist').innerHTML = bidsHtml(AU.bids); $('cnt').textContent = AU.n + ' مزايدة حتى الآن';
    var amt = $('amt'); if (first || (amt.value && Number(amt.value) <= AU.cur)) amt.value = AU.cur + 50;
  }
  function auTick() {
    if (!AU || !$('tm')) return;
    var s = Math.max(0, AU.end - (Date.now() / 1000 + off)), z = function (n) { return String(n).padStart(2, '0'); };
    $('tm').innerHTML = '<div>' + z(Math.floor(s / 3600)) + '<span>ساعة</span></div><div>' + z(Math.floor(s / 60) % 60) + '<span>دقيقة</span></div><div>' + z(Math.floor(s % 60)) + '<span>ثانية</span></div>';
    var done = s <= 0; $('bb').disabled = done; if (done) $('bb').textContent = 'انتهى المزاد';
  }
  function auSet(r) { if (!r || r.error) return; AU.cur = r.cur; AU.bids = r.bids; AU.n = r.n; AU.end = r.end; off = r.now - Date.now() / 1000; auUpd(false); auTick(); }
  function vPost() {
    return bar('أضف إعلانك') + '<form class="f" data-form="post"><label>عنوان الإعلان<input name="title" maxlength="80" required></label>' +
      '<div class="two"><label>القسم<select name="cat" required><option value="">اختر</option>' + Object.keys(C.cats).map(function (k) { return '<option value="' + k + '">' + esc(C.cats[k]) + '</option>'; }).join('') + '</select></label>' +
      '<label>الحالة<select name="cond"><option value="used">مستعمل</option><option value="new">جديد</option></select></label></div>' +
      '<div id="xf"></div>' +
      '<div class="two"><label>السعر (KD)<input name="price" type="number" step="0.001" min="0" inputmode="decimal" required></label><label>المنطقة<input name="city" maxlength="40"></label></div>' +
      '<div class="two"><label>طريقة البيع<select name="auction"><option value="">سعر ثابت</option><option value="1">مزاد (السعر أعلاه هو سعر البداية)</option></select></label><label>مدة المزاد<select name="days"><option value="1">يوم</option><option value="3" selected>3 أيام</option><option value="7">7 أيام</option></select></label></div>' +
      '<label>الوصف<textarea name="desc" rows="4" maxlength="1000"></textarea></label>' +
      '<label>صورة الإعلان<input name="photo" type="file" accept="image/*"><img class="pv" id="pv" alt="" hidden></label>' +
      '<div class="two"><label>اسمك<input name="name" maxlength="40" required value="' + esc(ls('samel_name') || '') + '"></label><label>واتساب<input name="phone" inputmode="tel" dir="ltr" placeholder="965XXXXXXXX" required><span class="hint">يظهر للمشترين</span></label></div>' +
      '<input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" style="width:100%" type="submit">إرسال للمراجعة</button></form>';
  }
  function postFields(cat) {
    var T = TX[cat]; if (!T) return '';
    var subs = Object.keys(T.s || {}), h = '';
    if (subs.length) h += '<label>القسم الفرعي<select name="sub"><option value="">اختر</option>' + subs.map(function (k) { return '<option value="' + k + '">' + esc(T.s[k]) + '</option>'; }).join('') + '</select></label>';
    var fs = (T.f || []).map(function (fd) {
      return '<label data-on="' + (fd.on ? fd.on.join(',') : '') + '">' + esc(fd.n) + (fd.u ? ' (' + esc(fd.u) + ')' : '') +
        (fd.t === 's' ? '<select name="at_' + fd.k + '"><option value="">—</option>' + fd.o.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>' : '<input name="at_' + fd.k + '" type="number" inputmode="decimal" step="any" min="0">') + '</label>';
    });
    return h + (fs.length ? '<div class="two xg">' + fs.join('') + '</div>' : '');
  }
  function syncFields(form) {
    var sv = (form.querySelector('[name=sub]') || {}).value || '';
    form.querySelectorAll('#xf label[data-on]').forEach(function (l) {
      var on = l.dataset.on ? l.dataset.on.split(',') : null, show = !on || !sv || on.indexOf(sv) > -1;
      l.style.display = show ? '' : 'none';
      l.querySelectorAll('input,select').forEach(function (i) { i.disabled = !show; });
    });
  }
  var MY = null;
  function vMine() {
    var list = ls('samel_my') || [], tb = S.p.tab || 'active', items = (MY || []), cnt = { active: 0, ended: 0, review: 0 };
    items.forEach(function (i) { cnt[i.st]++; });
    var h = bar('إعلاناتي') + '<div class="stat"><div>بانتظار المراجعة<b>' + cnt.review + '</b></div><div>منتهي<b>' + cnt.ended + '</b></div><div>نشط<b>' + cnt.active + '</b></div></div>' +
      '<div class="tabs">' + [['active', 'نشط'], ['ended', 'منتهي'], ['review', 'قيد المراجعة']].map(function (t) { return '<button class="' + (tb === t[0] ? 'on' : '') + '" data-act="tab" data-k="' + t[0] + '">' + t[1] + ' (' + cnt[t[0]] + ')</button>'; }).join('') + '</div>';
    if (MY === null) return h + '<div class="empty">جاري التحميل…</div>';
    var r = items.filter(function (i) { return i.st === tb; });
    if (!list.length) return h + '<div class="empty">ما نشرت إعلانات من هذا الجهاز بعد.<br><br><button class="btn" style="margin:auto;max-width:220px" data-act="post">أضف إعلانك</button></div>';
    if (!r.length) return h + '<div class="empty">لا يوجد شيء هنا.</div>';
    return h + r.map(function (i) {
      var st = { active: ['نشط', ''], ended: ['منتهي', 'e'], review: ['قيد المراجعة', 'r'] }[i.st];
      return '<div class="my"><div class="t"><div class="im">' + (i.img ? '<img alt="" src="' + esc(i.img) + '">' : ic('list')) + '</div><div class="i"><span class="tag ' + st[1] + '">' + st[0] + '</span><small style="color:var(--mut)">' + ago(i.ts) + '</small><h3>' + esc(i.t) + '</h3><div class="pr">' + kd(i.p) + '</div></div></div>' +
        '<div class="acts">' + (i.st === 'active' ? '<button class="pm" data-act="promote" data-id="' + i.id + '">ترقية</button><button data-act="vis" data-do="hide" data-id="' + i.id + '">إخفاء</button>' : '') + (i.st === 'ended' && i.hid ? '<button data-act="vis" data-do="show" data-id="' + i.id + '">إظهار</button>' : '') + (i.st === 'review' ? '<button disabled>بانتظار موافقة الإدارة</button>' : '') + '</div></div>';
    }).join('');
  }
  function loadMine() {
    var list = ls('samel_my') || [];
    if (!list.length) { MY = []; draw(); return; }
    api('my', { items: list }).then(function (r) { MY = r && r.items ? r.items : []; if (S.view === 'mine') draw(); });
  }
  function vAcct() {
    return '<div class="acc"><img alt="صامل" src="' + C.logo + '"><p>حمّل تطبيق صامل وبيع واشترِ بكل سهولة وأمان.</p>' +
      (C.ios ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(C.ios) + '">App Store</a>' : '') +
      (C.android ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(C.android) + '">Google Play</a>' : '') +
      (C.whatsapp ? '<a class="btn o" target="_blank" rel="noopener" href="' + wa(C.whatsapp) + '">تواصل مع الدعم</a>' : '') + '</div>';
  }

  function draw() {
    clearInterval(tickT); clearInterval(pollT); clearInterval(slideT); AU = null;
    if (S.view === 'home' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) slideT = setInterval(function () { slide(1); }, 6000);
    var v = S.view, h = v === 'home' ? vHome() : v === 'list' ? vList() : v === 'detail' ? vDetail() : v === 'post' ? vPost() : v === 'mine' ? vMine() : vAcct();
    $('v').innerHTML = h;
    var cur = v === 'mine' ? 'mine' : v === 'acct' ? 'acct' : 'home';
    $('nav').innerHTML = '<img class="brand" alt="صامل" src="' + esc(C.logo) + '">' + [['home', 'home', 'الرئيسية'], ['chat', 'chat', 'الدردشة'], ['mine', 'list', 'إعلاناتي'], ['acct', 'user', 'حسابي']].map(function (n) {
      return '<button class="' + (n[0] === cur ? 'on' : '') + '" data-act="nav" data-k="' + n[0] + '">' + ic(n[1], 1.9) + n[2] + '</button>';
    }).join('') + btn('auctions', '', ic('rocket', 1.9) + 'المزادات', S.view === 'list' && S.p.f && S.p.f.au ? 'on' : '') + btn('post', '', ic('plus', 2.4) + 'أضف إعلانك', 'add');
    fit();
    if (v === 'home' && window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); });
      root.querySelectorAll('.sh,.car,.cats,.chips,.tips,.band,footer').forEach(function (el) { el.classList.add('rv'); io.observe(el); });
    }
    if (v === 'mine' && MY === null) loadMine();
    if (AU) {
      auUpd(true); auTick(); tickT = setInterval(auTick, 1000);
      pollT = setInterval(function () { if (AU && !AU.sample) api('ad', { id: AU.id }).then(auSet); }, 5000);
    }
  }

  /* ---------- أحداث ---------- */
  function shrink(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var i = new Image();
      i.onload = function () {
        var s = Math.min(1, 1000 / Math.max(i.width, i.height)), c = document.createElement('canvas');
        c.width = Math.round(i.width * s); c.height = Math.round(i.height * s);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.78));
      };
      i.onerror = function () { cb(''); }; i.src = r.result;
    };
    r.readAsDataURL(file);
  }
  var photoData = '';
  root.addEventListener('change', function (e) {
    var t = e.target, pf = t.closest ? t.closest('[data-form=post]') : null;
    if (t.name === 'photo' && t.files[0]) shrink(t.files[0], function (d) { photoData = d; var pv = $('pv'); if (d) { pv.src = d; pv.hidden = false; } });
    else if (pf && t.name === 'cat') { $('xf').innerHTML = postFields(t.value); syncFields(pf); }
    else if (pf && t.name === 'sub') syncFields(pf);
    else if (t.dataset && t.dataset.chg === 'sort') { S.p.sort = t.value; draw(); }
  });
  root.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
    var k = f.dataset.form, fd = new FormData(f);
    if (k === 'search') { var q = String(fd.get('q') || '').trim(); if (q) go('list', { title: 'نتائج: ' + q, f: { q: q } }); return; }
    if (k === 'flt') { applyFilters(fd); return; }
    var btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'جاري الإرسال…';
    var d = { at: {} }; fd.forEach(function (v, n) { if (n === 'photo') return; if (n.indexOf('at_') === 0) { if (v !== '') d.at[n.slice(3)] = v; } else d[n] = v; }); d.img = photoData;
    api('submit', d).then(function (r) {
      if (r.error) { toast(r.msg || 'تعذّر الإرسال'); btn.disabled = false; btn.textContent = 'إرسال للمراجعة'; return; }
      var l = ls('samel_my') || []; l.push({ id: r.id, k: r.k }); ls('samel_my', l); ls('samel_name', d.name); photoData = ''; MY = null;
      toast('وصلنا إعلانك وهو بانتظار المراجعة ✔'); S.stack = []; go('mine', { tab: 'review' }, true);
    });
  });
  root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.act === 'open') e.target.click(); });
  root.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var a = t.dataset.act, id = t.dataset.id;
    if (a === 'open') go('detail', { id: id });
    else if (a === 'back') { if (S.stack.length) history.back(); else back(); }
    else if (a === 'auctions') { S.stack = []; go('list', { title: 'المزادات', f: { au: 1 } }, true); }
    else if (a === 'slide') slide(Number(t.dataset.d));
    else if (a === 'scroll') { var g = t.parentNode.querySelector('.row'); g.scrollBy({ left: Number(t.dataset.d) * -g.clientWidth * 0.8, behavior: 'smooth' }); }
    else if (a === 'q') go('list', { title: 'نتائج: ' + t.dataset.q, f: { q: t.dataset.q } });
    else if (a === 'fav') {
      var n = Number(id), i = favs.indexOf(n); if (i > -1) favs.splice(i, 1); else favs.push(n); ls('samel_fav', favs);
      toast(i > -1 ? 'أُزيل من المفضلة' : 'أُضيف للمفضلة'); var y = window.scrollY; draw(); window.scrollTo(0, y);
    }
    else if (a === 'cat') go('list', { title: C.cats[t.dataset.k], f: { cat: t.dataset.k } });
    else if (a === 'story') { var st = STORIES[t.dataset.i]; go('list', { title: st.t, f: st.f }); }
    else if (a === 'sub') {
      var sk = t.dataset.k, fl = S.p.f || (S.p.f = {});
      if (sk === 'moto' && fl.cat === 'cars') { go('list', { title: C.cats.motorcycles, f: { cat: 'motorcycles' } }); return; }
      if (sk) fl.sub = sk; else delete fl.sub; delete fl.at; draw();
    }
    else if (a === 'fopen') { S.p.fo = !S.p.fo; draw(); }
    else if (a === 'freset') { var o = S.p.f || {}, nf2 = {}; if (o.cat) nf2.cat = o.cat; if (o.sub) nf2.sub = o.sub; if (o.q) nf2.q = o.q; S.p.f = nf2; S.p.fo = false; draw(); }
    else if (a === 'all') go('list', { title: 'كل الإعلانات', f: {} });
    else if (a === 'post') go('post');
    else if (a === 'notif') toast('ما عندك إشعارات جديدة');
    else if (a === 'chat') { if (window.__samelAi) window.dispatchEvent(new CustomEvent('samel-open-chat')); else toast('المساعد غير مفعّل حاليًا'); }
    else if (a === 'nav') { if (t.dataset.k === 'chat') { if (window.__samelAi) window.dispatchEvent(new CustomEvent('samel-open-chat')); else toast('المساعد غير مفعّل حاليًا'); } else { if (t.dataset.k === 'mine') MY = null; tab(t.dataset.k); } }
    else if (a === 'share') {
      var ad = byId(id), u = location.href.split('#')[0];
      if (navigator.share) navigator.share({ title: ad ? ad.t : '', url: u }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('تم نسخ الرابط'); });
    }
    else if (a === 'inc') { var am = $('amt'); am.value = Math.round(((AU ? AU.cur : 0) + Number(t.dataset.n)) * 1000) / 1000; }
    else if (a === 'bid') {
      var nm = $('bn').value.trim(), v = Number($('amt').value);
      if (nm.length < 2) { toast('اكتب اسمك أولًا'); $('bn').focus(); return; }
      if (!(v > AU.cur)) { toast('لازم تكون مزايدتك أعلى من ' + kd(AU.cur)); return; }
      ls('samel_name', nm);
      if (AU.sample) {
        var au = AU.ref.au; au.bids = [[nm, v, Date.now() / 1000 + off]].concat(au.bids); au.cur = v; au.n++;
        auSet({ cur: au.cur, bids: au.bids, n: au.n, end: au.end, now: Date.now() / 1000 + off }); toast('مزايدة تجريبية، لن تُحفظ ✔'); return;
      }
      t.disabled = true;
      api('bid', { id: AU.id, name: nm, amount: v }).then(function (r) { t.disabled = false; if (r.error) { toast(r.msg || 'تعذّر تقديم المزايدة'); if (AU) api('ad', { id: AU.id }).then(auSet); return; } auSet(r); toast('تم تسجيل مزايدتك ✔'); });
    }
    else if (a === 'tab') { S.p.tab = t.dataset.k; draw(); }
    else if (a === 'promote') { var num = C.whatsapp; if (num) window.open(wa(num, 'أبي أرقّي إعلاني رقم ' + id), '_blank', 'noopener'); else toast('تواصل مع الدعم لترقية إعلانك'); }
    else if (a === 'vis') {
      var it = (ls('samel_my') || []).filter(function (x) { return x.id == id; })[0]; if (!it) return;
      api(t.dataset.do, { id: it.id, k: it.k }).then(function (r) { if (r.error) { toast(r.msg || 'تعذّر التنفيذ'); return; } MY = null; draw(); });
    }
  });

  window.addEventListener('popstate', function () { if (S.stack.length) back(); else if (S.view !== 'home') go('home', {}, true); });
  draw();
})();
