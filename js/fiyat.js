/* Fiyatlar · Cappadocia Vista Tours (27 Kas 2026)
   Sayfaya fiyat GÖMÜLMEZ; fiyat yerleri ([data-fiyat="hizmet"]) boş ve gizli gelir, bu betik doldurur. Böylece eski bir
   rakam hiçbir zaman görünmez: rakam o an okunamıyorsa fiyat yeri gizli kalır (yanlış fiyat göstermektense hiç göstermeyiz).
   Üç şey okur:
     0) VISTA paneli (28 Kas 2026): sayfadaki VISTA kodunun bağlandığı sunucudan /api/vista/fiyat/site. Fiyat ayarının EN GÜNCEL
        hali oradadır (Hüseyin Bey panelden ya da VISTA'ya söyleyerek değiştirir). Panel 2,5 saniyede cevap vermezse (uyuyor
        ya da kapalı) aşağıdaki dosya kullanılır; panel sonra cevap verirse fiyatlar düzeltilir.
     1) sitenin kökündeki fiyat.json: son yayındaki kopya; hangi hizmetin fiyatı nereden gelir (panel yazar: ../vista_fiyat.py → site_verisi)
          {"k": "t26"}  → kardeş sitedeki (travel-cappadocia.com) o ürünün fiyatı, o an oradan okunur
          {"f": 60}     → Hüseyin Bey'in panelden yazdığı rakam
          listede yoksa → o hizmette fiyat görünmez
     2) kardeş sitenin herkese açık ürün listesi (fiyat.json içindeki "kaynak" adresi). 10 dakikada bir yeniden okunur;
        arada yalnız bu sekmenin oturum belleğinde durur (kişisel bilgi değil, herkese açık fiyat listesi).
   Yazılış o dilin sözleriyle (sayfadaki "veri" → tb): "49 €'dan başlayan" / "from €49" / "desde 49 €" / "€49起".
   DİKKAT: cozumle() sunucudaki vista_fiyat.py → cozumle() ile AYNI kuraldır: birini değiştiren diğerini de değiştirir.
   Hata verirse site etkilenmez. */
(function () {
'use strict';
try {
  var etiket = document.currentScript;
  var SIMGE = { EUR: '€', USD: '$', TRY: '₺' };
  var OMUR = 10 * 60 * 1000, EN_AZ_URUN = 10, BELLEK = 'vista-fiyat-2';

  // Kardeş sitenin ürün listesi → { t26: 49, t27: 75, t60: null, ... }. Fiyat yalnız "49 €" ya da "12.5 €" biçimindeyse alınır.
  function cozumle(metin) {
    var urun = {}, blok = String(metin || '').replace(/\r\n/g, '\n').split('\n### '), k, u, f, n;
    for (k = 1; k < blok.length; k++) {
      u = /^- URL: \[\S*?-(t[0-9]{1,9})\]/m.exec(blok[k]);
      if (!u) continue;
      f = /^- Price:[ \t]*([0-9]{1,6}(?:\.[0-9]{1,2})?)[ \t]*€[ \t]*$/m.exec(blok[k]);
      n = f ? parseFloat(f[1]) : null;
      if (n !== null && !(n > 0 && n <= 100000)) n = null;
      urun[u[1]] = n;
    }
    return urun;
  }
  function fiyatli(urun) { var n = 0, k; for (k in urun) if (urun.hasOwnProperty(k) && urun[k]) n++; return n; }
  // denemeler iki tarafın aynı sonucu verdiğini buradan ölçer. deger: ekrana yazılan rakamlar (8 Ara 2026 gece: rezervasyon
  // kutusunun fiyat dökümü okur) {hizmet: {n, para, b, den}}; her yazışta 'vista-fiyat' olayı çıkar.
  window.vistaFiyat = { cozumle: cozumle, deger: {} };
  function haber() { try { document.dispatchEvent(new CustomEvent('vista-fiyat')); } catch (e) {} }

  var yerler = document.querySelectorAll('[data-fiyat]');
  if (!etiket || !yerler.length || !window.fetch || !window.JSON) return;
  var V = {};
  try { V = JSON.parse(document.getElementById('veri').textContent); } catch (e) {}
  var tb = V.tb;
  if (!tb || !tb.fiyat) return;
  var kok = etiket.src.replace(/js\/fiyat\.js.*$/, '');

  function rakam(n) { return n % 1 === 0 ? String(n) : n.toFixed(2).replace('.', tb.ond || '.'); }
  // indirim (8 Ara 2026 gece): h.i = yüzde. Normal fiyat çizili, yanında indirimli fiyat ve kırmızı yüzde. Hesap sunucudaki
  // vista_fiyat.indirimli() ile AYNI. Çizili rakam her zaman o anki normal fiyattır (uydurma "eski fiyat" yok).
  function indirimli(n, i) { return i > 0 && i <= 90 ? Math.round(n * (100 - i)) / 100 : n; }
  function yaz(el, n, para, h) {
    var i = h.i > 0 && h.i <= 90 ? h.i : 0, son = indirimli(n, i);
    window.vistaFiyat.deger[el.getAttribute('data-fiyat')] = { n: son, liste: n, i: i, para: para, simge: SIMGE[para] || para, b: h.b || '', den: !!h.den };
    var ana = document.createElement('span'), b = document.createElement('b'), s, e, y;
    var kalip = (h.den && tb.den ? tb.den : '{f}').split('{f}'), birim = tb['b_' + (h.b || '')];
    el.textContent = '';
    ana.className = 'f-ana';
    b.textContent = tb.fiyat.replace('{v}', rakam(son)).replace('{s}', SIMGE[para] || para);
    if (kalip[0]) ana.appendChild(document.createTextNode(kalip[0]));
    if (i) {
      e = document.createElement('s'); e.className = 'f-eski';
      e.textContent = tb.fiyat.replace('{v}', rakam(n)).replace('{s}', SIMGE[para] || para);
      ana.appendChild(e); ana.appendChild(document.createTextNode(' '));
    }
    ana.appendChild(b);
    if (kalip[1]) ana.appendChild(document.createTextNode(kalip[1]));
    el.appendChild(ana);
    if (i) { y = document.createElement('span'); y.className = 'f-ind'; y.textContent = (tb.ind || '-{v}%').replace('{v}', i); el.appendChild(y); }
    if (birim) { s = document.createElement('small'); s.textContent = birim; el.appendChild(s); }
    el.classList.toggle('indirimli', !!i);
    el.removeAttribute('hidden');
  }
  function gecerli(n) { return typeof n === 'number' && n > 0 && n <= 100000; }
  function uygula(A, urun) {      // urun yoksa yalnız Hüseyin Bey'in kendi rakamları yazılır
    var k, kod, h, n;
    for (k = 0; k < yerler.length; k++) {
      kod = yerler[k].getAttribute('data-fiyat'); h = A.h[kod];
      if (!h) continue;
      if (gecerli(h.f)) yaz(yerler[k], h.f, A.para, h);
      else if (urun && h.k) { n = urun[h.k]; if (gecerli(n)) yaz(yerler[k], n, A.kaynak_para, h); }
    }
    haber();
  }
  function bellekten(kaynak) {
    try {
      var d = JSON.parse(sessionStorage.getItem(BELLEK));
      if (d && d.k === kaynak && d.u && Date.now() - d.t >= 0 && Date.now() - d.t < OMUR) return d.u;
    } catch (e) {}
    return null;
  }
  var sonAyar = '';      // ekrana yazılan ayarın imzası: aynı ayar ikinci kez yazılmaz, eskiyen ayarın geç gelen listesi yazılmaz
  function liste(A, imza) {
    var kaynak = A.kaynak || '', u;
    if (!/^https:\/\//.test(kaynak)) return;
    u = bellekten(kaynak);
    if (u) return uygula(A, u);
    fetch(kaynak, { credentials: 'omit', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (metin) {
        if (imza !== sonAyar) return;
        var urun = cozumle(metin);
        if (fiyatli(urun) < EN_AZ_URUN) return;             // liste beklenen biçimde değil: fiyat gösterilmez
        try { sessionStorage.setItem(BELLEK, JSON.stringify({ k: kaynak, t: Date.now(), u: urun })); } catch (e) {}
        uygula(A, urun);
      }, function () {});
  }
  function sifirla() { for (var k = 0; k < yerler.length; k++) { yerler[k].textContent = ''; yerler[k].setAttribute('hidden', ''); } window.vistaFiyat.deger = {}; }
  function basla(A) {
    var kod, uzak = false, imza;
    if (!A || !A.h || typeof A.h !== 'object') return;
    try {
      imza = JSON.stringify([A.para, A.kaynak_para, A.kaynak, A.h]);
      if (imza === sonAyar) return;
      if (sonAyar) sifirla();                               // ayar değişti (panel sonradan cevap verdi): önce eski rakamlar silinir
      sonAyar = imza;
      uygula(A, null);
      for (kod in A.h) if (A.h.hasOwnProperty(kod) && A.h[kod] && A.h[kod].k && !gecerli(A.h[kod].f)) uzak = true;
      if (uzak) liste(A, imza);
    } catch (e) {}
  }
  function oku(adres, bellek) {
    return fetch(adres, { credentials: 'omit', cache: bellek })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d; }, function () { return null; });
  }
  // Panelin adresi: sayfadaki VISTA kodunun (js/vista.js) bağlandığı sunucu; bu bilgisayarda açılan sayfada yereldeki panel
  function panelAdres() {
    try {
      var v = document.querySelector('script[data-uc],script[data-yerel]'), yerelde = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
      var t = v ? ((yerelde && v.getAttribute('data-yerel')) || v.getAttribute('data-uc') || '') : '';
      return /^https?:\/\//.test(t) ? t.replace(/\/+$/, '') : '';
    } catch (e) { return ''; }
  }

  var dosya = oku(kok + 'fiyat.json', 'no-cache'), panel = panelAdres(), panelOnayli = false, yedekBasladi = false, sure;
  function yedekBaslat() {
    if (panelOnayli || yedekBasladi) return;
    yedekBasladi = true;
    dosya.then(function (A) { if (!panelOnayli) basla(A); });
  }
  if (!panel) { yedekBaslat(); return; }
  sure = setTimeout(yedekBaslat, 2500);
  oku(panel + '/api/vista/fiyat/site', 'no-store').then(function (A) {
    clearTimeout(sure);
    if (A && A.h && typeof A.h === 'object' && !Array.isArray(A.h)) { panelOnayli = true; basla(A); }
    else yedekBaslat();
  });
} catch (e) {}
})();
