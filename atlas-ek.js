/* Atlas Standart Katmanı (2026-a1): 3 Tema, Yazı Boyutu, Ctrl+K Arama, Okuma Çubuğu ve Yukarı Çık */
(function () {
  'use strict';
  var kok = document.documentElement;
  var SLUG = (location.pathname.split('/').filter(Boolean).pop() || 'rehber').replace(/[^a-z0-9_-]/gi, '');
  var T_KEY = 'atlas-tema-' + SLUG;
  var F_KEY = 'atlas-fs-' + SLUG;

  var TEMALAR = [
    { id: 'acik',  ico: '☀', ad: 'Açık',     renk: '#f7f6f1' },
    { id: 'sepya', ico: '◐', ad: 'Sepya',    renk: '#f3ecdd' },
    { id: 'koyu',  ico: '☾', ad: 'Karanlık', renk: '#11161d' }
  ];
  var FS_ADIM = [0.92, 1, 1.1, 1.2];

  function temaBul() {
    try {
      var k = localStorage.getItem(T_KEY);
      if (k === 'acik' || k === 'sepya' || k === 'koyu') return k;
    } catch (e) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik';
  }
  function temaUygula(id) {
    kok.setAttribute('data-atlas-tema', id);
    if (kok.hasAttribute('data-tema') || document.getElementById('ayar-panel')) {
      kok.setAttribute('data-tema', id === 'sepya' ? 'acik' : id);
    }
    try { localStorage.setItem(T_KEY, id); } catch (e) {}
    var info = TEMALAR.filter(function (x) { return x.id === id; })[0] || TEMALAR[0];
    var btn = document.getElementById('atlasTemaBtn');
    if (btn) {
      btn.innerHTML = '<span class="at-ico" aria-hidden="true">' + info.ico + '</span><span class="at-lbl">' + info.ad + '</span>';
      btn.title = 'Okuma teması: ' + info.ad + ' (Açık → Sepya → Karanlık)';
      btn.setAttribute('aria-label', 'Okuma teması ' + info.ad + ', değiştir');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', info.renk);
    Array.prototype.forEach.call(document.querySelectorAll('[data-atlas-sec-tema]'), function (b) {
      b.setAttribute('aria-pressed', b.dataset.atlasSecTema === id ? 'true' : 'false');
    });
  }

  function fsUygula(idx) {
    idx = Math.max(0, Math.min(FS_ADIM.length - 1, idx));
    kok.style.setProperty('--atlas-fs', String(FS_ADIM[idx]));
    try { localStorage.setItem(F_KEY, String(idx)); } catch (e) {}
    return idx;
  }

  // Ön boyama
  var aktifT = temaBul();
  temaUygula(aktifT);
  var aktifFs = 1;
  try {
    var sf = parseInt(localStorage.getItem(F_KEY), 10);
    if (!isNaN(sf) && sf >= 0 && sf < FS_ADIM.length) aktifFs = fsUygula(sf);
  } catch (e) {}

  function kur() {
    var ust = document.querySelector('header.ust');
    if (!ust) return;

    // 1. Üst çubuğa 3 tema (+ yazı boyutu, yoksa) düğmesi ekle
    var menuBtn = ust.querySelector('.menu-dugme');
    var ayarVar = !!ust.querySelector('.ayar');
    if (!document.getElementById('atlasTemaBtn')) {
      var wrap = document.createElement('div');
      wrap.className = 'atlas-arac';

      var tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.id = 'atlasTemaBtn';
      tBtn.className = 'atlas-btn';
      tBtn.onclick = function () {
        var cur = kok.getAttribute('data-atlas-tema') || temaBul();
        var sira = ['acik', 'sepya', 'koyu'];
        temaUygula(sira[(sira.indexOf(cur) + 1) % sira.length]);
      };
      wrap.appendChild(tBtn);

      if (!ayarVar) {
        var fBtn = document.createElement('button');
        fBtn.type = 'button';
        fBtn.id = 'atlasFsBtn';
        fBtn.className = 'atlas-btn';
        fBtn.innerHTML = 'Aa';
        fBtn.title = 'Yazı boyutunu değiştir';
        fBtn.setAttribute('aria-label', 'Yazı boyutunu değiştir');
        fBtn.onclick = function () {
          aktifFs = fsUygula((aktifFs + 1) % FS_ADIM.length);
        };
        wrap.appendChild(fBtn);
      } else {
        // davranisin-biyolojisi ayar paneline Sepya seçeneği ekle
        var temaGrup = document.querySelector('[aria-labelledby="ayar-tema-b"]');
        if (temaGrup && !temaGrup.querySelector('[data-atlas-sec-tema="sepya"]')) {
          var sBtn = document.createElement('button');
          sBtn.type = 'button';
          sBtn.dataset.atlasSecTema = 'sepya';
          sBtn.textContent = 'Sepya';
          sBtn.setAttribute('aria-pressed', aktifT === 'sepya' ? 'true' : 'false');
          sBtn.onclick = function () { temaUygula('sepya'); };
          temaGrup.appendChild(sBtn);
          Array.prototype.forEach.call(temaGrup.querySelectorAll('[data-tema]'), function (b) {
            b.addEventListener('click', function () {
              var v = b.dataset.tema;
              if (v === 'acik') temaUygula('acik');
              else if (v === 'koyu') temaUygula('koyu');
              else temaUygula(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik');
            });
          });
        }
      }
      if (menuBtn) ust.insertBefore(wrap, menuBtn);
      else ust.appendChild(wrap);
      temaUygula(kok.getAttribute('data-atlas-tema') || aktifT);
    }

    // 2. Okuma ilerleme çubuğu (yoksa)
    if (!ust.querySelector('.okuma-cizgi') && !ust.querySelector('.atlas-prog')) {
      var prog = document.createElement('div');
      prog.className = 'atlas-prog';
      prog.setAttribute('aria-hidden', 'true');
      var bar = document.createElement('i');
      prog.appendChild(bar);
      ust.appendChild(prog);
      var guncelleProg = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (h > 40 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0) + '%';
      };
      window.addEventListener('scroll', guncelleProg, { passive: true });
      window.addEventListener('hashchange', function () { setTimeout(guncelleProg, 60); });
    }

    // 3. Yukarı çık düğmesi
    if (!document.getElementById('atlasYukari')) {
      var yk = document.createElement('button');
      yk.type = 'button';
      yk.id = 'atlasYukari';
      yk.className = 'atlas-yukari';
      yk.hidden = true;
      yk.textContent = '↑';
      yk.title = 'Sayfa başına dön';
      yk.setAttribute('aria-label', 'Sayfa başına dön');
      yk.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
      document.body.appendChild(yk);
      window.addEventListener('scroll', function () { yk.hidden = window.scrollY < 420; }, { passive: true });
    }

    // 4. Ctrl+K / / arama kısayolu
    var ara = document.getElementById('ara');
    if (ara) {
      document.addEventListener('keydown', function (e) {
        var t = e.target;
        var yaziyor = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault(); ara.focus(); ara.select();
        } else if (e.key === '/' && !yaziyor) {
          e.preventDefault(); ara.focus();
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
  else kur();
})();
