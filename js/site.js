/* Cappadocia Vista Tours · site v4 (27 Kas 2026)
   Kaydırma filmi yok. Hareket yalnız giriş videosu alanında: video oynar, yazılar sahneye göre değişir.
   Sıra: ölçüm · üst çubuk ve menüler · giriş videosu · yana kayan şeritler · tur süzgeci · görünürken giriş ·
   galeri ve büyütme · iletişim formu · tur sayfasındaki rezervasyon kutusu (WhatsApp'sız, VISTA'ya).
   Her parça kendi içinde korunur: biri hata verirse diğerleri çalışmaya devam eder. */
(function () {
'use strict';

var kok = document.documentElement;
function el(id) { return document.getElementById(id); }
function hepsi(s, k) { return [].slice.call((k || document).querySelectorAll(s)); }
function dene(ad, f) { try { f(); } catch (e) { try { console.error(ad, e); } catch (x) {} } }
function durdur(o) { o.preventDefault(); }

var V = {};
try { V = JSON.parse(el('veri').textContent); } catch (e) {}
var DIL = V.dil || document.body.getAttribute('data-dil') || 'en';
var az = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- ölçüm ---------- */
window.dataLayer = window.dataLayer || [];
try { localStorage.setItem('dil', DIL); } catch (e) {}
dataLayer.push({ event: 'dil_sayfasi', dil: DIL });
dene('olcum', function () {
  hepsi('a.wa').forEach(function (a) { a.addEventListener('click', function () {
    dataLayer.push({ event: 'whatsapp_tik', dil: DIL, yer: a.getAttribute('data-olay') }); }); });
  hepsi('a[data-olay="instagram"]').forEach(function (a) { a.addEventListener('click', function () {
    dataLayer.push({ event: 'instagram_tik', dil: DIL }); }); });
});

/* ---------- üst çubuk, açılır listeler, telefon menüsü ---------- */
var menuKapa = null;
dene('ust', function () {
  // tur sayfasında (8 Ara 2026 gece) rezervasyon kutusu ekrandayken de gizlenir: telefonda formun üstüne binmesin
  var bar = el('bar'), yaz = el('yaz'), iletisim = el('iletisim') || el('rez'), bekle = false;
  // 10 Ara 2026 gece (Hüseyin Bey'in videosu, GetYourGuide): "kaydırdığım zaman orada sabit kalıyor, bizdeki yukarı kayıyor; sabit
  // bırakırsak çok iyi olur". Masaüstünde kutu yapışık durur (css); telefonda kutu yukarıda kalınca altta fiyat + düğme çubuğu çıkar.
  var cubuk = el('rzCubuk');
  function bak() {
    bekle = false;
    var y = window.pageYOffset || kok.scrollTop || 0, r, ac;
    if (bar) bar.classList.toggle('kaydi', y > 6);
    if (iletisim) r = iletisim.getBoundingClientRect();
    if (yaz && r) yaz.classList.toggle('gizli', r.top < window.innerHeight * 0.7 && r.bottom > 80);   // iletişimde zaten büyük WhatsApp düğmesi var
    if (cubuk && r) {
      ac = r.bottom < 70;                               // rezervasyon kutusu yukarıda kaldı
      cubuk.classList.toggle('acik', ac);
      document.body.classList.toggle('cubuk-acik', ac);
    }
  }
  window.addEventListener('scroll', function () { if (!bekle) { bekle = true; (window.requestAnimationFrame || setTimeout)(bak); } }, { passive: true });
  bak();

  var acilirlar = hepsi('.acilir');
  function kapat(haric) { acilirlar.forEach(function (a) {
    if (a !== haric) { a.classList.remove('acik'); a.querySelector('button').setAttribute('aria-expanded', 'false'); } }); }
  acilirlar.forEach(function (a) {
    var d = a.querySelector('button');
    d.addEventListener('click', function (o) {
      o.stopPropagation();
      var acik = !a.classList.contains('acik');
      kapat(a); a.classList.toggle('acik', acik); d.setAttribute('aria-expanded', acik ? 'true' : 'false');
    });
    hepsi('a', a).forEach(function (b) { b.addEventListener('click', function () { kapat(); }); });
  });
  document.addEventListener('click', function () { kapat(); });
  document.addEventListener('keydown', function (o) { if (o.key === 'Escape' || o.keyCode === 27) { kapat(); if (menuKapa) menuKapa(); } });

  var menu = el('menu'), ac = el('menuAc'), kapa = el('menuKapat');
  if (!menu || !ac) return;
  function durum(acik) {
    ac.setAttribute('aria-expanded', acik ? 'true' : 'false');
    document.body.style.overflow = acik ? 'hidden' : '';
    if (acik) { menu.hidden = false; setTimeout(function () { menu.className = 'cekmece acik'; }, 20); }
    else { menu.className = 'cekmece'; setTimeout(function () { menu.hidden = true; }, 260); }
  }
  ac.addEventListener('click', function () { durum(true); });
  if (kapa) kapa.addEventListener('click', function () { durum(false); });
  hepsi('a', menu).forEach(function (a) { a.addEventListener('click', function () { durum(false); }); });
  menuKapa = function () { if (!menu.hidden) durum(false); };
});

/* ---------- giriş videosu: sahneye göre yazı, sekmeler, ilerleme çizgisi ---------- */
dene('giris', function () {
  var v = el('gVideo'), cerceve = el('gCerceve');
  if (!v || !cerceve) return;
  var anlar = V.giris || [0], yazilar = hepsi('.g-yazi', cerceve), sekmeler = hepsi('#gSekme button'), dur = el('gDur');
  var cizgiler = sekmeler.map(function (s) { return s.querySelector('u'); });
  var aktif = 0, elle = false, gorunur = true, bozuk = false, donen = null, cizim = false;
  var cince = DIL === 'zh' || DIL === 'ja';

  // başlıklar kelime kelime (Çincede harf harf) yükselsin diye parçalanır
  hepsi('.g-h', cerceve).forEach(function (h) {
    var n = 0, yazi = h.textContent, parcalar = cince ? yazi.split('') : yazi.split(/(\s+)/);
    h.setAttribute('aria-label', yazi);
    h.textContent = '';
    parcalar.forEach(function (p) {
      if (!p) return;
      if (/^\s+$/.test(p)) { h.appendChild(document.createTextNode(' ')); return; }
      var k = document.createElement('span'), i = document.createElement('i');
      k.className = 'k'; k.setAttribute('aria-hidden', 'true'); i.textContent = p; i.style.setProperty('--k', n++);
      k.appendChild(i); h.appendChild(k);
    });
  });

  function goster(i) {
    if (i === aktif) return;
    aktif = i;
    yazilar.forEach(function (y, j) {
      y.classList.toggle('secili', j === i);
      if (j === i) y.removeAttribute('aria-hidden'); else y.setAttribute('aria-hidden', 'true');
    });
    sekmeler.forEach(function (s, j) { s.classList.toggle('secili', j === i); });
  }
  var kuyruk = V.giris_kuyruk || 0;                         // videonun sonundaki balonlar: ilk sahnenin devamı (başa dönüş göze batmasın)
  function sonda(t) { return kuyruk && t >= kuyruk - 0.05; }
  function sahne(t) { var i = 0, k; if (sonda(t)) return 0; for (k = 0; k < anlar.length; k++) if (t >= anlar[k] - 0.05) i = k; return i; }
  function cizgi(i, oran) {
    cizgiler.forEach(function (c, j) { if (c) c.style.width = (j < i ? 100 : j > i ? 0 : Math.round(oran * 1000) / 10) + '%'; });
  }
  function ciz() {
    cizim = false;
    if (bozuk) return;
    var t = v.currentTime || 0, i = sahne(t), bas = anlar[i], son = anlar[i + 1] || kuyruk || v.duration || bas + 7;
    goster(i);
    cizgi(i, sonda(t) ? 0 : Math.max(0, Math.min(1, (t - bas) / Math.max(0.1, son - bas))));
    if (!v.paused) iste();
  }
  function iste() { if (!cizim) { cizim = true; (window.requestAnimationFrame || setTimeout)(ciz); } }
  function dugme() {
    if (!dur) return;
    var durdu = bozuk ? !donen : v.paused;
    dur.classList.toggle('durdu', durdu);
    dur.setAttribute('aria-label', dur.getAttribute(durdu ? 'data-oynat' : 'data-dur'));
  }
  function oynat() { var s = v.play(); if (s && s.then) s.then(dugme, dugme); }

  // video açılamazsa (çok eski cihaz, kopuk bağlantı): kapak fotoğrafı kalır, yazılar kendi kendine döner
  function don(ac) {
    clearInterval(donen); donen = null;
    if (ac) donen = setInterval(function () { var i = (aktif + 1) % yazilar.length; goster(i); cizgi(i, 1); }, 5200);
    dugme();
  }
  v.addEventListener('error', function () { if (!bozuk) { bozuk = true; if (!az) don(true); } });

  v.addEventListener('play', function () { dugme(); iste(); });
  v.addEventListener('pause', dugme);
  v.addEventListener('timeupdate', iste);
  v.addEventListener('seeked', iste);

  sekmeler.forEach(function (s, i) { s.addEventListener('click', function () {
    dataLayer.push({ event: 'giris_sahne', dil: DIL, yer: 'sahne-' + (i + 1) });
    if (bozuk) { goster(i); cizgi(i, 1); return; }
    try { v.currentTime = anlar[i] + 0.06; } catch (e) {}
    goster(i); cizgi(i, 0);
    if (v.paused && !elle) oynat();
  }); });
  if (dur) dur.addEventListener('click', function () {
    if (bozuk) { don(!donen); return; }
    if (v.paused) { elle = false; oynat(); } else { elle = true; v.pause(); }
  });

  var dar = window.innerWidth < 700 || !!(navigator.connection && navigator.connection.saveData);
  v.src = v.getAttribute(dar ? 'data-dar' : 'data-genis');
  if (az) { elle = true; dugme(); } else oynat();

  // alan ekranda değilken ve sekme gizliyken video durur (pil ve veri harcamasın)
  if ('IntersectionObserver' in window) new IntersectionObserver(function (k) {
    gorunur = k[0].isIntersecting;
    if (bozuk) return;
    if (!gorunur && !v.paused) v.pause(); else if (gorunur && v.paused && !elle) oynat();
  }, { threshold: 0.2 }).observe(cerceve);
  document.addEventListener('visibilitychange', function () {
    if (bozuk) return;
    if (document.hidden) { if (!v.paused) v.pause(); } else if (gorunur && !elle) oynat();
  });
});

/* ---------- yana kayan şeritler: ok bir sayfa (3-4 kart) birden kaydırır ---------- */
dene('serit', function () {
  hepsi('.serit').forEach(function (s) {
    var oklar = hepsi('[data-kay="' + s.id + '"]'), bekle = false;
    if (!oklar.length) return;
    function bak() {
      bekle = false;
      var son = s.scrollWidth - s.clientWidth - 4;
      oklar.forEach(function (o) { o.disabled = +o.getAttribute('data-yon') < 0 ? s.scrollLeft < 4 : s.scrollLeft > son; });
    }
    oklar.forEach(function (o) { o.addEventListener('click', function () {
      var kart = s.firstElementChild, bosluk = parseFloat(getComputedStyle(s).columnGap) || 0;
      var adim = kart ? kart.getBoundingClientRect().width + bosluk : s.clientWidth;
      var sayi = Math.max(1, Math.round(s.clientWidth / adim));           // ekranda kaç kart varsa o kadar kayar
      var x = s.scrollLeft + (+o.getAttribute('data-yon')) * adim * sayi;
      if (s.scrollTo && !az) s.scrollTo({ left: x, behavior: 'smooth' }); else s.scrollLeft = x;
    }); });
    s.addEventListener('scroll', function () { if (!bekle) { bekle = true; setTimeout(bak, 80); } }, { passive: true });
    window.addEventListener('resize', bak);
    bak();
    kendiKay(s, oklar);
  });
});
/* data-oto olan şerit (giriş altındaki tur şeridi) kendi kendine sağa kayar: fare üstündeyken, elle kaydırılınca ve ekranda
   değilken bekler; sona gelince başa döner. "Hareketi azalt" ayarında hiç kaymaz. */
function kendiKay(s, oklar) {
  if (!s.hasAttribute('data-oto') || az || !s.scrollTo) return;
  var bekleme = Date.now() + 2500, gorunur = !('IntersectionObserver' in window);
  function ara() { bekleme = Date.now() + 7000; }
  ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin'].forEach(function (o) { s.addEventListener(o, ara, { passive: true }); });
  s.addEventListener('mouseenter', function () { bekleme = Infinity; });
  s.addEventListener('mouseleave', function () { bekleme = Date.now() + 1500; });
  oklar.forEach(function (o) { o.addEventListener('click', ara); });
  if (!gorunur) new IntersectionObserver(function (k) { gorunur = k[0].isIntersecting; }, { threshold: 0.6 }).observe(s);
  setInterval(function () {
    if (!gorunur || document.hidden || Date.now() < bekleme) return;
    var kart = s.firstElementChild;
    if (!kart || s.scrollWidth <= s.clientWidth + 4) return;
    var adim = kart.getBoundingClientRect().width + (parseFloat(getComputedStyle(s).columnGap) || 0);
    s.scrollTo({ left: s.scrollLeft > s.scrollWidth - s.clientWidth - 4 ? 0 : s.scrollLeft + adim, behavior: 'smooth' });
  }, 2800);
}

/* ---------- tur ızgarası: kategori süzgeci ---------- */
var turSuz = null;
dene('turlar', function () {
  var izgara = el('turIzgara'), suz = el('turSuz');
  if (!izgara || !suz) return;
  var kartlar = hepsi('.tk', izgara), dugmeler = hepsi('button', suz), secili = 'hepsi';
  turSuz = function (g, sessiz) {
    if (!dugmeler.some(function (d) { return d.getAttribute('data-grup') === g; })) g = 'hepsi';
    if (g === secili) return;
    secili = g;
    dugmeler.forEach(function (d) {
      var s = d.getAttribute('data-grup') === g;
      d.className = s ? 'secili' : ''; d.setAttribute('aria-pressed', s ? 'true' : 'false');
      if (s && d.scrollIntoView && suz.scrollWidth > suz.clientWidth) suz.scrollLeft = d.offsetLeft - 16;
    });
    kartlar.forEach(function (k) {
      k.hidden = g !== 'hepsi' && k.getAttribute('data-g') !== g;
      k.classList.add('gir');
    });
    if (!sessiz) dataLayer.push({ event: 'tur_suzgec', dil: DIL, yer: g });
  };
  dugmeler.forEach(function (d) { d.addEventListener('click', function () {
    turSuz(d.getAttribute('data-grup'));
    var ust = izgara.getBoundingClientRect().top;                        // süzünce liste başı görünür kalsın
    if (ust < 0) window.scrollTo(0, (window.pageYOffset || 0) + suz.getBoundingClientRect().top - (el('bar') ? el('bar').offsetHeight : 0));
  }); });
  // üst menü, kategori şeridi ve alt menüdeki kategori bağlantıları: aynı sayfadaysa süzer, sonra bölüme iner
  hepsi('a[data-grup][href^="#"]').forEach(function (a) { a.addEventListener('click', function () {
    turSuz(a.getAttribute('data-grup'));
  }); });
  // giriş altındaki tur şeridi: kutuya basınca süzgeç "tümü"ne döner (kart gizli kalmasın), sayfa o turun kartına iner
  // (inişi bağlantının kendisi yapar: #tur-<kod>), kart kısa süre işaretlenir
  var isaretSure = 0;
  hepsi('a[data-git]').forEach(function (a) { a.addEventListener('click', function () {
    var kod = a.getAttribute('data-git'), kart = el('tur-' + kod);
    if (!kart) return;
    turSuz('hepsi', true);
    kartlar.forEach(function (k) { k.classList.remove('isaret'); });
    kart.classList.add('gir'); kart.classList.add('isaret');
    clearTimeout(isaretSure);
    isaretSure = setTimeout(function () { kart.classList.remove('isaret'); }, 3600);
    dataLayer.push({ event: 'serit_tur', dil: DIL, yer: kod });
  }); });
  // tur sayfasından gelen: ?g=macera
  var gelen = /[?&]g=([a-z0-9]{2,12})/.exec(location.search);
  if (gelen) turSuz(gelen[1], true);
});

/* ---------- görünürken giriş ---------- */
dene('gir', function () {
  var hedefler = hepsi('[data-gir]');
  if (az || !('IntersectionObserver' in window)) { hedefler.forEach(function (e) { e.classList.add('gir'); }); return; }
  var g = new IntersectionObserver(function (kayitlar) {
    kayitlar.forEach(function (k) { if (k.isIntersecting) { k.target.classList.add('gir'); g.unobserve(k.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  hedefler.forEach(function (e) { g.observe(e); });
});

/* ---------- galeri: süzgeç + büyütme ---------- */
dene('galeri', function () {
  var izgara = el('izgara'), suz = el('suz'), kutu = el('buyut');
  if (!izgara || !kutu) return;                       // süzgeç yalnız ana sayfada; tur sayfasında o turun kareleri var
  var kareler = hepsi('.kare', izgara), dugmeler = suz ? hepsi('button', suz) : [], secili = 'hepsi', gorunen = kareler.slice();
  var resim = el('bResim'), bKat = el('bKat'), bSayi = el('bSayi'), acik = -1, sonOdak = null, x0 = null;

  function suzgec(kat) {
    if (kat === secili) return;
    secili = kat; gorunen = [];
    dugmeler.forEach(function (d) {
      var s = d.getAttribute('data-kat') === kat;
      d.className = s ? 'secili' : ''; d.setAttribute('aria-pressed', s ? 'true' : 'false');
    });
    kareler.forEach(function (k) {
      var g = kat === 'hepsi' || k.getAttribute('data-kat') === kat;
      k.hidden = !g;
      if (g) gorunen.push(k);
    });
    dataLayer.push({ event: 'galeri_suzgec', dil: DIL, kategori: kat });
  }
  dugmeler.forEach(function (d) { d.addEventListener('click', function () { suzgec(d.getAttribute('data-kat')); }); });

  function goster(i) {
    var n = gorunen.length, k, yeni;
    if (!n) return;
    acik = (i + n) % n; k = gorunen[acik];
    resim.className = 'soluk';
    yeni = new Image();
    yeni.onload = yeni.onerror = function () {
      if (gorunen[acik] !== k) return;
      resim.src = yeni.src; resim.alt = k.querySelector('img').alt; resim.className = '';
    };
    yeni.src = k.href;
    bKat.textContent = (V.kat || {})[k.getAttribute('data-kat')] || '';
    bSayi.textContent = (acik + 1) + ' / ' + n;
    if (n > 1) new Image().src = gorunen[(acik + 1) % n].href;      // sıradaki önden gelsin
  }
  function ac(i) {
    kutu.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(function () { kutu.className = 'buyut acik'; }, 20);
    goster(i);
    try { el('bKapat').focus(); } catch (e) {}
  }
  function kapat() {
    kutu.className = 'buyut'; acik = -1;
    document.body.style.overflow = '';
    setTimeout(function () { kutu.hidden = true; resim.removeAttribute('src'); }, 300);
    try { if (sonOdak) sonOdak.focus(); } catch (e) {}
  }
  kareler.forEach(function (k) { k.addEventListener('click', function (o) {
    o.preventDefault(); sonOdak = k; ac(gorunen.indexOf(k));
    dataLayer.push({ event: 'galeri_ac', dil: DIL, kategori: k.getAttribute('data-kat') });
  }); });
  // tur sayfasının başındaki fotoğraf düzeni: küçük kareler ve "Tüm fotoğraflar" aynı büyütme penceresini açar
  hepsi('[data-kare]').forEach(function (a) { a.addEventListener('click', function (o) {
    var k = kareler[+a.getAttribute('data-kare')];
    if (!k) return;
    o.preventDefault(); sonOdak = a; ac(gorunen.indexOf(k));
    dataLayer.push({ event: 'galeri_ac', dil: DIL, kategori: k.getAttribute('data-kat') });
  }); });
  el('bKapat').addEventListener('click', kapat);
  el('bGeri').addEventListener('click', function () { goster(acik - 1); });
  el('bIleri').addEventListener('click', function () { goster(acik + 1); });
  kutu.addEventListener('click', function (o) { if (o.target === kutu) kapat(); });
  kutu.addEventListener('touchmove', durdur, { passive: false });
  kutu.addEventListener('touchstart', function (o) { x0 = o.touches[0].clientX; }, { passive: true });
  kutu.addEventListener('touchend', function (o) {
    if (x0 === null) return;
    var dx = o.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 48) goster(acik + (dx < 0 ? 1 : -1));
  });
  document.addEventListener('keydown', function (o) {
    if (acik < 0) return;
    var t = o.key || o.keyCode;
    if (t === 'Escape' || t === 'Esc' || t === 27) kapat();
    else if (t === 'ArrowRight' || t === 39) goster(acik + 1);
    else if (t === 'ArrowLeft' || t === 37) goster(acik - 1);
  });
});

/* ---------- ortak: WhatsApp'ı açar, VISTA bağlıysa talebi panele de bildirir ---------- */
function iki(n) { return ('0' + n).slice(-2); }
function koy(sablon, v) { return String(sablon || '').replace('{v}', v); }
function bugun() { var b = new Date(); return b.getFullYear() + '-' + iki(b.getMonth() + 1) + '-' + iki(b.getDate()); }
function gunAyYil(tarih) { var b = tarih.split('-'); return b.length === 3 ? b[2] + '.' + b[1] + '.' + b[0] : tarih; }
function gonder(satirlar, talep) {
  var url = 'https://wa.me/' + V.wa_no + '?text=' + encodeURIComponent(satirlar.join('\n')), pencere;
  dataLayer.push({ event: 'form_gonder', dil: DIL, turlar: talep.turlar, kisi: talep.kisi || null, tarih_var: !!talep.tarih });
  // VISTA bağlıysa talep panele de düşer (adres: sitedeki VISTA kodundan; yoksa metinler.py FORM_UC)
  var uc = (window.vista && window.vista.uc) ? window.vista.uc + '/api/vista/talep' : V.form_uc;
  if (uc && window.fetch) {
    try {                                            // başlık eklenmez: tarayıcı ön sorgu yapmadan doğrudan gönderir
      talep.dil = DIL; talep.z = window.vista ? window.vista.id : '';
      fetch(uc, { method: 'POST', keepalive: true, credentials: 'omit', body: JSON.stringify(talep) }).then(function () {}, function () {});
    } catch (e) {}
  }
  pencere = window.open(url, '_blank');
  if (pencere) { try { pencere.opener = null; } catch (e) {} } else location.href = url;
}

/* ---------- iletişim formu ---------- */
// Formda yalnız beş ana turun kutusu var; diğer hizmetlerden biriyle gelinince kendi kutusu eklenir
function kutuEkle(tur, ad) {
  var alan = document.querySelector('#form .secenek'), l, k, i, s;
  if (!alan || !ad) return null;
  l = document.createElement('label'); l.className = 'tik';
  k = document.createElement('input'); k.type = 'checkbox'; k.name = 'tur'; k.value = ad; k.setAttribute('data-tur', tur);
  i = document.createElement('i'); s = document.createElement('span'); s.textContent = ad;
  l.appendChild(k); l.appendChild(i); l.appendChild(s); alan.appendChild(l);
  return k;
}
dene('form', function () {
  var form = el('form');
  if (!form) return;
  var alan = form.elements;
  try { alan.tarih.min = bugun(); } catch (e) {}
  try {                                               // tur sayfasındaki "Talep formu" buraya ?tur=balon ile gelir: o tur işaretli açılır
    var gelen = /[?&]tur=([a-z0-9]{2,12})/.exec(location.search), kutu = gelen && form.querySelector('input[data-tur="' + gelen[1] + '"]'), h;
    if (gelen && !kutu && (h = document.querySelector('#tur-' + gelen[1] + ' h3'))) kutu = kutuEkle(gelen[1], h.textContent);
    if (kutu) kutu.checked = true;
  } catch (e) {}
  form.addEventListener('submit', function (o) {
    o.preventDefault();
    var ad = alan.ad.value.replace(/\s+/g, ' ').replace(/^ | $/g, '');
    var tarih = alan.tarih.value, kisi = alan.kisi.value.replace(/\s/g, ''), not = alan.mesaj.value.replace(/^\s+|\s+$/g, '');
    var isaretli = hepsi('input[name="tur"]:checked', form);
    var adlar = isaretli.map(function (i) { return i.value; }), kodlar = isaretli.map(function (i) { return i.getAttribute('data-tur'); });
    var satir = [ad ? koy(V.m_selam, ad) : V.m_adsiz];
    if (tarih) satir.push(koy(V.m_tarih, gunAyYil(tarih)));
    if (kisi) satir.push(koy(V.m_kisi, kisi));
    if (adlar.length) satir.push(koy(V.m_turlar, adlar.join(V.ayrac)));
    if (not) satir.push(not);
    satir.push(V.etiket);
    gonder(satir, { ad: ad, tarih: tarih, kisi: kisi, turlar: kodlar, mesaj: not });
  });
});

/* ---------- tur sayfası: rezervasyon kutusu (8 Ara 2026) ----------
   Hüseyin Bey: "WhatsApp'tan yazmak istemiyor müşteri, buradan yazsın". 1. adım tarih + yetişkin / çocuk, 2. adım ad soyad, WhatsApp
   numarası, otel (e-posta, not isteğe bağlı). Gönderilince doğrudan VISTA'ya gider (/api/vista/rez); VISTA misafire WhatsApp'tan yazar,
   siparişi firmaya iletir. VISTA'ya ulaşılamazsa bilgiler kaybolmasın diye hazır WhatsApp mesajı önerilir. */
// Numara kuralı ../../vista_is.py → telefon_duzelt ile AYNI (birini değiştiren ötekini de değiştirir).
function telDuzelt(s) {
  s = String(s || '').replace(/^\s+|\s+$/g, '');
  var r = s.replace(/\D/g, '');
  if (s.charAt(0) !== '+') {
    if (r.slice(0, 2) === '00') r = r.slice(2);
    else if (r.length === 11 && r.slice(0, 2) === '05') r = '9' + r;
    else if (r.length === 10 && r.charAt(0) === '5') r = '90' + r;
  }
  return r.length >= 10 && r.length <= 15 && r.charAt(0) !== '0' ? r : '';
}
function sade(s) { return String(s || '').replace(/\s+/g, ' ').replace(/^ | $/g, ''); }
/* Göreme'de gün batımı, Türkiye saatiyle (UTC+3), gece yarısından dakika. NOAA formülü; sunucudaki ../../vista_is.py → gun_batimi ile AYNI.
   Hüseyin Bey (10 Ara 2026): "gün batımı turu 2 saat, alışıyla 2 saat 15 dakika fark bırakmamız lazım". */
function gunBatimi(t) {
  var g = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10))), bas = Date.UTC(+t.slice(0, 4), 0, 1);
  var y = 2 * Math.PI / 365 * Math.round((g - bas) / 864e5), c = Math.cos, s = Math.sin, r = Math.PI / 180;
  var eq = 229.18 * (0.000075 + 0.001868 * c(y) - 0.032077 * s(y) - 0.014615 * c(2 * y) - 0.040849 * s(2 * y));
  var dek = 0.006918 - 0.399912 * c(y) + 0.070257 * s(y) - 0.006758 * c(2 * y) + 0.000907 * s(2 * y) - 0.002697 * c(3 * y) + 0.00148 * s(3 * y);
  var en = 38.643 * r, ha = Math.acos(c(90.833 * r) / (c(en) * c(dek)) - Math.tan(en) * Math.tan(dek)) / r;
  return Math.floor(720 - 4 * (34.829 - ha) - eq + 180);
}
function ss(dk) { return iki(Math.floor(dk / 60)) + ':' + iki(dk % 60); }
function gbAlis(t) { var dk = gunBatimi(t) - 135; return ss(dk - dk % 5); }
dene('mini', function () {
  var form = el('mini');
  if (!form) return;
  var alan = form.elements, kod = form.getAttribute('data-kod'), turAd = form.getAttribute('data-ad');
  var YARIM = form.getAttribute('data-yarim') === '1', ARAC = form.getAttribute('data-arac') || '', KAP = +form.getAttribute('data-kap') || 0;
  var R = V.rez || {}, TB = V.tb || {}, adim1 = form.querySelector('[data-adim="1"]'), adim2 = form.querySelector('[data-adim="2"]');
  var tarihD = form.querySelector('[data-takvim]'), tarihY = form.querySelector('[data-tarih-yazi]'), dokuK = form.querySelector('[data-doku]');
  var hata = form.querySelector('.rz-hata'), dugme = form.querySelector('[data-gonder]'), tamam = el('rezTamam'), gidiyor = false;
  // 10 Ara 2026 (Hüseyin Bey): seçenek (ekonomik balon, ATV / at 2 saat gün batımı) + saat seçimi (gün içi saat başı ya da gün batımı)
  var SAATLI = +form.getAttribute('data-saatli') || 0, secler = hepsi('input[name="secenek"]', form);
  var saatAlan = form.querySelector('[data-saat-alan]'), gbNot = form.querySelector('[data-gbnot]');
  // 19 Ara 2026 (Hüseyin Bey): "Formda balon fiyatını sor akışı olsun, günlük canlı fiyat neyse o verilsin". Balonda fiyat tahmini:
  // dökümün altında not, takvimde günlerin altında sabit fiyat yok, düğme "güncel fiyatı sor"; günün fiyatını VISTA WhatsApp'tan yazar.
  var BALON = form.getAttribute('data-balon') === '1';
  function secKod() { var s = form.querySelector('input[name="secenek"]:checked'); return s ? s.value : kod; }
  function secAd() { var s = form.querySelector('input[name="secenek"]:checked'); return s ? sade(s.parentNode.querySelector('b').textContent) : ''; }
  function gbMu() { return /^(atvgb|atgb)$/.test(secKod()) || (alan.saat && alan.saat.value === 'sunset'); }
  function saatYazi() { if (!SAATLI) return ''; if (gbMu()) return String(R.saat_gb || '').replace('{s}', alan.tarih.value ? gbAlis(alan.tarih.value) : ''); return alan.saat ? alan.saat.value : ''; }
  function gunEkle(t, n) { var d = new Date(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10) + n); return d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate()); }
  // balon şafakta uçar: bugün seçilemez. En uzak tarih sunucudaki sınırla aynı (400 gün, ../../vista_is.py SITE_REZ_GUN).
  var ILK, SON;
  function istanbulAn() {
    var simdi = new Date(), p = {}, f;
    try {
      f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      f.formatToParts(simdi).forEach(function (x) { p[x.type] = x.value; });
      return { gun: p.year + '-' + p.month + '-' + p.day, dk: (+p.hour % 24) * 60 + +p.minute };
    } catch (e) {
      simdi = new Date(+simdi + 3 * 3600000);
      return { gun: simdi.getUTCFullYear() + '-' + iki(simdi.getUTCMonth() + 1) + '-' + iki(simdi.getUTCDate()), dk: simdi.getUTCHours() * 60 + simdi.getUTCMinutes() };
    }
  }
  function tarihSinirlari(an) {
    ILK = /^(balon|soganli|balontur)$/.test(kod) ? gunEkle(an.gun, 1) : an.gun;
    SON = gunEkle(an.gun, 400);
  }
  tarihSinirlari(istanbulAn());
  var uyarilar = {
    tr: { gec: 'Bu alış saati geçti. Başka bir tarih veya saat seçin.', fiyat: 'Fiyat bilgisi değişti. Yeni özeti kontrol edip tekrar gönderin.' },
    en: { gec: 'This pickup time has passed. Choose another date or time.', fiyat: 'The price information has changed. Review the updated summary and submit again.' },
    es: { gec: 'La hora de recogida ya pasó. Elige otra fecha u hora.', fiyat: 'La información del precio cambió. Revisa el resumen actualizado y vuelve a enviar la solicitud.' },
    zh: { gec: '此接送时间已过，请选择其他日期或时间。', fiyat: '价格信息已变更，请查看更新后的摘要并重新提交。' }
  };
  var ekUyari = uyarilar[DIL] || uyarilar.en;
  function saatGecti(tarih, saat, an) {
    var m = /^(\d{2}):(\d{2})$/.exec(saat || '');
    return !!(m && tarih === an.gun && +m[1] * 60 + +m[2] <= an.dk);
  }
  function tarihSaatKontrol() {
    var t = alan.tarih.value, an = istanbulAn(), saat = alan.saat && alan.saat.value;
    tarihSinirlari(an);
    if (!t || t < ILK || t > SON) return { metin: R.h_tarih, alan: tarihD };
    if (!SAATLI) return null;
    if (!gbMu() && !saat) return { metin: R.h_saat, alan: alan.saat };
    if (saatGecti(t, gbMu() ? gbAlis(t) : saat, an)) return { metin: ekUyari.gec, alan: gbMu() ? tarihD : alan.saat };
    return null;
  }
  function sayi(g, en, ust) { var n = parseInt(g.value, 10); return isNaN(n) ? en : Math.max(en, Math.min(ust, n)); }
  function kisiler() { return { y: sayi(alan.yetiskin, 1, 60), c: sayi(alan.cocuk, 0, 30), b: alan.bebek ? sayi(alan.bebek, 0, 20) : 0 }; }
  function cok(tek, cogul, n) { return koy(n === 1 ? tek : cogul, n); }
  function kisiYazi(k) { return cok(R.oz_y1, R.oz_y, k.y) + (k.c ? ', ' + cok(R.oz_c1, R.oz_c, k.c) : '') + (k.b ? ', ' + cok(R.oz_b1, R.oz_b, k.b) : ''); }
  function tarihYaz(t) {
    try { return new Date(t + 'T12:00:00').toLocaleDateString(DIL, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return gunAyYil(t); }
  }
  hepsi('.sayac', form).forEach(function (s) {
    var g = s.querySelector('input'), en = +g.min, ust = +g.max;
    hepsi('button', s).forEach(function (d) { d.addEventListener('click', function () {
      g.value = Math.max(en, Math.min(ust, sayi(g, en, ust) + (+d.getAttribute('data-d'))));
      doku();
    }); });
  });

  /* ---- fiyat dökümü (8 Ara 2026 gece): sayfadaki fiyat (js/fiyat.js → vistaFiyat.deger) × kişi / araç. Fiyat okunamadıysa görünmez.
     Çocuk ve araç kuralı sayfa_uret.py YARIM_UCRET / ARAC_KAP (Hüseyin Bey'in VISTA bilgisi). */
  var sonFiyat = null, gorulenFiyat = '';
  function fiyatImzasi() { return sonFiyat ? JSON.stringify([sonFiyat.tutar, sonFiyat.para, sonFiyat.den]) : ''; }
  function rakam(n) { var r = Math.round(n * 100) / 100; return r % 1 === 0 ? String(r) : r.toFixed(2).replace('.', TB.ond || '.'); }
  function tutar(n, f) { return String(TB.fiyat || '{v} {s}').replace('{v}', rakam(n)).replace('{s}', f.simge); }
  function satirP(a, b, sinif) {
    var p = document.createElement('p'), x = document.createElement('span'), z = document.createElement('span');
    x.textContent = a; z.textContent = b; p.appendChild(x); p.appendChild(z); if (sinif) p.className = sinif; return p;
  }
  function balonNot() {
    if (!R.balon_not) return;
    var s = document.createElement('small'); s.className = 'balon-not'; s.textContent = R.balon_not; dokuK.appendChild(s);
  }
  function doku() {
    var f = ((window.vistaFiyat || {}).deger || {})[secKod()], k = kisiler(), satir = [], top, n, cf, not = '';
    sonFiyat = null;
    if (!dokuK) return;
    if (!f || !(f.n > 0)) {                                   // fiyatı yok (Balon + Tur): balonda yalnız not görünür
      dokuK.textContent = '';
      if (BALON) balonNot();
      dokuK.hidden = !dokuK.firstChild;
      return;
    }
    if (f.b === 'arac' && ARAC && KAP) {
      n = Math.ceil((k.y + k.c) / KAP);
      top = n * f.n;
      satir.push([cok(R['d_' + ARAC + '1'], R['d_' + ARAC], n) + ' × ' + tutar(f.n, f), tutar(top, f)]);
      not = R['d_' + ARAC + '_not'];
    } else {
      top = k.y * f.n;
      satir.push([cok(R.oz_y1, R.oz_y, k.y) + ' × ' + tutar(f.n, f), tutar(top, f)]);
      if (k.c) {
        cf = YARIM ? f.n / 2 : f.n;
        top += k.c * cf;
        satir.push([cok(R.oz_c1, R.oz_c, k.c) + ' × ' + tutar(cf, f) + (YARIM ? ' (' + R.d_yarim + ')' : ''), tutar(k.c * cf, f)]);
      }
      if (k.b) satir.push([cok(R.oz_b1, R.oz_b, k.b), R.d_ucretsiz]);
    }
    var topYazi = f.den && TB.den ? TB.den.replace('{f}', tutar(top, f)) : tutar(top, f);
    dokuK.textContent = '';
    satir.forEach(function (s) { dokuK.appendChild(satirP(s[0], s[1])); });
    dokuK.appendChild(satirP(R.d_toplam, topYazi, 'top'));
    if (not) { var s = document.createElement('small'); s.textContent = not; dokuK.appendChild(s); }
    if (BALON) balonNot();
    dokuK.hidden = false;
    sonFiyat = { tutar: Math.round(top * 100) / 100, para: f.para, den: f.den ? 1 : 0, yazi: topYazi };
  }
  document.addEventListener('vista-fiyat', doku);
  doku();

  /* ---- saat (10 Ara 2026): gün içi tur 10:00'dan gün batımından 1,5 saat öncesine kadar saat başı (bugünse geçmiş saatler yok);
     gün batımı turunda alış gün batımından 2 saat 15 dk önce. ATV / atta gün batımı ayrı seçenek; jeep, deve, klasik arabada listede. */
  function saatKur() {
    if (!SAATLI || !alan.saat) return;
    var sel = alan.saat, t = alan.tarih.value, eski = sel.value, gb, son, ilk, h, o, an = istanbulAn();
    if (/^(atvgb|atgb)$/.test(secKod())) {
      saatAlan.hidden = true;
      gbNot.hidden = !t;
      if (t) gbNot.textContent = String(R.gb_not || '').replace('{s}', gbAlis(t)).replace('{g}', ss(gunBatimi(t)));
      return;
    }
    saatAlan.hidden = false; gbNot.hidden = true;
    sel.textContent = '';
    o = document.createElement('option'); o.value = ''; o.textContent = t ? R.saat_sec : R.saat_once; sel.appendChild(o);
    sel.disabled = !t;
    if (!t) return;
    gb = gunBatimi(t); son = Math.floor((gb - 90 - (SAATLI - 1) * 60) / 60); ilk = 10;
    if (t === an.gun) ilk = Math.max(ilk, Math.floor(an.dk / 60) + 2);
    for (h = ilk; h <= son; h++) { o = document.createElement('option'); o.value = iki(h) + ':00'; o.textContent = o.value; sel.appendChild(o); }
    if (!secler.length && !saatGecti(t, gbAlis(t), an)) {          // tek seçenekli saatli tur: yalnız geçmemiş gün batımı
      o = document.createElement('option'); o.value = 'sunset'; o.textContent = String(R.saat_gb || '').replace('{s}', gbAlis(t)); sel.appendChild(o);
    }
    sel.value = eski;
    if (sel.value !== eski) sel.value = '';
  }
  function ustFiyat() {                    // seçili seçeneğin büyük fiyatı görünür, ötekiler gizli
    hepsi('#rez [data-sec], #rzCubuk [data-sec]').forEach(function (x) { x.classList.toggle('sec-gizli', x.getAttribute('data-sec') !== secKod()); });
  }
  secler.forEach(function (s) { s.addEventListener('change', function () {
    secler.forEach(function (x) { x.parentNode.classList.toggle('sec', x.checked); });
    ustFiyat();
    doku(); saatKur();
    dataLayer.push({ event: 'rez_secenek', dil: DIL, tur: secKod() });
  }); });
  secler.forEach(function (x) { x.parentNode.classList.toggle('sec', x.checked); });
  ustFiyat();
  if (alan.saat) alan.saat.addEventListener('change', function () { alan.saat.removeAttribute('aria-invalid'); });
  saatKur();

  /* ---- büyük takvim (8 Ara 2026 gece, Hüseyin Bey: GetYourGuide gibi iki ay yan yana; telefonda alttan açılır, iki ay alt alta).
     "Müsaitliği kontrol et" adımı yok: gün seçilir, kutu kapanır. */
  var tk = null, gorAy = null;
  var GUNLER = [0, 1, 2, 3, 4, 5, 6].map(function (i) {                 // 1 Ocak 2024 Pazartesi: hafta pazartesi başlar
    try { return new Date(2024, 0, 1 + i).toLocaleDateString(DIL, { weekday: 'short' }); } catch (e) { return ''; } });
  function isoAy(d) { return d.getFullYear() + '-' + iki(d.getMonth() + 1); }
  function takvimKur() {
    tk = document.createElement('div');
    tk.className = 'tkv'; tk.hidden = true;
    tk.setAttribute('role', 'dialog'); tk.setAttribute('aria-modal', 'true'); tk.setAttribute('aria-label', R.takvim_h || '');
    tk.innerHTML = '<div class="tkv-ic"><div class="tkv-ust"><b></b><div><button type="button" data-ay="-1">&lsaquo;</button>'
      + '<button type="button" data-ay="1">&rsaquo;</button><button type="button" data-kapat>&times;</button></div></div><div class="tkv-aylar"></div></div>';
    tk.querySelector('.tkv-ust b').textContent = R.takvim_h || '';
    tk.querySelector('[data-ay="-1"]').setAttribute('aria-label', R.ay_once || '');
    tk.querySelector('[data-ay="1"]').setAttribute('aria-label', R.ay_sonra || '');
    tk.querySelector('[data-kapat]').setAttribute('aria-label', R.kapat || '');
    tk.addEventListener('click', function (o) {
      if (o.target === tk) return kapat();
      var d = o.target.closest ? o.target.closest('button') : null;
      if (!d || d.disabled) return;
      if (d.hasAttribute('data-kapat')) return kapat();
      if (d.hasAttribute('data-ay')) { gorAy = new Date(gorAy.getFullYear(), gorAy.getMonth() + (+d.getAttribute('data-ay')), 1); return ciz(); }
      if (d.getAttribute('data-g')) sec(d.getAttribute('data-g'));
    });
    tk.addEventListener('keydown', function (o) {
      if (o.key === 'Escape') { o.preventDefault(); kapat(); return; }
      if (o.key !== 'Tab') return;
      var b = hepsi('button:not(:disabled)', tk), ilk = b[0], son = b[b.length - 1];   // odak takvimin içinde kalır
      if (o.shiftKey && document.activeElement === ilk) { o.preventDefault(); son.focus(); }
      else if (!o.shiftKey && document.activeElement === son) { o.preventDefault(); ilk.focus(); }
    });
    document.body.appendChild(tk);
  }
  function ayKur(m) {
    var k = document.createElement('div'), h = document.createElement('h3'), g = document.createElement('div'), iz = document.createElement('div');
    var bos = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), bg = istanbulAn().gun, secili = alan.tarih.value, j, d, t, fy;
    // 10 Ara 2026, Hüseyin Bey: "tarihin altlarında da fiyatlar": seçili seçeneğin (indirimli) fiyatı her günün altında
    var f = ((window.vistaFiyat || {}).deger || {})[secKod()], fyazi = f && f.n > 0 && !BALON ? tutar(f.n, f) : '';   // balonda fiyat güne göre değişir
    k.className = 'tkv-ay'; g.className = 'tkv-gun'; iz.className = 'tkv-izgara';
    try { h.textContent = m.toLocaleDateString(DIL, { month: 'long', year: 'numeric' }); } catch (e) { h.textContent = isoAy(m); }
    GUNLER.forEach(function (x) { var s = document.createElement('span'); s.textContent = x; g.appendChild(s); });
    for (j = 0; j < bos; j++) iz.appendChild(document.createElement('span'));
    for (j = 1; j <= n; j++) {
      t = isoAy(m) + '-' + iki(j);
      d = document.createElement('button');
      d.type = 'button'; d.textContent = j; d.setAttribute('data-g', t); d.setAttribute('aria-label', tarihYaz(t) + (fyazi ? ' · ' + fyazi : ''));
      if (fyazi) { fy = document.createElement('small'); fy.textContent = fyazi; d.appendChild(fy); }
      if (t < ILK || t > SON) d.disabled = true;
      if (t === bg) d.className = 'bugun';
      if (t === secili) { d.className += ' sec'; d.setAttribute('aria-pressed', 'true'); }
      iz.appendChild(d);
    }
    k.appendChild(h); k.appendChild(g); k.appendChild(iz);
    return k;
  }
  function ciz() {
    var aylar = tk.querySelector('.tkv-aylar'), f = ((window.vistaFiyat || {}).deger || {})[secKod()];
    tk.classList.toggle('fiyatli', !!(f && f.n > 0) && !BALON);
    aylar.textContent = '';
    aylar.appendChild(ayKur(gorAy));
    aylar.appendChild(ayKur(new Date(gorAy.getFullYear(), gorAy.getMonth() + 1, 1)));
    tk.querySelector('[data-ay="-1"]').disabled = isoAy(gorAy) <= ILK.slice(0, 7);
    tk.querySelector('[data-ay="1"]').disabled = isoAy(new Date(gorAy.getFullYear(), gorAy.getMonth() + 1, 1)) >= SON.slice(0, 7);
  }
  function ac() {
    tarihSinirlari(istanbulAn());
    if (!tk) takvimKur();
    var t = alan.tarih.value || ILK, f;
    gorAy = new Date(+t.slice(0, 4), +t.slice(5, 7) - 1, 1);
    ciz();
    tk.hidden = false;
    document.body.style.overflow = 'hidden';
    f = tk.querySelector('.tkv-izgara .sec') || tk.querySelector('.tkv-izgara button:not(:disabled)') || tk.querySelector('[data-kapat]');
    try { f.focus(); } catch (e) {}
    dataLayer.push({ event: 'takvim_ac', dil: DIL, tur: kod });
  }
  function kapat() {
    if (!tk || tk.hidden) return;
    tk.hidden = true;
    document.body.style.overflow = '';
    try { tarihD.focus({ preventScroll: true }); } catch (e) {}
  }
  function sec(t) {
    alan.tarih.value = t;
    tarihY.textContent = tarihYaz(t);
    tarihD.classList.add('dolu');
    tarihD.removeAttribute('aria-invalid');
    if (!hata.hidden && !gidiyor) uyar('');
    saatKur();
    kapat();
  }
  tarihD.addEventListener('click', ac);

  function uyar(metin, girdi, yedekTalep) {
    hata.textContent = metin || '';
    hata.hidden = !metin;
    if (metin && yedekTalep) {                                  // VISTA'ya ulaşılamadı: aynı bilgilerle hazır WhatsApp mesajı
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'dugme wa genis'; b.textContent = R.yedek;
      b.addEventListener('click', function () {
        dataLayer.push({ event: 'whatsapp_tik', dil: DIL, yer: 'rez-yedek-' + kod });
        var url = 'https://wa.me/' + V.wa_no + '?text=' + encodeURIComponent(yedekMesaj(yedekTalep)), pencere;
        pencere = window.open(url, '_blank');
        if (pencere) { try { pencere.opener = null; } catch (e) {} } else location.href = url;
      });
      hata.appendChild(b);
    }
    if (girdi) { girdi.setAttribute('aria-invalid', 'true'); try { girdi.focus(); } catch (e) {} }
  }
  function yedekMesaj(t) {
    var s = [koy(R.wa_ilk, turAd + (t.secAd ? ' · ' + t.secAd : '')), koy(V.m_tarih, gunAyYil(t.tarih))];
    if (t.saatYazi) s.push(koy(R.wa_saat, t.saatYazi));
    s.push(koy(V.m_kisi, kisiYazi({ y: t.yetiskin, c: t.cocuk, b: t.bebek })), koy(R.wa_ad, t.ad), koy(R.wa_tel, t.tel),
           t.otel ? koy(R.wa_otel, t.otel) : R.wa_kendi);
    if (t.ucus) s.push(koy(R.wa_ucus, t.ucus));
    // Pasaport bilgisi yalnızca VISTA paneline gönderilir; WhatsApp bağlantısına eklenmez.
    if (t.eposta) s.push(t.eposta);
    if (t.not) s.push(t.not);
    s.push(V.etiket);
    return s.join('\n');
  }
  form.addEventListener('input', function (o) {
    if (o.target && o.target.removeAttribute) o.target.removeAttribute('aria-invalid');
    if (o.target && /^(yetiskin|cocuk|bebek)$/.test(o.target.name)) doku();
    if (!hata.hidden && !gidiyor) uyar('');
  });
  function ozetYaz() {
    form.querySelector('[data-ozet]').textContent = [secAd(), tarihYaz(alan.tarih.value), saatYazi(), kisiYazi(kisiler()), sonFiyat ? sonFiyat.yazi : '']
      .filter(function (x) { return x; }).join(' · ');
    gorulenFiyat = fiyatImzasi();
  }
  function ileri() {
    var sorun = tarihSaatKontrol();
    if (sorun) { saatKur(); return uyar(sorun.metin, sorun.alan); }
    uyar('');
    doku();
    ozetYaz();
    adim1.hidden = true; adim2.hidden = false;
    kutuBasa();
    dataLayer.push({ event: 'rez_basla', dil: DIL, tur: kod });
    try { alan.ad.focus({ preventScroll: true }); } catch (e) {}
  }
  form.querySelector('[data-ileri]').addEventListener('click', ileri);
  function kutuBasa() { var k = el('rez'); if (k) k.scrollTop = 0; }     // yapışık kutu kendi içinde kaydırılmış olabilir: adım değişince başa
  form.querySelector('[data-geri]').addEventListener('click', function () { adim2.hidden = true; adim1.hidden = false; kutuBasa(); uyar(''); });
  hepsi('[data-rez-git]').forEach(function (a) { a.addEventListener('click', function (o) {   // "Tur hakkında"nın altındaki düğme
    o.preventDefault();
    var k = el('rez');
    if (k) k.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: 'start' });
    try { (adim2.hidden ? tarihD : alan.ad).focus({ preventScroll: true }); } catch (e) {}
  }); });
  hepsi('a[data-olay="rez-sor"]').forEach(function (a) { a.addEventListener('click', function () {
    dataLayer.push({ event: 'whatsapp_tik', dil: DIL, yer: 'rez-sor-' + kod }); }); });
  function bitti(no, t) {
    form.hidden = true;
    document.body.classList.add('rez-bitti');                      // alttaki "Rezervasyon yap" çubuğu artık çıkmaz
    tamam.querySelector('[data-tamam]').textContent = String((BALON && R.tamam_balon) || R.tamam_p || '').replace('{no}', no).replace('{tel}', t.telYazi || t.tel);
    tamam.hidden = false;
    try { tamam.focus({ preventScroll: true }); } catch (e) {}
    tamam.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: 'nearest' });
    dataLayer.push({ event: 'rez_gonder', dil: DIL, tur: kod, kisi: t.yetiskin + t.cocuk + t.bebek });   // kişisel bilgi gitmez
  }
  function birak() { gidiyor = false; dugme.disabled = false; dugme.textContent = (BALON && R.gonder_balon) || R.gonder; }
  var GIRDI = { tarih: 'tarih', kisi: 'yetiskin', ad: 'ad', tel: 'tel', otel: 'otel', eposta: 'eposta', saat: 'saat',
                pasaport: 'pasaport', ucus: 'ucus' };
  form.addEventListener('submit', function (o) {
    o.preventDefault();
    if (gidiyor) return;
    if (adim2.hidden) return ileri();                           // 1. adımda Enter
    var sorun = tarihSaatKontrol();
    if (sorun) {
      adim2.hidden = true; adim1.hidden = false;
      saatKur(); kutuBasa();
      return uyar(sorun.metin, sorun.alan);
    }
    doku();
    if (gorulenFiyat !== fiyatImzasi()) {
      ozetYaz(); kutuBasa();
      return uyar(ekUyari.fiyat);                               // onaylanmış tutar değişti: bu tıklama hiçbir şey göndermez
    }
    var k = kisiler();
    var t = { tur: kod, tarih: alan.tarih.value, yetiskin: k.y, cocuk: k.c, bebek: k.b,
              ad: sade(alan.ad.value), tel: telDuzelt(alan.tel.value), otel: sade(alan.otel.value), eposta: alan.eposta.value.replace(/\s/g, ''),
              not: sade(alan.not.value).slice(0, 400), dil: DIL, h: alan.h.value, z: window.vista ? window.vista.id : '',
              secenek: secKod(), saat: SAATLI ? (gbMu() ? 'sunset' : (alan.saat ? alan.saat.value : '')) : '', secAd: secAd(), saatYazi: saatYazi() };
    if (sonFiyat) { t.tutar = sonFiyat.tutar; t.para = sonFiyat.para; t.den = sonFiyat.den; }   // misafirin sitede gördüğü toplam
    // havalimanı transferi (10 Ara 2026 gece, Hüseyin Bey): "ek olarak pasaport bilgisi bir de uçuş numarası istemesi gerekiyor".
    // Alanlar yalnız o sayfada vardır; öbür turlarda sunucuya hiç gitmez.
    if (alan.ucus && alan.pasaport) {
      t.ucus = sade(alan.ucus.value).replace(/\s+/g, '').toUpperCase().slice(0, 12);
      t.pasaport = sade(alan.pasaport.value).slice(0, 200);
    }
    if (t.ad.length < 2) return uyar(R.h_ad, alan.ad);
    if (!t.tel) return uyar(R.h_tel, alan.tel);                 // otel isteğe bağlı (10 Ara 2026, Hüseyin Bey): yoksa misafir kendisi gelir
    if (alan.ucus && alan.pasaport) {
      if (!/^(?=.*\d)[A-Z0-9-]{3,10}$/.test(t.ucus)) return uyar(R.h_ucus, alan.ucus);
      if (t.pasaport.length < 5) return uyar(R.h_pasaport, alan.pasaport);
    }
    if (t.eposta && !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(t.eposta)) return uyar(R.h_eposta, alan.eposta);
    t.telYazi = /^\+/.test(sade(alan.tel.value)) ? sade(alan.tel.value) : '+' + t.tel;   // onayda misafirin kendi yazışı
    t.tel = '+' + t.tel;
    uyar('');
    var uc = (window.vista && window.vista.uc) ? window.vista.uc + '/api/vista/rez' : '';
    if (!uc || !window.fetch) return uyar(R.h_genel, null, t);
    gidiyor = true; dugme.disabled = true; dugme.textContent = R.gidiyor;
    // başlık eklenmez: tarayıcı ön sorgu yapmadan doğrudan gönderir (talep ile aynı yol)
    var giden = {}, a;
    for (a in t) if (t.hasOwnProperty(a) && a !== 'secAd' && a !== 'saatYazi' && a !== 'telYazi') giden[a] = t[a];   // yalnız sunucunun alanları
    fetch(uc, { method: 'POST', credentials: 'omit', body: JSON.stringify(giden) }).then(function (r) {
      return r.json().then(function (j) { return j || {}; }, function () { return {}; });
    }).then(function (j) {
      if (j.tamam) return bitti(j.no, t);
      birak();
      var g = j.hata === 'tarih' ? tarihD : (GIRDI[j.hata] && alan[GIRDI[j.hata]]);
      if (g && adim1.contains(g)) { adim2.hidden = true; adim1.hidden = false; }      // tarih / kişi hatası: 1. adıma dön
      uyar(R['h_' + j.hata] || R.h_genel, g || null, (R['h_' + j.hata] && j.hata !== 'sinir' && j.hata !== 'tur') ? null : t);
    }, function () { birak(); uyar(R.h_genel, null, t); });
  });
});

})();
