(function () {
  // ضعي رابط Google Form هنا (بين علامتي التنصيص). لو سيبتيه فاضي، قسم التقييم مش بيظهر.
  var FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSepcghIT8vryvdzJtisiUb3_KnCU9T91C50-EdngHpo-zykZw/viewform?usp=header';
  var D = window.NODAMO_DATA, F = D.faculties, C = D.criteria, B = D.bands;
  var MIN_IDEA = 15;
  var S = { fac: '', idea: '', ans: {}, stage: 'idea', prompt: '', warn: false };
  try { var saved = JSON.parse(localStorage.getItem('nodamo.v1') || 'null'); if (saved) { S.fac = saved.fac || ''; S.idea = saved.idea || ''; S.ans = saved.ans || {}; } } catch (e) {}
  function save() { try { localStorage.setItem('nodamo.v1', JSON.stringify({ fac: S.fac, idea: S.idea, ans: S.ans })); } catch (e) {} }

  var STAGES = [
    { v: 'idea', l: 'أحسّن فكرتي', ask: 'ساعدني أحسّن فكرة المشروع، واقترح 3 تعديلات تخليها أوضح وأقوى، واسألني عن أي تفاصيل ناقصة.' },
    { v: 'refs', l: 'أدوّر على مراجع', ask: 'ساعدني أعرف أدوّر على مراجع وأبحاث مناسبة للمشروع: اقترح كلمات بحث ومجالات، وقولي أتأكد من كل مرجع بنفسي.' },
    { v: 'plan', l: 'خطة زمنية', ask: 'ساعدني أعمل خطة زمنية بمراحل (بحث، تنفيذ، اختبار، كتابة) مع وقت احتياطي.' },
    { v: 'talk', l: 'عرض المناقشة', ask: 'ساعدني أجهّز عرض المناقشة: ترتيب الشرايح، وأسئلة متوقعة من لجنة التحكيم.' }
  ];
  var NAV = [['/', 'الرئيسية'], ['/check', 'التقييم'], ['/result', 'النتيجة'], ['/sources', 'المصادر'], ['/prompt', 'برومبت'], ['/about', 'عن المعمل']];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fac() { return F.filter(function (f) { return f.id === S.fac; })[0]; }
  function route() { return (location.hash.replace(/^#/, '') || '/'); }

  var FCLS = { cs: 'nd-f-cs', biz: 'nd-f-biz', media: 'nd-f-media', sci: 'nd-f-sci', med: 'nd-f-med', art: 'nd-f-art', edu: 'nd-f-edu', law: 'nd-f-law', nurs: 'nd-f-nurs', agri: 'nd-f-agri', tour: 'nd-f-tour', lang: 'nd-f-lang', pt: 'nd-f-pt' };
  var STAR = '<polygon points="0,-9 2.6,-2.6 9,0 2.6,2.6 0,9 -2.6,2.6 -9,0 -2.6,-2.6" fill="#ffd23f" stroke="#1d1a4a" stroke-width="1.4"/>';
  function face(cheer) {
    return '<svg class="nd-face" viewBox="0 0 64 64" role="img" aria-label="نونا"><circle cx="6" cy="38" r="4.5" fill="#ffd23f" stroke="#1d1a4a" stroke-width="2"/><circle cx="58" cy="38" r="4.5" fill="#ffd23f" stroke="#1d1a4a" stroke-width="2"/>' +
      '<line x1="32" y1="19" x2="32" y2="11" stroke="#1d1a4a" stroke-width="2.4" stroke-linecap="round"/><circle class="nf-ball" cx="32" cy="8" r="4.2"/>' +
      '<rect class="nf-head" x="8" y="18" width="48" height="40" rx="18"/><rect class="nf-plate" x="13" y="25" width="38" height="27" rx="13"/>' +
      '<g class="nf-eyes"><circle cx="24" cy="37" r="4.2" fill="#1d1a4a"/><circle cx="40" cy="37" r="4.2" fill="#1d1a4a"/><circle cx="25.3" cy="35.6" r="1.4" fill="#fff"/><circle cx="41.3" cy="35.6" r="1.4" fill="#fff"/></g>' +
      '<circle class="nf-cheek" cx="18.5" cy="45" r="3.2"/><circle class="nf-cheek" cx="45.5" cy="45" r="3.2"/>' +
      (cheer ? '<path d="M25 43 Q32 53 39 43 Z" fill="#ff5d73" stroke="#1d1a4a" stroke-width="2" stroke-linejoin="round"/><g transform="translate(6,12) scale(.8)">' + STAR + '</g><g transform="translate(60,14) scale(.7)">' + STAR + '</g>' : '<path d="M26 43 Q32 49 38 43" stroke="#1d1a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/>') + '</svg>';
  }
  function nona(html, tint, cheer) { return '<div class="nd-nona" style="--nona:' + (tint || '#ff8fc7') + '">' + face(cheer) + '<div class="nd-bubble"><span class="nd-who">نونا</span>' + html + '</div></div>'; }
  function note(title, text, warn) { return '<div class="nd-note' + (warn ? ' warn' : '') + '"><b>' + title + '</b><p>' + text + '</p></div>'; }
  function card(tint, label, title, inner) { return '<section class="nd-card" style="--tint:' + tint + '"><span class="nd-sticker">' + label + '</span><h2>' + title + '</h2>' + inner + '</section>'; }
  function link(to, text, cls) { return '<a class="nd-btn ' + (cls || '') + '" href="#' + to + '">' + text + '</a>'; }
  function facPicker() { return '<p class="nd-small" style="margin:12px 0 4px">كليتك</p><div class="nd-chips">' + F.map(function (f) { return '<button type="button" class="nd-btn ' + FCLS[f.id] + (S.fac === f.id ? ' sel' : '') + '" data-fac="' + f.id + '">' + f.label + '</button>'; }).join('') + '</div>'; }
  function list(items) { return '<ul>' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'; }

  function missing() {
    var m = [];
    if (!S.fac) m.push('اختاري الكلية');
    if (S.idea.trim().length < MIN_IDEA) m.push('اكتبي فكرة المشروع (جملتين على الأقل)');
    var left = C.filter(function (c) { return S.ans[c.id] === undefined; }).length;
    if (left) m.push('جاوبي على ' + left + (left === 1 ? ' سؤال' : ' أسئلة') + ' كمان');
    return m;
  }
  function score() {
    var rows = C.map(function (c) { var a = S.ans[c.id]; return { c: c, a: a, pts: a === undefined ? 0 : Math.round(c.weight * a / 2) }; });
    var total = rows.reduce(function (s, r) { return s + r.pts; }, 0);
    var band = B.slice().reverse().filter(function (b) { return total >= b.min; })[0];
    return { rows: rows, total: total, band: band };
  }
  function tips() {
    var f = fac(), r = score().rows.filter(function (x) { return x.a !== undefined && x.a < 2; });
    r.sort(function (a, b) { return b.c.weight * (2 - b.a) - a.c.weight * (2 - a.a); });
    return r.map(function (x) { var t = x.c.tips[x.a]; if (x.c.id === 'data' && f) t += ' ' + f.dataHint; return { name: x.c.name, text: t }; });
  }
  function summary() {
    var f = fac(), s = score(), t = tips().slice(0, 4), L = [];
    L.push('ملخص مشروع التخرج (من معمل nodamo)', 'الكلية: ' + f.label, 'الفكرة: ' + S.idea.trim(), '', 'الدرجة: ' + s.total + ' من 100 (' + s.band.label + ')', '(تقدير مبني على قايمة مراجعة، مش توقع لنجاح المشروع)');
    s.rows.forEach(function (r) { L.push('- ' + r.c.name + ': ' + r.pts + '/' + r.c.weight + '، ' + r.c.levels[r.a || 0]); });
    L.push('', 'أول خطوات للتحسين:');
    t.forEach(function (x, i) { L.push((i + 1) + '. ' + x.name + ': ' + x.text); });
    L.push('', 'إضافات تقوّي المشروع:');
    f.extras.slice(0, 3).forEach(function (e) { L.push('- ' + e); });
    if (f.ethics) L.push('', 'تنبيه: ' + f.ethics);
    return L.join('\n');
  }

  var pages = {
    '/': function () {
      return card('var(--t-lav)', 'أهلاً بيكي', 'جهّزي مشروع التخرج', nona('أنا نونا، مرشدة معمل nodamo! هساعدك تراجعي فكرة مشروع تخرجك وتعرفي تقوّيها إزاي.', '#ff8fc7', true) +
        '<div class="nd-stack">' + link('/check', 'ابدئي تقييم مشروعي', 'primary big') + link('/sources', 'مصادر وأدوات كليتي', 'sky') + link('/prompt', 'برومبت لمشروعي', 'pink') + link('/about', 'عن المعمل', 'mint') + '</div>' +
        note('معلومة بصراحة', 'اللي بتشوفيه هنا قايمة مراجعة بقواعد مكتوبة ثابتة، مش ذكاء اصطناعي ومش توقع لنجاح المشروع. الدرجة تقدير مبني على إجاباتك.'));
    },
    '/check': function () {
      var done = C.filter(function (c) { return S.ans[c.id] !== undefined; }).length;
      var inner = nona('اختاري كليتك، واكتبي فكرتك، وجاوبي على 7 أسئلة. مفيش إجابة غلط، هي بس بتحدد الأولويات.', '#4cc9f0') + facPicker() +
        '<label class="nd-label" for="idea">فكرة مشروعك</label><textarea id="idea" class="nd-input" rows="4" placeholder="مثلاً: تطبيق بيساعد طلاب الثانوية يتابعوا مذاكرتهم بالتذكير">' + esc(S.idea) + '</textarea>' +
        '<div class="nd-prog"><span>' + done + '/7</span><div class="nd-track"><span style="width:' + Math.round(done / 7 * 100) + '%"></span></div></div>';
      C.forEach(function (c, i) {
        inner += '<div class="nd-q"><p class="nd-qt"><span class="nd-qn">' + (i + 1) + '</span>' + c.ask + '</p><div class="nd-opts">' +
          c.levels.map(function (l, k) { return '<button type="button" class="nd-btn start' + (S.ans[c.id] === k ? ' sel' : '') + '" data-ans="' + c.id + ':' + k + '">' + l + '</button>'; }).join('') + '</div></div>';
      });
      return card('var(--t-mint)', 'الخطوة الأولى', 'احكي لنونا عن مشروعك', inner + '<div id="gate"></div>');
    },
    '/result': function () {
      var m = missing();
      if (m.length) return card('var(--t-peach)', 'النتيجة', 'لسه مفيش نتيجة', nona('محتاجة منك شوية معلومات الأول.', '#ffd23f') + '<p class="nd-miss"><b>باقي:</b> ' + m.join('، ') + '.</p><div class="nd-stack">' + link('/check', 'كمّلي التقييم', 'primary') + '</div>');
      var f = fac(), s = score(), t = tips(), sum = summary();
      var h = card('var(--t-sun)', 'النتيجة', 'جاهزية مشروعك', nona('دي نتيجة قايمة المراجعة بتاعتي: تقدير مبني على إجاباتك، مش توقع لنجاح المشروع.', '#ff5d73', s.total >= 70) +
        '<div class="nd-scorewrap"><div class="nd-ring" style="--p:' + s.total + '"><div><b>' + s.total + '</b><small>من 100</small></div></div><div><div class="nd-band">' + s.band.label + '</div><p>' + s.band.note + '</p></div></div>');
      var rows = ''; s.rows.forEach(function (r, i) { rows += '<div class="nd-crit"><div class="nd-crit-top"><span>' + (i + 1) + '. ' + r.c.name + '</span><span class="v">' + r.pts + '/' + r.c.weight + '</span></div><span class="d">' + r.c.levels[r.a || 0] + '</span><div class="nd-mini"><span class="nd-l' + (r.a || 0) + '" style="width:' + Math.round((r.a || 0) / 2 * 100 || 6) + '%"></span></div></div>'; });
      h += card('var(--t-sky)', 'التفاصيل', 'نقطة بنقطة', rows + note('إزاي اتحسبت الدرجة', 'كل معيار له وزن (من 100). إجابتك بتجيب صفر أو نص أو كل وزن المعيار. الدرجة مجموعهم. مفيش ذكاء اصطناعي ولا مقارنة بمشاريع تانية.'));
      h += card('var(--t-peach)', 'اللي تعمليه', 'تحسينات مقترحة', t.length ? '<ol>' + t.map(function (x) { return '<li><b>' + esc(x.name) + ':</b> ' + esc(x.text) + '</li>'; }).join('') + '</ol>' : '<p>كل المعايير في أعلى مستوى. ركّزي على الإضافات اللي تحت.</p>');
      h += card('var(--t-mint)', f.label, 'إيه اللي يقوّي مشروعك', list(f.extras) + (f.ethics ? note('تنبيه', esc(f.ethics), true) : '') + '<div class="nd-stack">' + link('/sources', 'شوفي مصادر وأدوات كليتك', 'sky') + '</div>');
      h += card('var(--t-lav)', 'للحفظ', 'ملخص قابل للطباعة', '<pre class="nd-pre" id="sum">' + esc(sum) + '</pre><div class="nd-stack nd-noprint"><button type="button" class="nd-btn" data-copy="sum">نسخ الملخص</button><button type="button" class="nd-btn" data-print="1">طباعة أو حفظ PDF</button></div>');
      if (/^https:\/\//.test(FORM_URL)) h += card('var(--t-pink)', 'رأيك يفرق', 'قيّمي التجربة', '<p>خدي دقيقة وقوليلنا إيه اللي فادك وإيه اللي ناقص. إجاباتك بتساعدنا نحسّن المعمل.</p><div class="nd-stack nd-noprint"><a class="nd-btn coral big" href="' + esc(FORM_URL) + '" target="_blank" rel="noopener noreferrer">قيّمي التجربة</a></div>' + note('ملحوظة', 'الفورم بيتفتح على موقع Google في صفحة تانية. ما تكتبيش بيانات شخصية لو مش عايزة.'));
      return h;
    },
    '/sources': function () {
      var f = fac(), inner = nona('اختاري كليتك وهوريكي أنواع المصادر والأدوات. دي أمثلة للبداية، مش قايمة كاملة.', '#2ec4b6') + facPicker();
      if (f) inner += '<h3>مصادر ومراجع</h3>' + list(f.sources) + '<h3>أدوات</h3>' + list(f.tools) + '<h3>بيانات</h3>' + list(f.databases) + '<h3>مسابقات وفعاليات</h3>' + list(f.events) + note('تأكدي بنفسك', 'شروط ومواعيد المسابقات والإتاحة بتتغير. راجعي الموقع الرسمي لكل واحدة قبل ما تعتمدي عليها.');
      else inner += '<p>اختاري كليتك فوق.</p>';
      return card('var(--t-sky)', 'مصادر وأدوات', 'ابدئي منين؟', inner + '<div class="nd-stack"><a class="nd-btn sun" href="https://www.ekb.eg" target="_blank" rel="noopener noreferrer">بنك المعرفة المصري</a></div>');
    },
    '/prompt': function () {
      var inner = nona('بجهزلك برومبت تنسخيه لأي أداة ذكاء اصطناعي. بياخد كليتك وفكرتك من صفحة التقييم.', '#ffd23f') + facPicker() +
        '<label class="nd-label" for="idea">فكرة مشروعك</label><textarea id="idea" class="nd-input" rows="3" placeholder="اكتبي فكرتك هنا أو في صفحة التقييم">' + esc(S.idea) + '</textarea>' +
        '<p class="nd-small" style="margin:12px 0 4px">محتاجة مساعدة في</p><div class="nd-chips">' + STAGES.map(function (s) { return '<button type="button" class="nd-btn' + (S.stage === s.v ? ' sel' : '') + '" data-stage="' + s.v + '">' + s.l + '</button>'; }).join('') + '</div>' +
        '<div class="nd-stack"><button type="button" class="nd-btn primary big" data-make="1">اعملي البرومبت</button></div>';
      if (S.warn) inner += '<p class="nd-warn" role="status">اختاري الكلية واكتبي الفكرة الأول.</p>';
      if (S.prompt) inner += '<pre class="nd-pre" id="pr">' + esc(S.prompt) + '</pre><div class="nd-stack"><button type="button" class="nd-btn" data-copy="pr">نسخ البرومبت</button></div>' + note('نصيحة', 'راجعي أي معلومة من الذكاء الاصطناعي من مصدر موثوق، وما تكتبيش بيانات شخصية أو بيانات مرضى فيه.');
      return card('var(--t-pink)', 'أداة', 'برومبت لمشروعك', inner);
    },
    '/about': function () {
      return card('var(--t-lav)', 'عن المعمل', 'أنا nodamo', nona('nodamo معمل صغير بيبني أدوات بسيطة بتفيد الطلاب.', '#ff8fc7', true) +
        '<p>المعمل ده بتاع مشاريع وخدمات ذكاء اصطناعي. بنستعين بأدوات الذكاء الاصطناعي في الشغل، وأدوات الصفحة دي بتشتغل بقواعد ثابتة مش بذكاء اصطناعي مباشر.</p>' +
        note('عن نونا والنتيجة', 'نونا مرشدة بردود مكتوبة مسبقاً. درجة الجاهزية تقدير مبني على قايمة مراجعة بمعايير معروفة، مش توقع لنجاح المشروع.') +
        note('الخصوصية', 'اللي بتكتبيه بيتحفظ على جهازك بس (في المتصفح) ومبيتبعتش لأي سيرفر.') +
        '<div class="nd-stack">' + link('/check', 'ابدئي تقييم مشروعك', 'primary big') + '</div>');
    }
  };

  function gate() {
    var el = document.getElementById('gate'); if (!el) return;
    var m = missing();
    el.innerHTML = m.length ? '<p class="nd-miss" role="status"><b>باقي:</b> ' + m.join('، ') + '.</p>' : '<div class="nd-stack">' + link('/result', 'شوفي النتيجة', 'primary big') + '</div>';
  }

  function render(keepScroll) {
    var r = route(); if (!pages[r]) r = '/';
    var nav = '<nav class="nd-pills" aria-label="صفحات المعمل">' + NAV.map(function (n) { return '<a href="#' + n[0] + '"' + (n[0] === r ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('') + '</nav>';
    document.getElementById('app').innerHTML = '<header class="nd-hero"><i class="nd-blob nd-b1"></i><i class="nd-blob nd-b2"></i><i class="nd-blob nd-b3"></i><i class="nd-blob nd-b4"></i><h1>nodamo<span>.</span></h1><p>معمل صغير يساعد طلاب التخرج يراجعوا مشاريعهم</p></header>' + nav + pages[r]() +
      '<p class="nd-closing">نسخة تجريبية من nodamo. الإرشاد بقواعد ثابتة، مش ذكاء اصطناعي، والدرجة مش توقع للنجاح.</p>';
    if (r === '/check') gate();
    if (!keepScroll) window.scrollTo(0, 0);
  }

  function copyText(id, btn) {
    var text = document.getElementById(id).textContent;
    function done(ok) { var old = btn.textContent; btn.textContent = ok ? 'اتنسخ' : 'ما اتنسخش، حددي النص وانسخيه'; setTimeout(function () { btn.textContent = old; }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(); }); } else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(t); done(ok); }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.fac) { S.fac = b.dataset.fac; save(); render(true); }
    else if (b.dataset.ans) { var p = b.dataset.ans.split(':'); S.ans[p[0]] = +p[1]; save(); render(true); }
    else if (b.dataset.stage) { S.stage = b.dataset.stage; render(true); }
    else if (b.dataset.make) {
      var f = fac(), g = S.idea.trim();
      if (!f || !g) { S.warn = true; S.prompt = ''; } else {
        S.warn = false; var st = STAGES.filter(function (x) { return x.v === S.stage; })[0];
        S.prompt = 'أنا طالبة في كلية ' + f.label + ' وبجهّز مشروع تخرج.\nفكرة المشروع: ' + g + '\n\n' + st.ask + (f.promptNote ? '\n' + f.promptNote : '') + '\n\nاكتب بلغة بسيطة، وقدّم الرد في خطوات مرقمة. لو معلومة مش متأكد منها قولّي بدل ما تخمّن.';
      }
      render(true);
    }
    else if (b.dataset.copy) copyText(b.dataset.copy, b);
    else if (b.dataset.print) window.print();
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'idea') { S.idea = e.target.value; save(); gate(); }
  });
  window.addEventListener('hashchange', function () { render(false); });
  render(false);
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
