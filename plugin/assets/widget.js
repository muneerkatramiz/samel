(function () {
  var el = document.getElementById('samel-ai-cfg');
  if (!el || window.__samelAi) return;
  window.__samelAi = 1;
  var cfg;
  try { cfg = JSON.parse(el.textContent); } catch (e) { return; }

  var host = document.createElement('div');
  host.id = 'samel-ai';
  var root = host.attachShadow({ mode: 'open' });

  var ICON_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/><path d="m8.6 12.2 2.4 2.4 4.4-4.6"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6l-.1 6.5L15 12 3.3 13.9z"/></svg>';
  var ICON_WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.800.6 2.8.7a2 2 0 0 1 1.700 2z"/></svg>';

  root.innerHTML =
    '<style></style>' +
    '<div class="w" dir="rtl">' +
      '<button class="fab" type="button" aria-label="">' + ICON_CHAT + '</button>' +
      '<section class="panel" role="dialog" aria-modal="false">' +
        '<header><img alt=""><div class="t"><b></b><small>متصل الآن</small></div>' +
          '<a class="wa" target="_blank" rel="noopener" hidden aria-label="تواصل مع موظف عبر واتساب">' + ICON_WA + '</a>' +
          '<button class="x" type="button" aria-label="إغلاق">' + ICON_X + '</button></header>' +
        '<div class="msgs" aria-live="polite"></div>' +
        '<div class="chips"></div>' +
        '<form><textarea rows="1" maxlength="600" placeholder="اكتب رسالتك..." aria-label="رسالتك"></textarea>' +
          '<button class="send" type="submit" aria-label="إرسال">' + ICON_SEND + '</button></form>' +
        '<div class="foot">مساعد بالذكاء الاصطناعي — قد يخطئ أحيانًا</div>' +
      '</section>' +
    '</div>';

  var $ = function (s) { return root.querySelector(s); };
  $('style').textContent = cfg.css;
  var w = $('.w');
  w.classList.add(cfg.side === 'right' ? 'right' : 'left');
  w.style.setProperty('--c', cfg.color || '#0f4730');
  $('header img').src = cfg.logo;
  $('.t b').textContent = cfg.name;
  if (cfg.demo) { $('.t small').textContent = 'وضع تجريبي'; $('.foot').textContent = 'عرض تجريبي بردود جاهزة، وليس ذكاءً اصطناعيًا حقيقيًا بعد'; }
  $('.fab').setAttribute('aria-label', 'افتح محادثة مع ' + cfg.name);
  if (cfg.whatsapp) { var wa = $('.wa'); wa.href = cfg.whatsapp; wa.hidden = false; }

  var msgsEl = $('.msgs'), chipsEl = $('.chips'), ta = $('textarea'), sendBtn = $('.send');
  var hist = [], busy = false, started = false, KEY = 'samel_ai_h';

  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]') || []; } catch (e) { hist = []; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-20))); } catch (e) {} }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(t) {
    var h = esc(t);
    h = h.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
    h = h.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\u060C])/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>');
    return h.replace(/\n/g, '<br>');
  }
  function add(role, text) {
    var d = document.createElement('div');
    d.className = 'm ' + (role === 'user' ? 'me' : 'bot');
    d.setAttribute('dir', 'auto');
    var ids = [];
    if (role !== 'user') text = text.replace(/\[\[ad:(-?\d+)\]\]/g, function (m, id) { ids.push(id); return ''; }).trim();
    d.innerHTML = fmt(text);
    cards(d, ids.slice(0, 5));
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }
  function typing() {
    var d = document.createElement('div');
    d.className = 'm bot';
    d.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }

  function start() {
    if (started) return;
    started = true;
    if (cfg.welcome) add('bot', cfg.welcome);
    hist.forEach(function (m) { add(m.role, m.content); });
    if (!hist.length) {
      (['دوّر لي سيارة تحت 5000', 'شقة في السالمية'].concat(cfg.chips || [])).slice(0, 5).forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.textContent = c;
        b.onclick = function () { send(c); };
        chipsEl.appendChild(b);
      });
    }
  }

  function open(v) {
    w.classList.toggle('open', v);
    if (v) { start(); setTimeout(function () { ta.focus(); }, 60); msgsEl.scrollTop = msgsEl.scrollHeight; }
  }

  /* ---------- الوضع التجريبي: ردود جاهزة داخل المتصفح بدون أي اتصال ---------- */
  var last = null;
  function norm(t) {
    return String(t).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase()
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/(\d),(?=\d{3})/g, '$1');
  }
  var CATS = { cars: /سيار|موتر/, realestate: /عقار|شقه|شقق|بيت|فيلا|ارض|محل/, electronics: /الكترون|تلفون|موبايل|هاتف|لابتوب|تلفزيون|شاشه/, motorcycles: /دراجه نار|دراجات|دباب/, bikes: /سيكل|سياكل/, furniture: /اثاث|كنب|غرفه نوم|طاوله|مكتب/, appliances: /اجهزه|ثلاجه|غساله|مكيف|فرن|مكنسه/, clothes: /ملابس|ساعه|شنطه|حقيبه|حذاء|جاكيت|فستان/ };
  var SKIP = /^(ال)?(ابي|ابغي|بدي|اريد|ادور|دور|دورلي|لي|علي|عن|في|من|مع|او|شي|للبيع|للايجار|ايجار|بيع|سعر|سعره|تحت|اقل|لحد|بحدود|فوق|اكثر|دينار|د\.ك|kd|جديد|جديده|مستعمل|مستعمله|ارخص|اغلي|رخيص|رخيصه|عندكم|فيه|ممكن|لو|سمحت|سياره|سيارات|عقار|عقارات|شقق|الكترونيات|دراجات|سياكل|اثاث|اجهزه|ملابس|مزاد|مزادات|اعرض|ورجيني|شوف|هات)$/;
  function search(s) {
    var all = window.__samelAds || [];
    if (!all.length) return 'افتح الصفحة الرئيسية لصامل عشان أقدر أبحث لك بالإعلانات.';
    var q = {
      cat: Object.keys(CATS).filter(function (k) { return CATS[k].test(s); })[0],
      max: Number((s.match(/(?:تحت|اقل من|لحد|بحدود|ميزانيتي)\s*(\d+)/) || [])[1]) || 0,
      min: Number((s.match(/(?:فوق|اكثر من)\s*(\d+)/) || [])[1]) || 0,
      city: ['حولي', 'السالميه', 'الفروانيه', 'الاحمدي', 'العاصمه', 'الجهراء', 'المطلاع', 'صباح السالم'].filter(function (c) { return s.indexOf(c) > -1; })[0],
      cond: /مستعمل/.test(s) ? 'used' : (/جديد/.test(s) ? 'new' : ''),
      au: /مزاد/.test(s), sort: /ارخص|رخيص/.test(s) ? 1 : (/اغلي/.test(s) ? -1 : 0), words: []
    };
    q.words = s.split(/[\s،,؟?!.]+/).filter(function (w) { return w.length > 1 && !/^\d+$/.test(w) && !SKIP.test(w) && (!q.city || q.city.indexOf(w) < 0); }).map(function (w) { return w.replace(/^ال/, ''); });
    var follow = last && !q.cat && (q.sort || q.max || q.min || q.city || q.cond) && !q.words.length;
    if (follow) Object.keys(last).forEach(function (k) { if (!q[k] || (k === 'words')) q[k] = last[k]; });
    var known = all.map(function (a) { return norm(a.t + ' ' + a.d); }).join(' ');
    var words = q.words.filter(function (w) { return known.indexOf(w) > -1; });
    if (!q.cat && !q.au && !q.max && !q.min && !q.city && !words.length) return null;
    last = q;
    function run(strict) {
      return all.filter(function (a) {
        var p = a.au ? a.au.cur : a.p, t = norm(a.t + ' ' + a.d);
        if (q.cat && a.cat !== q.cat) return false;
        if (q.au && !a.au) return false;
        if (words.length && !words.some(function (w) { return t.indexOf(w) > -1; })) return false;
        return !strict || ((!q.max || p <= q.max) && (!q.min || p >= q.min) && (!q.city || norm(a.city) === q.city) && (!q.cond || a.cond === q.cond));
      }).sort(function (a, b) { return q.sort * ((a.au ? a.au.cur : a.p) - (b.au ? b.au.cur : b.p)); });
    }
    var list = run(true), head = 'لقيت لك ' + list.length + ' إعلان، اضغط على أي واحد لتشوف التفاصيل:';
    var missing = q.words.filter(function (w) { return known.indexOf(w) < 0; });
    if (!list.length) { list = run(false); head = 'ما لقيت شي مطابق تمامًا لكل الشروط، وهذي أقرب الخيارات:'; }
    else if (missing.length) head = 'ما لقيت «' + missing.join(' ') + '» بالضبط، وهذي الإعلانات القريبة من طلبك:';
    if (!list.length) return 'ما لقيت إعلانات مطابقة حاليًا. جرّب كلمة ثانية أو قسمًا آخر.';
    return head + list.slice(0, 4).map(function (a) { return '[[ad:' + a.id + ']]'; }).join('');
  }
  function demoReply(q) {
    var s = norm(q), has = function (r) { return r.test(s); };
    if (has(/انشر|نشر|حط اعلان|اضيف|اضف|ابيع/)) return 'تقدر تنشر إعلانك بخطوات بسيطة:\n1. اضغط **أضف إعلانك**.\n2. اختر القسم واكتب العنوان والسعر.\n3. أضف صورة واضحة ورقم الواتساب.\n4. أرسله، ويظهر بعد مراجعة الإدارة.';
    if (has(/مزاد|زايد/) && has(/كيف|شلون|طريقه/)) return 'المزاد فيه عدّاد تنازلي وسجل مزايدات. اكتب اسمك، وحدد مبلغًا أعلى من المزايدة الحالية، ثم اضغط **قدّم مزايدة**.';
    if (has(/ارق|ترقي|مميز/)) return 'لترقية إعلانك افتح **إعلاناتي** واضغط **ترقية** على الإعلان النشط. تفاصيل الأسعار عند فريق الدعم.';
    if (has(/موثوق|امان|نصب|احتيال|اتاكد|البائع/)) return 'للأمان:\n- انتبه لشارة **صامل موثوق**.\n- عاين قبل الدفع.\n- قابل البائع في مكان عام.\n- لا تحوّل مبلغًا مقدمًا لمن لا تعرفه.';
    var found = search(s);
    if (found) return found;
    if (has(/مرحب|هلا|السلام|صباح|مساء|hi|hello/)) return 'هلا فيك 👋 قلّي شو بتدور عليه، مثلًا: **سيارة تحت 5000** أو **شقة في السالمية**.';
    if (has(/شكر|مشكور|يعطيك/)) return 'العفو، حياك الله 🌿';
    return 'قلّي شو بتدور عليه (النوع، السعر، المنطقة) وأنا أبحث لك. مثلًا: **كنب تحت 300**.';
  }
  function cards(el, ids) {
    ids.forEach(function (id) {
      var a = (window.__samelAds || []).filter(function (x) { return x.id == id; })[0]; if (!a) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'res';
      b.innerHTML = '<b>' + esc(a.t) + '</b><span>' + esc(a.city || '') + (a.demo ? ' · تجريبي' : '') + '</span><em>' + Number(a.au ? a.au.cur : a.p).toLocaleString('en-US') + ' KD</em>';
      b.onclick = function () { window.dispatchEvent(new CustomEvent('samel-open-ad', { detail: id })); if (window.innerWidth < 700) open(false); };
      el.appendChild(b);
    });
  }

  function send(text) {
    text = (text || '').trim();
    if (!text || busy) return;
    busy = true; sendBtn.disabled = true; chipsEl.innerHTML = '';
    add('user', text);
    hist.push({ role: 'user', content: text });
    save();
    ta.value = ''; ta.style.height = 'auto';
    var t = typing();

    if (cfg.demo) {
      var reply = demoReply(text);
      setTimeout(function () { t.remove(); add('bot', reply); hist.push({ role: 'assistant', content: reply }); save(); busy = false; sendBtn.disabled = false; ta.focus(); }, 700);
      return;
    }

    fetch(cfg.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ t: cfg.token, m: hist.slice(-12) })
    }).then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        t.remove();
        var reply = j && j.reply ? j.reply : 'عذرًا، ما قدرت أرد الحين. جرّب مرة ثانية.';
        add('bot', reply);
        if (j && j.reply && !j.error) { hist.push({ role: 'assistant', content: reply }); save(); }
        else { hist.pop(); save(); }
      })
      .catch(function () {
        t.remove(); hist.pop(); save();
        add('bot', 'تعذّر الاتصال، تأكد من الإنترنت وجرّب مرة ثانية.');
      })
      .then(function () { busy = false; sendBtn.disabled = false; ta.focus(); });
  }

  $('.fab').onclick = function () { open(true); };
  $('.x').onclick = function () { open(false); };
  $('form').onsubmit = function (e) { e.preventDefault(); send(ta.value); };
  ta.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(ta.value); }
    if (e.key === 'Escape') open(false);
  });
  ta.addEventListener('input', function () {
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 96) + 'px';
  });

  window.addEventListener('samel-open-chat', function () { open(true); });
  if (document.getElementById('samel-app')) w.style.bottom = '96px';
  document.body.appendChild(host);
})();
