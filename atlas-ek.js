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


  /* ── 5. v2026-a2 Rehbere Özgü Etkileşimli Klinik Atölyeler & İkinci Levha ── */
  function escH(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function panoKopyala(metin, elId) {
    var msg = function (t) { var e = document.getElementById(elId); if (e) { e.textContent = t; setTimeout(function () { e.textContent = ''; }, 2800); } };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(metin).then(function () { msg('✓ Panoya kopyalandı'); }).catch(function () { msg('Metni elle kopyalayın'); });
    } else {
      msg('Tarayıcı panoya erişemedi');
    }
  }

  function rehberTurBul() {
    var path = (location.pathname + ' ' + document.title).toLocaleLowerCase('tr');
    if (path.indexOf('cocuk-psikiyatrisi-sanati') >= 0 || path.indexOf('sanatı') >= 0) return 'sanat';
    if (path.indexOf('psikodinamik') >= 0 || path.indexOf('gabbard') >= 0) return 'psikodinamik';
    if (path.indexOf('davranisin-biyolojisi') >= 0 || path.indexOf('sapolsky') >= 0) return 'biyoloji';
    if (path.indexOf('brain-rot') >= 0 || path.indexOf('dijital') >= 0) return 'dijital';
    return '';
  }

  /* 5A. Çocuk Psikiyatrisi Sanatı — 4P Biyopsikososyal Formülasyon Atölyesi */
  function atolyeSanat(sec) {
    var VAKALAR = [
      {
        ad: '8 yaş · Okul Reddi',
        p1: 'Biyolojik: Ailede anksiyete öyküsü, yüksek davranışsal ketlenme mizacı.\nPsikolojik: Mükemmeliyetçi beklenti.\nSosyal: Aşırı koruyucu aile tutumu.',
        p2: 'Yeni sınıf öğretmeni değişikliği + 2 hafta önceki kısa süreli viral enfeksiyon sonrası devamsızlık.',
        p3: 'Evde kalınca kaygının anlık düşmesi (olumsuz pekiştirme), ebeveynin sabah saatlerinde yoğun güvence vermesi.',
        p4: 'Güçlü sözel zekâ, yakın bir arkadaş, işbirliğine açık ve sıcak ebeveynler, okul rehberlik desteği.'
      },
      {
        ad: '11 yaş · DEHB & Özsaygı',
        p1: 'Biyolojik: Baba öyküsünde çocukluk DEHB, yürütücü işlev ve çalışma belleği hassasiyeti.\nSosyal: Kalabalık sınıf ortamı.',
        p2: '5. sınıfta ders yükünün ve bağımsız ödev beklentisinin ani artışı.',
        p3: 'Ödev saatlerinde anne-çocuk çatışması, "tembel" etiketlenmesi ve akademik kaçınma döngüsü.',
        p4: 'Görsel-uzamsal yaratıcılık, takım sporlarında başarı, destekleyici dede ilişkisi, esprili mizaç.'
      },
      {
        ad: '15 yaş · Ergen Çökkünlüğü',
        p1: 'Biyolojik: Ergenlik dönemi sirkadiyen faz kayması, ailede duygudurum öyküsü.\nPsikolojik: Yoğun öz-eleştiri şeması.',
        p2: 'Yakın arkadaş grubundan dışlanma ve LGS/sınav baskısının eşzamanlı artışı.',
        p3: 'Gece 02:00\'ye uzayan ekran/sosyal medya karşılaştırması, uyku yoksunluğu ve sosyal geri çekilme.',
        p4: 'Müzik ve çizim ilgisi, yardım arayışına gönüllü gelmesi, güvenli bir abla ilişkisi.'
      }
    ];
    var st = { idx: 0, p1: VAKALAR[0].p1, p2: VAKALAR[0].p2, p3: VAKALAR[0].p3, p4: VAKALAR[0].p4 };

    function ciz() {
      var riskS = [st.p1, st.p2, st.p3].map(function (t) { return t.trim() ? t.trim().split(/[\n.,;]+/).filter(Boolean).length : 0; }).reduce(function (a, b) { return a + b; }, 0);
      var korS = st.p4.trim() ? st.p4.trim().split(/[\n.,;]+/).filter(Boolean).length : 0;
      var top = Math.max(1, riskS + korS);
      var korPct = Math.round((korS / top) * 100);
      var riskPct = 100 - korPct;

      sec.innerHTML =
        '<div class="atlas-at-ust">' +
          '<div><span class="atlas-at-etiket">Etkileşimli Klinik Atölye</span>' +
          '<h2>4P Biyopsikososyal Formülasyon Oluşturucu</h2>' +
          '<p class="atlas-at-acik">Williams &amp; Hill geleneğinde tanı etiketinin ötesine geçin: örnek bir vinyet seçin veya kendi anonim vaka formülasyonunuzu dört eksende yapılandırıp epikriz taslağı olarak kopyalayın.</p></div>' +
          '<figure class="atlas-at-levha"><img src="assets/img/formulasyon-levha.jpg" width="1200" height="675" alt="4P biyopsikososyal formülasyon metaforu: kökler, rüzgar, taşlar ve koruyucu ağaç tacı" loading="lazy" decoding="async">' +
          '<figcaption>Kökler (Yatkınlık) · Rüzgâr (Tetikleyici) · Taşlar (Sürdürücü) · Taç (Koruyucu)</figcaption></figure>' +
        '</div>' +
        '<div class="atlas-pill-bar">' + VAKALAR.map(function (v, i) {
          return '<button type="button" class="atlas-pill" data-vaka="' + i + '" aria-pressed="' + (st.idx === i) + '">' + escH(v.ad) + '</button>';
        }).join('') + '<button type="button" class="atlas-pill" data-vaka="-1" aria-pressed="' + (st.idx === -1) + '">Boş Taslak</button></div>' +
        '<div class="atlas-svg-kutu"><svg viewBox="0 0 460 44" role="img" aria-label="Risk ve koruyucu etmen dengesi">' +
          '<text x="0" y="13" font-size="11" font-weight="700" fill="var(--turuncu)">Yük / Sürdürücü Etmenler (' + riskS + ' unsur · %' + riskPct + ')</text>' +
          '<text x="460" y="13" text-anchor="end" font-size="11" font-weight="700" fill="var(--yesil)">Koruyucu Güçler (' + korS + ' unsur · %' + korPct + ')</text>' +
          '<rect x="0" y="21" width="460" height="14" rx="7" fill="var(--cizgi)"/>' +
          '<rect x="0" y="21" width="' + (4.6 * riskPct).toFixed(1) + '" height="14" rx="7" fill="var(--turuncu)" opacity="0.82"/>' +
          '<rect x="' + (4.6 * riskPct).toFixed(1) + '" y="21" width="' + (4.6 * korPct).toFixed(1) + '" height="14" rx="7" fill="var(--yesil)" opacity="0.88"/>' +
        '</svg></div>' +
        '<div class="atlas-grid-2">' +
          '<div class="atlas-kart-ic mor"><h3>1. Yatkınlaştırıcı (Predisposing) — Kökler</h3><textarea data-p="p1" aria-label="Yatkınlaştırıcı etmenler">' + escH(st.p1) + '</textarea></div>' +
          '<div class="atlas-kart-ic tur"><h3>2. Tetikleyici (Precipitating) — Rüzgâr</h3><textarea data-p="p2" aria-label="Tetikleyici etmenler">' + escH(st.p2) + '</textarea></div>' +
          '<div class="atlas-kart-ic teal"><h3>3. Sürdürücü (Perpetuating) — Döngü</h3><textarea data-p="p3" aria-label="Sürdürücü etmenler">' + escH(st.p3) + '</textarea></div>' +
          '<div class="atlas-kart-ic yes"><h3>4. Koruyucu (Protective) — Güçlü Yanlar</h3><textarea data-p="p4" aria-label="Koruyucu etmenler">' + escH(st.p4) + '</textarea></div>' +
        '</div>' +
        '<div class="atlas-at-eylem">' +
          '<button type="button" class="atlas-eylem-btn ana" id="atSanatKopya">📋 4P Formülasyonu Kopyala</button>' +
          '<a class="atlas-eylem-btn" href="#/oturum-1">Oturum 1\'e Başla →</a>' +
          '<span class="atlas-at-not" id="atSanatNot"></span>' +
        '</div>';

      sec.querySelectorAll('[data-vaka]').forEach(function (b) {
        b.onclick = function () {
          var i = +b.dataset.vaka;
          st.idx = i;
          if (i >= 0) { st.p1 = VAKALAR[i].p1; st.p2 = VAKALAR[i].p2; st.p3 = VAKALAR[i].p3; st.p4 = VAKALAR[i].p4; }
          else { st.p1 = ''; st.p2 = ''; st.p3 = ''; st.p4 = ''; }
          ciz();
        };
      });
      sec.querySelectorAll('textarea[data-p]').forEach(function (ta) {
        ta.oninput = function () { st[ta.dataset.p] = ta.value; };
      });
      document.getElementById('atSanatKopya').onclick = function () {
        var metin = '4P BİYOPSİKOSOSYAL FORMÜLASYON\n\n' +
          '1. Yatkınlaştırıcı:\n' + st.p1 + '\n\n' +
          '2. Tetikleyici:\n' + st.p2 + '\n\n' +
          '3. Sürdürücü:\n' + st.p3 + '\n\n' +
          '4. Koruyucu Güçler:\n' + st.p4;
        panoKopyala(metin, 'atSanatNot');
      };
    }
    ciz();
  }

  /* 5B. Psikodinamik Okuma Rehberi — Vaillant Savunma Düzenekleri Hiyerarşisi */
  function atolyePsikodinamik(sec) {
    var DUZEYLER = [
      {
        ad: 'Düzey I · Psikotik / İlkel',
        mimari: 'Taş Temel Kemerleri (Gerçekliği bükerek ağır tehditten korunma)',
        ornekler: 'Psikotik İnkâr · Sanrısal Yansıtma · Çarpıtma',
        klinik: 'Dış gerçeklik dayanılmaz bir acı veya dağılma tehdidi oluşturduğunda ego sınırları esner; içsel tehdit dış dünyaya ait kesin bir olgu gibi yaşanır.',
        crs: 'Çocuk/ergende ağır travma, akut psikoz veya şiddetli dissosiyatif krizlerde görülür; bu düzeyde yorumlama değil, güvenlik, gerçeklik sınaması ve kapsayıcı ilişki önceliklidir.',
        aktarim: 'Karşı-aktarım ipucu: Klinisyende çaresizlik, kafa karışıklığı veya acil kurtarma dürtüsü uyandırabilir — önce sakin kapsama.',
        renk: 'var(--kirmizi)'
      },
      {
        ad: 'Düzey II · İmmatür / Eylem Odaklı',
        mimari: 'Ahşap Revaklar (İç çatışmayı ilişkiler ve davranış üzerinden boşaltma)',
        ornekler: 'Bölme (Splitting) · Yansıtmalı Özdeşim · Eyleme Vurma (Acting-out) · Pasif-Agresif',
        klinik: 'Tahammül edilmesi zor duygular (öfke, terk edilme korkusu, utanç) zihinselleştirilmek yerine doğrudan eyleme dökülür veya ötekine yüklenir.',
        crs: 'Ergenlikte sınır kişilik örüntüleri, kendine zarar verme, aile içi kutuplaşma ("anne tamamen iyi, baba tamamen kötü") şeklinde sık karşılaşılır.',
        aktarim: 'Karşı-aktarım ipucu: Klinisyen kendini ya "mükemmel kurtarıcı" ya da "yetersiz/öfkeli" konumda hissediyorsa yansıtmalı özdeşimi fark edin.',
        renk: 'var(--turuncu)'
      },
      {
        ad: 'Düzey III · Nörotik / İçsel Çatışma',
        mimari: 'Vitray Kafes Pencereler (Gerçekliği koruyarak duyguyu düşünceden ayırma)',
        ornekler: 'Bastırma · Yer Değiştirme · Entelektüalizasyon · Karşıt Tepki Geliştirme · Yapma-Bozma',
        klinik: 'Dış gerçeklik ve nesne sürekliliği sağlamdır; ancak kaygı uyandıran dürtü veya duygu bilinçten uzaklaştırılır ya da soyut kavramlara dönüştürülür.',
        crs: 'OKB\'de yapma-bozma, fobilerde yer değiştirme, yüksek başarı odaklı ergenlerde duygudan kopuk entelektüalizasyon tipiktir.',
        aktarim: 'Karşı-aktarım ipucu: Görüşme fazla kuramsal veya soğuk akıyorsa, o an odada dokunulmayan duyguyu nazikçe merak edin.',
        renk: 'var(--mor)'
      },
      {
        ad: 'Düzey IV · Olgun & Zihinselleştirici',
        mimari: 'Güneşli Cam Gözlemevi (Gerçekliği, duyguyu ve ötekinin zihnini bütünleştirme)',
        ornekler: 'Mizah · Yüceltme (Sublimasyon) · Özgecilik · Öngörü (Antisipasyon) · Bilinçli Baskılama',
        klinik: 'Zorlayıcı duygu hem fark edilir hem de yapıcı, yaratıcı ve ilişkisel olarak olgun bir kanala dönüştürülür; esneklik yüksektir.',
        crs: 'Psikodinamik terapinin uzun erimli hedefi savunmaları "yok etmek" değil, ergenin repertuarını Düzey II–III\'ten esnek Düzey IV zihinselleştirmeye genişletmektir.',
        aktarim: 'Karşı-aktarım ipucu: Terapi odasında paylaşılan sıcak mizah ve merak, terapötik ittifakın olgunlaştığının güvenilir göstergesidir.',
        renk: 'var(--teal)'
      }
    ];
    var aktif = 3;

    function ciz() {
      var d = DUZEYLER[aktif];
      var katSvg = DUZEYLER.map(function (x, i) {
        var y = 112 - i * 32;
        var w = 380 - i * 44;
        var lx = (460 - w) / 2;
        var secili = i === aktif;
        return '<g style="cursor:pointer" data-dsvg="' + i + '">' +
          '<rect x="' + lx + '" y="' + y + '" width="' + w + '" height="26" rx="8" fill="' + x.renk + '" opacity="' + (secili ? '0.94' : '0.22') + '" stroke="' + x.renk + '" stroke-width="' + (secili ? '2' : '1') + '"/>' +
          '<text x="230" y="' + (y + 16.5) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (secili ? '#ffffff' : 'var(--murekkep)') + '">' + escH(x.ad) + '</text></g>';
      }).join('');

      sec.innerHTML =
        '<div class="atlas-at-ust">' +
          '<div><span class="atlas-at-etiket">Etkileşimli Psikodinamik Spektrum</span>' +
          '<h2>Vaillant Savunma Olgunluk Hiyerarşisi</h2>' +
          '<p class="atlas-at-acik">Gabbard\'ın klinik çerçevesinde 4 savunma düzeyini karşılaştırın: mimari katmanlara veya düğmelere tıklayarak klinik görünümü ve karşı-aktarım ipuçlarını inceleyin.</p></div>' +
          '<figure class="atlas-at-levha"><img src="assets/img/savunma-levha.jpg" width="1200" height="675" alt="Dört katmanlı mimari kesit: taş kemerlerden güneşli cam gözlemevine savunma olgunluğu" loading="lazy" decoding="async">' +
          '<figcaption>Taş Temel (İlkel) → Ahşap Revak (İmmatür) → Vitray (Nörotik) → Cam Gözlemevi (Olgun)</figcaption></figure>' +
        '</div>' +
        '<div class="atlas-pill-bar">' + DUZEYLER.map(function (x, i) {
          return '<button type="button" class="atlas-pill" data-sav="' + i + '" aria-pressed="' + (i === aktif) + '">' + escH(x.ad) + '</button>';
        }).join('') + '</div>' +
        '<div class="atlas-svg-kutu"><svg viewBox="0 0 460 146" role="img" aria-label="Dört düzeyli savunma olgunluk piramidi">' + katSvg + '</svg></div>' +
        '<div class="atlas-grid-2">' +
          '<div class="atlas-kart-ic teal"><h3>Başlıca Düzenekler &amp; İşlev</h3><p><b>' + escH(d.ornekler) + '</b><br>' + escH(d.klinik) + '</p></div>' +
          '<div class="atlas-kart-ic mor"><h3>ÇRS Poliklinik &amp; Karşı-Aktarım</h3><p>' + escH(d.crs) + '<br><br><i>' + escH(d.aktarim) + '</i></p></div>' +
        '</div>' +
        '<div class="atlas-at-eylem"><a class="atlas-eylem-btn ana" href="#/bolum-2">Bölüm 2: Kuramsal Temeller →</a><a class="atlas-eylem-btn" href="#/bolum-1">Bölüm 1\'e Başla</a></div>';

      sec.querySelectorAll('[data-sav],[data-dsvg]').forEach(function (el) {
        el.onclick = function () {
          aktif = +(el.dataset.sav !== undefined ? el.dataset.sav : el.dataset.dsvg);
          ciz();
        };
      });
    }
    ciz();
  }

  /* 5C. Davranışın Biyolojisi — Sapolsky 7 Zaman Ölçeği Yakınlaştırıcı */
  function atolyeBiyoloji(sec) {
    var OLCEKLER = [
      { kisa: '1 sn', ad: '1 Saniye Önce · Nöral Ateşleme', r: 22, renk: '#d96b43', mekanizma: 'Amigdala alarm verir, insula iğrenme/acı sinyali üretir; ventromedial ve dorsolateral prefrontal korteks dürtüyü frenlemeye çalışır. Dopamin beklenti ve ödül tahmin hatasını kodlar.', crs: 'DEHB\'de prefrontal-striatal fren devresi, panik/travmada amigdala aşırı reaktivitesi saniyeler içinde davranışı belirler.', oturum: '#/oturum-1' },
      { kisa: 'Saniyeler', ad: 'Saniyeler–Dakikalar Önce · Duyusal İpuçları', r: 34, renk: '#c5821c', mekanizma: 'Bilinçdışı görsel, işitsel ve iç-duyumsal (interoseptif) ipuçları — yüz ifadesi, ses tonu, açlık veya kalp hızı — korteks fark etmeden amigdala eşiklerini kaydırır.', crs: 'Otizmde duyusal aşırı yüklenme veya travmalı çocukta tetikleyici ses/bakışların ani öfke patlamasını başlatması.', oturum: '#/oturum-2' },
      { kisa: 'Saatler', ad: 'Saatler–Günler Önce · Hormonlar', r: 46, renk: '#1f6f68', mekanizma: 'Hormonlar yeni davranış "yaratmaz", mevcut eğilimlerin hacmini ayarlar: testosteron statü tehdidinde rekabeti, oksitosin iç-grup bağını, kortizol ise tehdit algısını keskinleştirir.', crs: 'Uyku yoksunluğu, akut stres ve ergenlik hormonal dalgalanmalarında duygusal tepkiselliğin aynı gün içinde değişmesi.', oturum: '#/oturum-3' },
      { kisa: 'Haftalar', ad: 'Haftalar–Aylar Önce · Nöroplastisite', r: 58, renk: '#2a7448', mekanizma: 'Kronik stres hipokampusta dendritik budanmaya ve amigdalada sinaptik büyümeye yol açarken, güvenli öğrenme ve terapi yeni prefrontal bağlantıları güçlendirir.', crs: 'SSRI + BDT birlikteliğinin haftalar içinde sinaptik yeniden şekillenme üzerinden etki göstermesi.', oturum: '#/oturum-4' },
      { kisa: 'Ergenlik', ad: 'Yıllar Önce · Ergen Beyni', r: 70, renk: '#3b4f8a', mekanizma: 'Limbik ödül ve sosyal duyarlılık sistemleri erken zirve yaparken, prefrontal korteks miyelinizasyonu 20\'li yaşların ortasına dek sürer; akran bakışı risk hesabını değiştirir.', crs: 'Ergenlerde akran önünde dürtüsel risk alma, kimlik arayışı ve yüksek duygusal öğrenme penceresi.', oturum: '#/oturum-5' },
      { kisa: 'Çocukluk', ad: 'Çocukluk & Fetal Dönem · Epigenetik', r: 82, renk: '#7b4b8a', mekanizma: 'Erken bağlanma, bakım veren duyarlılığı ve olumsuz çocukluk yaşantıları (ACE) stres ekseninin (HPA) epigenetik metilasyon ayarını uzun vadeli kalibre eder.', crs: 'Erken çocukluk travmasının yaşam boyu stres duyarlılığına etkisi — ve güvenli bakımın koruyucu tampon rolü.', oturum: '#/oturum-6' },
      { kisa: 'Evrim', ad: 'Yüzyıllar–Milyonlarca Yıl · Kültür & Evrim', r: 94, renk: '#1d5d57', mekanizma: 'Kültürel normlar (bireyci/toplulukçu), ekolojik geçmiş ve milyonlarca yıllık primat evrimi, "biz ve onlar" ayrımının temel biyolojik donanımını şekillendirir.', crs: 'Kültüre duyarlı psikiyatrik değerlendirme: hangi davranışın bağlam içinde uyumsal olduğunu ayırt etmek.', oturum: '#/oturum-7' }
    ];
    var idx = 0;

    function ciz() {
      var o = OLCEKLER[idx];
      var halkalar = OLCEKLER.slice().reverse().map(function (h, revI) {
        var realI = OLCEKLER.length - 1 - revI;
        var act = realI === idx;
        return '<circle cx="115" cy="108" r="' + h.r + '" fill="' + h.renk + '" fill-opacity="' + (act ? '0.28' : '0.07') + '" stroke="' + h.renk + '" stroke-width="' + (act ? '2.6' : '1.1') + '"/>';
      }).join('');
      var par = o.ad.split(' · ');
      var etiketler = '<text x="232" y="38" font-size="11" font-weight="800" fill="var(--teal)">AKTİF ZAMAN MERCEĞİ</text>' +
        '<text x="232" y="60" font-size="13.5" font-weight="700" fill="var(--murekkep)">' + escH(par[0] || o.ad) + '</text>' +
        (par[1] ? '<text x="232" y="79" font-size="12.5" font-weight="600" fill="var(--teal)">' + escH(par[1]) + '</text>' : '') +
        '<text x="232" y="102" font-size="11" fill="var(--soluk)">Kademe ' + (idx + 1) + ' / 7 · Biyolojik zaman katmanı</text>' +
        '<rect x="232" y="114" width="212" height="8" rx="4" fill="var(--cizgi)"/>' +
        '<rect x="232" y="114" width="' + ((idx + 1) / 7 * 212).toFixed(1) + '" height="8" rx="4" fill="' + o.renk + '"/>' +
        '<line x1="' + (115 + o.r) + '" y1="108" x2="224" y2="62" stroke="' + o.renk + '" stroke-width="1.6" stroke-dasharray="3,2"/>';

      sec.innerHTML =
        '<div class="atlas-at-ust">' +
          '<div><span class="atlas-at-etiket">Etkileşimli Zaman Merceği</span>' +
          '<h2>Sapolsky 7 Zaman Ölçeği Yakınlaştırıcısı</h2>' +
          '<p class="atlas-at-acik">Tek bir davranışı açıklamak için 1 saniye önceki sinaptik ateşlemeden milyonlarca yıl önceki evrime kaydırıcıyı hareket ettirin.</p></div>' +
          '<figure class="atlas-at-levha"><img src="assets/img/zaman-levha.jpg" width="1200" height="675" alt="Sinapstan endokrin dalgalara, gelişim halkalarına ve evrimsel ufka uzanan iç içe zaman halkaları" loading="lazy" decoding="async">' +
          '<figcaption>1 Saniye (Sinaps) → Saatler (Hormon) → Yıllar (Gelişim) → Milyonlarca Yıl (Evrim)</figcaption></figure>' +
        '</div>' +
        '<div class="atlas-pill-bar">' + OLCEKLER.map(function (x, i) {
          return '<button type="button" class="atlas-pill" data-zmn="' + i + '" aria-pressed="' + (i === idx) + '">' + escH(x.kisa) + '</button>';
        }).join('') + '</div>' +
        '<div class="atlas-slider-bar"><span style="font-size:12px;font-weight:700;color:var(--soluk)">1 sn</span>' +
          '<input type="range" min="0" max="6" step="1" value="' + idx + '" id="atZamanSlider" aria-label="Biyolojik zaman ölçeği seçici">' +
          '<span style="font-size:12px;font-weight:700;color:var(--soluk)">Milyon yıl</span></div>' +
        '<div class="atlas-svg-kutu"><svg viewBox="0 0 472 216" role="img" aria-label="İç içe 7 biyolojik zaman halkası">' + halkalar + etiketler + '</svg></div>' +
        '<div class="atlas-grid-2">' +
          '<div class="atlas-kart-ic teal"><h3>Biyolojik Mekanizma</h3><p>' + escH(o.mekanizma) + '</p></div>' +
          '<div class="atlas-kart-ic tur"><h3>Çocuk ve Ergen Psikiyatrisi Karşılığı</h3><p>' + escH(o.crs) + '</p></div>' +
        '</div>' +
        '<div class="atlas-at-eylem"><a class="atlas-eylem-btn ana" href="' + o.oturum + '">İlgili Oturuma Git →</a></div>';

      sec.querySelectorAll('[data-zmn]').forEach(function (b) {
        b.onclick = function () { idx = +b.dataset.zmn; ciz(); };
      });
      var sl = document.getElementById('atZamanSlider');
      if (sl) sl.oninput = function () { idx = +sl.value; ciz(); };
    }
    ciz();
  }

  /* 5D. Dijital Çağda Gençlik — Kanıt Etki Profili & Aile Medya Planı Oluşturucu */
  function atolyeDijital(sec) {
    var YASLAR = [
      {
        ad: '0–5 Yaş (Erken Çocukluk)',
        mevzuat: 'DSÖ & AAP: 0–18 ay (görüntülü görüşme hariç) ekransız; 2–5 yaş en fazla 1 saat yüksek nitelikli + ebeveyn eşliğinde ortak izleme.',
        barlar: [
          ['Dil & Ortak Dikkat Yer Değişimi', 86, 'Güçlü kanıt'],
          ['Uyku Süresi & Gece Uyanması', 78, 'Güçlü kanıt'],
          ['Duygu Düzenlemede Ekran Bağımlılığı', 74, 'Orta-Güçlü'],
          ['Arka Plan TV & Oyun Kesintisi', 68, 'Orta kanıt']
        ],
        plan: [
          'Yemek masası ve yatak odasını tamamen ekransız bölge yapın.',
          'Ağlama veya öfke nöbetini yatıştırmak için ekranı "duygusal emzik" olarak kullanmayın.',
          'İzlenen içeriği çocukla birlikte izleyip günlük yaşamla ilişkilendirerek konuşun.',
          'Uykudan en az 60 dakika önce tüm ekranları kapatıp kitap/masal rutinine geçin.',
          'Evde kimsenin izlemediği arka plan televizyonunu kapalı tutun.'
        ]
      },
      {
        ad: '6–12 Yaş (Okul Çağı)',
        mevzuat: '2026 yaş doğrulama düzenlemeleri: Sosyal medya hesapları için 13–16 yaş sınırları; güvenli oyun, ebeveyn denetimi ve uyku hijyeni esastır.',
        barlar: [
          ['Yatma Zamanı Ekranı → Uyku Kaybı', 84, 'Güçlü kanıt'],
          ['Kısa Video / Hızlı Ödül → Dikkat Yorgunluğu', 66, 'Orta kanıt'],
          ['Oyun İçi Mikro-Ödeme & Süre Çatışması', 62, 'Orta kanıt'],
          ['Fiziksel Hareket & Serbest Oyun Azalması', 70, 'Orta-Güçlü']
        ],
        plan: [
          'Cihazları gece çocuk odasının dışında ortak şarj istasyonunda bırakın.',
          'Önce okul ödevi, fiziksel hareket ve yüz yüze oyun; ardından net süreli ekran zamanı.',
          'Oyun ve video platformlarında yaş filtresi, sohbet kısıtlaması ve harcama kilidi tanımlayın.',
          'Kısa video akışlarında (autoplay) otomatik oynatmayı kapatıp zamanlayıcı kullanın.',
          'Haftalık aile ekran toplantısında kuralları ceza yerine işbirliğiyle gözden geçirin.'
        ]
      },
      {
        ad: '13–17 Yaş (Ergenlik)',
        mevzuat: 'Klinik odak: "Toplam ekran saati" yerine NE yaptığı (pasif kıyaslama vs. yaratıcı/sosyal bağlantı), NE ZAMAN yaptığı (gece uykusu) ve kırılganlık profili.',
        barlar: [
          ['Gece Sosyal Medya → Uyku & Depresif Belirti', 88, 'Güçlü kanıt'],
          ['Görünüm Kıyaslaması & Beden Algısı (Özellikle Kız)', 76, 'Güçlü kanıt'],
          ['Siber Zorbalık & Algoritmik Yankı Odası', 74, 'Güçlü kanıt'],
          ['Yapay Zekâ Sohbet Botlarına Duygusal Bağlanma', 64, 'Gelişen kanıt']
        ],
        plan: [
          'Telefonu gece yatak dışında şarj edip klasik çalar saat kullanın (uykuyu koruyan en güçlü adım).',
          'Sosyal medya bildirimlerini ve gece otomatik oynatmayı kapatın.',
          'Algoritmaların nasıl dikkat çektiğini ve filtrelenmiş beden görsellerini yargılamadan birlikte konuşun.',
          'Yapay zekâ sohbet botlarının gerçek terapist veya arkadaş yerine geçemeyeceğini netleştirin.',
          'Haftada en az iki ekransız yüz yüze akran/spor/sanat etkinliğini takvime sabitleyin.'
        ]
      }
    ];
    var yIdx = 2;
    var secili = {};

    function ciz() {
      var y = YASLAR[yIdx];
      var svgRows = y.barlar.map(function (b, i) {
        var yy = 10 + i * 28;
        var w = Math.round(b[1] * 1.9);
        return '<text x="206" y="' + (yy + 13) + '" text-anchor="end" font-size="11" font-weight="600" fill="var(--murekkep)">' + escH(b[0]) + '</text>' +
          '<rect x="214" y="' + (yy + 4) + '" width="190" height="12" rx="6" fill="var(--cizgi)"/>' +
          '<rect x="214" y="' + (yy + 4) + '" width="' + w + '" height="12" rx="6" fill="var(--teal)" opacity="0.88"/>' +
          '<text x="410" y="' + (yy + 13.5) + '" font-size="10.5" font-weight="700" fill="var(--soluk)">' + escH(b[2]) + '</text>';
      }).join('');

      sec.innerHTML =
        '<div class="atlas-at-ust">' +
          '<div><span class="atlas-at-etiket">Etkileşimli Poliklinik Aracı</span>' +
          '<h2>Yaş Grubuna Göre Kanıt Profili &amp; Aile Medya Planı</h2>' +
          '<p class="atlas-at-acik">Yaş grubunu seçerek kanıt ağırlıklarını inceleyin; aileyle birlikte uygulanabilir hedefleri işaretleyip tek tıkla yazılı öneri planı olarak kopyalayın.</p></div>' +
          '<figure class="atlas-at-levha"><img src="assets/img/uyku-ekran-levha.jpg" width="1200" height="675" alt="Gece ekran parıltısından sakin yıldızlı uykuya ve berrak sabah penceresine geçiş illüstrasyonu" loading="lazy" decoding="async">' +
          '<figcaption>Sirkadiyen Uyku Koruması · Dikkat Ekonomisi · Gerçek Dünya Dengesi</figcaption></figure>' +
        '</div>' +
        '<div class="atlas-pill-bar">' + YASLAR.map(function (x, i) {
          return '<button type="button" class="atlas-pill" data-yas="' + i + '" aria-pressed="' + (i === yIdx) + '">' + escH(x.ad) + '</button>';
        }).join('') + '</div>' +
        '<div class="atlas-svg-kutu"><svg viewBox="0 0 480 ' + (18 + y.barlar.length * 28) + '" role="img" aria-label="Yaş grubuna göre dijital risk kanıt gücü grafiği">' + svgRows + '</svg>' +
        '<p class="atlas-at-acik" style="margin-top:8px;font-size:13px"><b>Klinik / Mevzuat Çerçevesi:</b> ' + escH(y.mevzuat) + '</p></div>' +
        '<div class="atlas-checklist">' + y.plan.map(function (m, i) {
          var k = yIdx + ':' + i;
          var on = !!secili[k];
          return '<label class="atlas-chk ' + (on ? 'on' : '') + '"><input type="checkbox" data-pk="' + k + '" ' + (on ? 'checked' : '') + '><span>' + escH(m) + '</span></label>';
        }).join('') + '</div>' +
        '<div class="atlas-at-eylem">' +
          '<button type="button" class="atlas-eylem-btn ana" id="atDijKopya">📋 Aile Medya Planını Kopyala</button>' +
          '<a class="atlas-eylem-btn" href="#/oturum-1">Oturum 1\'e Başla →</a>' +
          '<span class="atlas-at-not" id="atDijNot"></span>' +
        '</div>';

      sec.querySelectorAll('[data-yas]').forEach(function (b) {
        b.onclick = function () { yIdx = +b.dataset.yas; ciz(); };
      });
      sec.querySelectorAll('[data-pk]').forEach(function (cb) {
        cb.onchange = function () { secili[cb.dataset.pk] = cb.checked; ciz(); };
      });
      document.getElementById('atDijKopya').onclick = function () {
        var secilenler = y.plan.filter(function (_, i) { return !!secili[yIdx + ':' + i]; });
        var liste = secilenler.length ? secilenler : y.plan;
        var metin = 'AİLE MEDYA VE DİJİTAL DENGE PLANI — ' + y.ad + '\n\n' +
          liste.map(function (m, i) { return (i + 1) + '. ' + m; }).join('\n') +
          '\n\nÇerçeve: ' + y.mevzuat;
        panoKopyala(metin, 'atDijNot');
      };
    }
    ciz();
  }

  function atolyeKur() {
    var giris = document.getElementById('v-giris');
    if (!giris || document.getElementById('atlasAtolye')) return;
    var tur = rehberTurBul();
    if (!tur) return;
    var sec = document.createElement('section');
    sec.id = 'atlasAtolye';
    sec.className = 'atlas-atolye';
    var iler = document.getElementById('ilerlemem');
    if (iler && iler.parentNode === giris) giris.insertBefore(sec, iler);
    else giris.appendChild(sec);
    if (tur === 'sanat') atolyeSanat(sec);
    else if (tur === 'psikodinamik') atolyePsikodinamik(sec);
    else if (tur === 'biyoloji') atolyeBiyoloji(sec);
    else if (tur === 'dijital') atolyeDijital(sec);
  }


  /* ── 6. v2026-a3 Kişisel Çalışma Notlarım Çekmecesi, Ekosistem Köprüleri & PWA ── */
  var NOT_KEY = 'atlas-not-' + SLUG;
  function notOku() {
    try { return localStorage.getItem(NOT_KEY) || ''; } catch (e) { return ''; }
  }
  function notKaydet(v) {
    try { localStorage.setItem(NOT_KEY, v); } catch (e) {}
    var b = document.getElementById('atlasNotBtn');
    if (b) b.classList.toggle('dolu', !!String(v || '').trim());
  }
  function aktifBolumBaslik() {
    var gorunen = document.querySelectorAll('main section:not([hidden]), main article:not([hidden]), .gorunum:not([hidden])');
    for (var i = 0; i < gorunen.length; i++) {
      var h = gorunen[i].querySelector('h1, h2');
      if (h && h.offsetParent !== null) return h.textContent.trim();
    }
    var h1 = document.querySelector('main h1, main h2');
    return h1 ? h1.textContent.trim() : document.title.split('·')[0].trim();
  }
  function ekoBaglantilari(tur) {
    if (tur === 'sanat') {
      return [
        { ad: '🧠 ÇRS Soru Bankası · Klinik Görüşme & Formülasyon', url: 'https://hypothermia15.github.io/crs-soru-bankasi/#panolar' },
        { ad: '🎯 Kendini Test Et (1.500 Çoktan Seçmeli Soru)', url: 'https://hypothermia15.github.io/kendini-test-et/' },
        { ad: '📊 Ölçek Puanlama (51 Klinik Ölçek)', url: 'https://hypothermia15.github.io/olcek-puanlama/' }
      ];
    }
    if (tur === 'psikodinamik') {
      return [
        { ad: '🧠 ÇRS Soru Bankası · Gelişim & Psikoterapi', url: 'https://hypothermia15.github.io/crs-soru-bankasi/#panolar' },
        { ad: '🧭 Ruhsal Gelişim Atlası (42 Kuram)', url: 'https://hypothermia15.github.io/ruhsal-gelisim-atlasi/' },
        { ad: '🎯 Kendini Test Et (Psikoterapi & Kuramlar)', url: 'https://hypothermia15.github.io/kendini-test-et/' }
      ];
    }
    if (tur === 'biyoloji') {
      return [
        { ad: '🧠 ÇRS Soru Bankası · Nörobiyoloji & DEHB/Travma', url: 'https://hypothermia15.github.io/crs-soru-bankasi/#pano/dehb-2' },
        { ad: '🧬 DEHB’nin Katmanları', url: 'https://hypothermia15.github.io/dehb-katmanlari/' },
        { ad: '🎯 Kendini Test Et (Nörobiyoloji)', url: 'https://hypothermia15.github.io/kendini-test-et/' }
      ];
    }
    return [
      { ad: '🧠 ÇRS Soru Bankası · Davranışsal Bağımlılık & Uyku', url: 'https://hypothermia15.github.io/crs-soru-bankasi/#pano/tik_bagim-6' },
      { ad: '📊 Ölçek Puanlama (Tarama Ölçekleri)', url: 'https://hypothermia15.github.io/olcek-puanlama/' },
      { ad: '🎯 Kendini Test Et', url: 'https://hypothermia15.github.io/kendini-test-et/' }
    ];
  }

  function notVeEkoKur() {
    var arac = document.querySelector('.atlas-arac');
    if (arac && !document.getElementById('atlasNotBtn')) {
      var nBtn = document.createElement('button');
      nBtn.type = 'button';
      nBtn.id = 'atlasNotBtn';
      nBtn.className = 'atlas-btn' + (notOku().trim() ? ' dolu' : '');
      nBtn.innerHTML = '<span class="at-ico" aria-hidden="true">📝</span><span class="at-lbl">Not</span><i class="atlas-not-dot" aria-hidden="true"></i>';
      nBtn.title = 'Kişisel çalışma notlarım (bu tarayıcıda saklanır)';
      nBtn.setAttribute('aria-label', 'Kişisel çalışma notlarım');
      nBtn.setAttribute('aria-expanded', 'false');
      arac.appendChild(nBtn);

      var cek = document.createElement('aside');
      cek.id = 'atlasNotCekmece';
      cek.className = 'atlas-not-cekmece';
      cek.hidden = true;
      cek.setAttribute('aria-label', 'Kişisel çalışma notlarım');
      var baslikKisa = (document.querySelector('.marka') ? document.querySelector('.marka').textContent : document.title).trim();
      cek.innerHTML =
        '<div class="anc-ust">' +
          '<div><strong>📝 Çalışma Notlarım</strong><small>' + escH(baslikKisa) + ' · yerel kayıt</small></div>' +
          '<button type="button" class="anc-kapat" id="atlasNotKapat" aria-label="Not panelini kapat">✕</button>' +
        '</div>' +
        '<textarea id="atlasNotAlan" placeholder="Okurken aldığınız kişisel klinik/akademik notlar bu cihazda otomatik saklanır. (Hasta kimlik verisi girmeyiniz.)"></textarea>' +
        '<div class="anc-alt">' +
          '<button type="button" class="atlas-eylem-btn" id="atlasNotBolumBtn">+ Bölüm başlığı ekle</button>' +
          '<button type="button" class="atlas-eylem-btn" id="atlasNotKopyaBtn">📋 Kopyala</button>' +
          '<button type="button" class="atlas-eylem-btn ana" id="atlasNotIndirBtn">⬇ .md İndir</button>' +
          '<span class="atlas-at-not" id="atlasNotDurum"></span>' +
        '</div>';
      document.body.appendChild(cek);

      var ta = document.getElementById('atlasNotAlan');
      ta.value = notOku();
      ta.addEventListener('input', function () { notKaydet(ta.value); });

      var acKapat = function (acik) {
        var yeni = typeof acik === 'boolean' ? acik : cek.hidden;
        cek.hidden = !yeni;
        nBtn.setAttribute('aria-expanded', yeni ? 'true' : 'false');
        if (yeni) setTimeout(function () { ta.focus(); }, 30);
      };
      nBtn.onclick = function () { acKapat(); };
      document.getElementById('atlasNotKapat').onclick = function () { acKapat(false); };
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !cek.hidden) acKapat(false);
      });
      document.getElementById('atlasNotBolumBtn').onclick = function () {
        var b = aktifBolumBaslik();
        var ek = (ta.value && !ta.value.endsWith('\n') ? '\n\n' : '') + '## ' + b + '\n- ';
        ta.value += ek;
        notKaydet(ta.value);
        ta.focus();
        ta.selectionStart = ta.selectionEnd = ta.value.length;
      };
      document.getElementById('atlasNotKopyaBtn').onclick = function () {
        if (!ta.value.trim()) {
          var d = document.getElementById('atlasNotDurum');
          if (d) { d.textContent = 'Henüz not yok'; setTimeout(function () { d.textContent = ''; }, 2000); }
          return;
        }
        panoKopyala('# ' + baslikKisa + ' — Çalışma Notlarım\n\n' + ta.value, 'atlasNotDurum');
      };
      document.getElementById('atlasNotIndirBtn').onclick = function () {
        var icerik = '# ' + baslikKisa + ' — Çalışma Notlarım\n\n' + (ta.value.trim() || '(Not alanı boş)') + '\n';
        var blob = new Blob([icerik], { type: 'text/markdown;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = SLUG + '-calisma-notlarim.md';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 250);
      };
    }

    var giris = document.getElementById('v-giris');
    var atolye = document.getElementById('atlasAtolye');
    if (giris && !document.getElementById('atlasEkoKutu')) {
      var tur = rehberTurBul() || 'sanat';
      var baglar = ekoBaglantilari(tur);
      var kutu = document.createElement('aside');
      kutu.id = 'atlasEkoKutu';
      kutu.className = 'atlas-eko-kutu';
      kutu.setAttribute('aria-label', 'Pekiştirme ve uygulama araçları');
      kutu.innerHTML =
        '<span class="atlas-eko-etiket">Pekiştirme &amp; Aktif Hatırlama Köprüleri:</span>' +
        baglar.map(function (x) {
          return '<a class="atlas-eko-bag" href="' + x.url + '" target="_blank" rel="noopener">' + escH(x.ad) + ' ↗</a>';
        }).join('');
      if (atolye && atolye.parentNode === giris) {
        atolye.insertAdjacentElement('afterend', kutu);
      } else {
        giris.appendChild(kutu);
      }
    }

    // 12 Aralık 2026 lansmanına dek GitHub Pages üzerinde ← Rehberler bağlantısını GitHub vitrinine yönlendir
    if (typeof location !== 'undefined' && location.hostname.endsWith('github.io') && Date.now() < Date.parse('2026-12-12T00:00:00+03:00')) {
      Array.prototype.forEach.call(document.querySelectorAll('a[href*="miracbarisusta.com/rehberler"]'), function (a) {
        a.href = 'https://github.com/hypothermia15#rehberler';
      });
    }

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }

  function baslatTum() { kur(); atolyeKur(); notVeEkoKur(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslatTum);
  else baslatTum();
})();
