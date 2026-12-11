(function () {
  'use strict';
  const SURUM = '0.15 · 11.12.2026';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IC = {
    check: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
    table: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M10 4v16"/></svg>',
    cam: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 7h2l2-3h6l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    chev: '<span class="ch">&#x203A;</span>',
    help: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/></svg>',
    mail: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    xls: '<svg class="ic" style="width:30px;height:30px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 12l4 5M13 12l-4 5"/></svg>',
    search: '<svg class="ic" style="width:18px;height:18px;color:var(--t2)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>'
  };

  // ---------- Kalıcı ayarlar ----------
  // 0.7: malzemeler adla birleştirilir; hatırlananlar: aynı sayılan adlar, ayrı sayılan adlar, listede görünen adlar.
  const ANAHTAR = 'siparis-kontrol-ayar-v2';
  function ayarYukle() {
    const v = SK.varsayilanAyar();
    try { const k = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); if (k) return Object.assign(v, k); } catch (e) { }
    return v;
  }
  function ayarKaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(ayar)); } catch (e) { } }
  let ayar = ayarYukle();

  // ---------- Oturum durumu ----------
  // sonra: "Sonra" denilen sorular (sadece bu oturumda, hatırlanmaz).
  const D = { form: null, formDosya: '', sip: null, sipDosya: '', kayitId: null, durum: { sonra: {} }, G: [], Q: [], L: null, K: null, kfiltre: 0, ara: '', yukleniyor: '', ayarSayfa: null };

  // ---------- Geçmiş ----------
  // Her form yüklemesi tarihiyle telefonda saklanır (kullanıcı isteği, 09.12.2026); LEO siparişi aynı kayda eklenir.
  const GECMIS = 'siparis-kontrol-gecmis-v1';
  function gecmis() { try { return JSON.parse(localStorage.getItem(GECMIS) || '[]'); } catch (e) { return []; } }
  function gecmisYaz(L) { try { localStorage.setItem(GECMIS, JSON.stringify(L)); return true; } catch (e) { toast('Telefonda yer kalmadı; bu yükleme geçmişe kaydedilemedi. Eski ayları silebilirsin.'); return false; } }
  function kayitKaydet() {
    if (!D.kayitId) return;
    const L = gecmis(), k = { id: D.kayitId, zaman: D.kayitId, formDosya: D.formDosya, form: D.form, okunmayanSayfa: D.okunmayanSayfa || [], sipDosya: D.sipDosya, sip: D.sip };
    const i = L.findIndex(x => x.id === D.kayitId);
    if (i >= 0) L[i] = k; else L.unshift(k);
    gecmisYaz(L);
  }
  function kayitAc(id) {
    const k = gecmis().find(x => x.id === id); if (!k) return;
    Object.assign(D, { form: k.form, formDosya: k.formDosya, okunmayanSayfa: k.okunmayanSayfa || [], sip: k.sip, sipDosya: k.sipDosya, kayitId: k.id, durum: { sonra: {} }, ara: '' });
    hesapla(); toast(zamanYaz(k.zaman) + ' kaydı açıldı.');
  }
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const zamanYaz = z => { const d = new Date(z), p = n => String(n).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const ayYaz = z => { const d = new Date(z); return AYLAR[d.getMonth()] + ' ' + d.getFullYear(); };

  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.z); toast.z = setTimeout(() => t.classList.remove('on'), 2600); }

  // ---------- Gezinme ----------
  const T = [0, 1, 2, 3].map(i => $('t' + i));
  function sekme(i) {
    ayarGeri(true); sayfaKapat();
    T.forEach((t, j) => t.className = 'scr' + (j === i ? '' : ' off'));
    document.querySelectorAll('#tb button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  }
  function ayarIleri() { T[3].className = 'scr pl'; $('d3').className = 'scr'; $('d3').scrollTop = 0; }
  function ayarGeri(sessiz) { D.ayarSayfa = null; $('d3').className = 'scr pr'; if (!sessiz) T[3].className = 'scr'; }
  document.querySelectorAll('#tb button').forEach(b => b.onclick = () => sekme(+b.dataset.i));
  function sayfaAc(html) { $('st').innerHTML = '<div class="gb"></div>' + html; $('st').scrollTop = 0; $('ov').classList.add('on'); $('st').classList.add('on'); }
  function sayfaKapat() { $('ov').classList.remove('on'); $('st').classList.remove('on'); }
  $('ov').onclick = () => { sayfaKapat(); ciz1(); };

  // ---------- Excel okuma ----------
  // Bazı programların (LEO) Excel çıktısı sayfa boyutunu A1:XFD1048576 yazar; bütün sayfayı okumak telefonu dondurur.
  // Aralık, gerçekten dolu hücrelere göre yeniden hesaplanır.
  function gercekAralik(ws) {
    let r1 = Infinity, c1 = Infinity, r2 = -1, c2 = -1;
    for (const k in ws) {
      if (k[0] === '!') continue;
      const c = XLSX.utils.decode_cell(k);
      if (c.r < r1) r1 = c.r; if (c.c < c1) c1 = c.c; if (c.r > r2) r2 = c.r; if (c.c > c2) c2 = c.c;
    }
    if (r2 < 0) delete ws['!ref'];
    else ws['!ref'] = XLSX.utils.encode_range({ s: { r: r1, c: c1 }, e: { r: r2, c: c2 } });
  }
  function tabloOku(dosya) {
    return dosya.arrayBuffer().then(buf => {
      const csv = /.csv$/i.test(dosya.name) ? SK.csvMetni(buf) : null;
      const wb = csv != null ? XLSX.read(csv, { type: 'string' }) : XLSX.read(buf, { type: 'array' });
      let satirlar = [];
      const bosSayfa = [];
      wb.SheetNames.forEach(n => {
        gercekAralik(wb.Sheets[n]);
        const R = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '', raw: true });
        const bas = wb.Sheets[n]['!ref'] ? XLSX.utils.decode_range(wb.Sheets[n]['!ref']).s.r : 0;
        R.forEach((r, i) => { r.sayfa = n; r.satirNo = bas + i + 1; });
        if (R.some(r => r.some(c => String(c).trim()))) bosSayfa.push(n);
        satirlar = satirlar.concat(R);
        const son = []; son.sayfaSonu = true; satirlar.push(son);
      });
      satirlar.doluSayfalar = bosSayfa;
      return satirlar;
    });
  }
  $('fForm').onchange = e => dosyaAl(e.target, 'form');
  $('fSip').onchange = e => dosyaAl(e.target, 'sip');
  function dosyaAl(inp, tur) {
    const f = inp.files[0]; inp.value = '';
    if (!f) return;
    D.yukleniyor = tur; ciz0();
    tabloOku(f).then(rows => {
      if (tur === 'sip') return sipKoy(SK.siparisOku(rows), f.name);
      const x = SK.formlariOku(rows);
      if (!x.length) throw new Error('Bu dosyada istek formu bulunamadı. "Malzeme Numarası" ve "Miktar" başlıklı tablo arandı.');
      // Dolu olup içinde form bulunamayan sayfalar (başlığı tanınmadı) kullanıcıya gösterilir.
      const okunan = new Set(x.map(k => k.sayfa));
      formKoy(x, f.name, (rows.doluSayfalar || []).filter(n => !okunan.has(n)));
    }).catch(err => toast(err.message || 'Dosya okunamadı.')).then(() => { D.yukleniyor = ''; ciz0(); });
  }
  // Yeni form yüklemesi = geçmişte yeni kayıt.
  function formKoy(formlar, ad, okunmayan) {
    Object.assign(D, { form: formlar, formDosya: ad, okunmayanSayfa: okunmayan || [], sip: null, sipDosya: '', kayitId: Date.now(), durum: { sonra: {} }, ara: '' });
    kayitKaydet(); hesapla();
    setTimeout(() => { if (D.Q.length) soruGoster(); else sekme(1); }, 400);
  }
  // LEO siparişi açık olan kayda eklenir.
  function sipKoy(kalemler, ad) {
    D.sip = kalemler; D.sipDosya = ad; D.durum = { sonra: {} };
    kayitKaydet(); hesapla();
    setTimeout(() => { if (D.Q.length) soruGoster(); else sekme(2); }, 400);
  }

  // ---------- Hesap ----------
  function hesapla() {
    if (D.form) { D.G = SK.gruplar(D.form, ayar, D.sip); D.Q = SK.sorular(D.G, ayar, D.durum); D.L = SK.liste(D.G, ayar); D.K = D.sip ? SK.kontrol(D.G, ayar) : null; }
    else { D.G = []; D.Q = []; D.L = null; D.K = null; }
    cizHepsi();
  }
  function cizHepsi() { ciz0(); ciz1(); ciz2(); ciz3(); cizAyarDetay(); }

  // ---------- "Bunlar aynı malzeme mi?" ----------
  const grupOzet = g => {
    const B = new Map(); g.satirlar.forEach(s => B.set(s.bolum, (B.get(s.bolum) || []).concat(s.miktar + (s.birim ? ' ' + s.birim : ''))));
    return [...B.entries()].map(([b, m]) => esc(b) + ' ' + esc(m.join('+'))).join(' · ');
  };
  const grupAdlari = g => {
    const adlar = [...new Set(g.satirlar.map(x => x.ad))].map(esc).join(' <span class="sm">/</span> ');
    const k = SK.kodlu(g.kok) ? 'JD ' + g.kok.slice(2) : g.satirlar.every(x => x.taraf === 's') ? 'LEO ' + (g.satirlar[0].kod || '') : 'Kodsuz';
    return `<span class="ip i-${SK.kodlu(g.kok) ? 'b' : g.satirlar.every(x => x.taraf === 's') ? 'n' : 'o'}" style="margin-right:6px">${esc(k)}</span>${adlar}`;
  };
  function soruGoster() {
    const q = D.Q[0];
    if (!q) { sayfaKapat(); sekme(D.sip ? 2 : 1); toast(D.sip ? 'Sorular bitti. Kontrol hazır.' : 'Sorular bitti. Birleşik liste hazır.'); return; }
    const secili = q.adaylar.map(() => true);
    sayfaAc(`<div style="display:flex;gap:10px;align-items:flex-start;color:var(--oT);margin-bottom:6px">${IC.help}<div><div style="font-weight:600;font-size:17px">Bunlar aynı malzeme mi?</div><div class="sm" style="margin-top:4px">Aynı olanları işaretli bırak, farklı olanların işaretini kaldır. Cevabın hatırlanır, gelecek ay sorulmaz.</div></div></div>
      <div class="sm" style="margin:0 4px 8px">${D.Q.length} soru kaldı</div>
      <div class="gr"><div class="cl mk"><span class="ck on" style="background:var(--t2);border-color:var(--t2)">✓</span><div class="f1">${grupAdlari(q.merkez)}<div class="sm">${grupOzet(q.merkez)}</div></div></div>
      ${q.adaylar.map((a, i) => `<div class="cl tp" data-a="${i}"><span class="ck on">✓</span><div class="f1">${grupAdlari(a.grup)}<div class="sm">${grupOzet(a.grup)}</div></div></div>`).join('')}</div>
      <button class="pb" id="qTamam"></button>
      <button class="lb" id="qSonra" style="display:block;width:100%;margin-top:16px">Sonra sor</button>
      <button class="lb" id="qKapat" style="display:block;width:100%;margin-top:16px;color:var(--t2)">Soruları kapat, listeye git</button>`);
    const dugme = () => {
      const n = secili.filter(Boolean).length;
      $('qTamam').textContent = n ? (n === q.adaylar.length ? 'Evet, hepsi aynı · birleştir' : 'İşaretlileri birleştir') : 'Hiçbiri aynı değil';
      $('qTamam').style.background = n ? 'var(--blue)' : 'var(--red)';
    };
    $('st').querySelectorAll('[data-a]').forEach(e => e.onclick = () => {
      const i = +e.dataset.a; secili[i] = !secili[i];
      const c = e.querySelector('.ck'); c.classList.toggle('on', secili[i]); c.textContent = secili[i] ? '✓' : '';
      dugme();
    });
    dugme();
    $('qTamam').onclick = () => {
      const ayni = q.adaylar.filter((a, i) => secili[i]).map(a => a.grup), ayri = q.adaylar.filter((a, i) => !secili[i]).map(a => a.grup);
      if (ayni.length && !SK.ayniYap(ayar, q.merkez, ayni)) return toast('Farklı JD kodlu iki malzeme birleştirilemez. Sadece birini işaretle.');
      ayri.forEach(g => SK.ayriYap(ayar, q.merkez, g));
      ayarKaydet(); hesapla(); soruGoster();
    };
    $('qSonra').onclick = () => {
      q.adaylar.forEach(a => { D.durum.sonra[[q.merkez.kok, a.grup.kok].sort().join('|')] = true; });
      hesapla(); soruGoster();
    };
    $('qKapat').onclick = () => { sayfaKapat(); sekme(D.sip ? 2 : 1); };
  }

  // ---------- 0: İstek formları, LEO siparişi, geçmiş ----------
  function ciz0() {
    const bilgi = D.form ? D.form.length + ' form · ' + D.form.reduce((t, f) => t + f.kalemler.length, 0) + ' satır' : '';
    const yuk = '<div class="cl"><span class="sp"></span><span class="f1">Okunuyor…</span></div>';
    const dosya = (ad, alt, id, dug) => `<div class="cl"><span style="color:var(--green)">${IC.check}</span><div class="f1">${esc(ad)}<div class="sm">${alt}</div></div><button class="sil" id="${id}">${dug}</button></div>`;
    const G = gecmis();
    T[0].innerHTML = `<div class="lt" style="color:var(--blue)">Sipariş kontrol</div>
      <div class="shk">İstek formları</div><div class="gr">
      ${D.yukleniyor === 'form' ? yuk : D.form ? dosya(D.formDosya, bilgi, 'kapat', 'Kapat') + `<div class="cl tp" id="formlarAc" style="font-size:15px"><span class="f1">Okunan formlar ve bölümler</span>${IC.chev}</div>` + ((D.okunmayanSayfa || []).length ? `<div class="cl" style="color:var(--rT);font-size:14px">⚠ Bu sayfalarda form bulunamadı: ${D.okunmayanSayfa.map(esc).join(', ')}</div>` : '') : ''}
      <div class="cl tp xl" id="excelSec">${IC.table}<span class="f1">Excel seç</span>${IC.chev}</div>
      <div class="cl tp ft" id="fotoSec">${IC.cam}<span class="f1">Fotoğraf çek</span>${IC.chev}</div></div>
      <div class="sm" style="text-align:center;margin-top:12px">${D.form ? (D.Q.length ? '<button class="lb" id="soruAc">' + D.Q.length + ' benzer malzeme sorusu bekliyor</button>' : 'Birleşik liste hazır, Birleşik liste sekmesine bakabilirsin') : 'Formları yükleyince birleşik liste kendiliğinden hazırlanır'}</div>
      <div class="shk">LEO siparişi</div><div class="gr">
      ${D.yukleniyor === 'sip' ? yuk : D.sip ? dosya(D.sipDosya, D.sip.length + ' satır', 'sipKaldir', 'Kaldır') : ''}
      <div class="cl tp xl" id="sipSec">${IC.table}<span class="f1">Excel seç</span>${IC.chev}</div>
      <div class="cl tp ft" id="sipFoto">${IC.cam}<span class="f1">Fotoğraf çek</span>${IC.chev}</div></div>
      <div class="sm" style="margin:8px 16px">Siparişi LEO'da açtıktan sonra listesini (LEO kodu · JD kodu · Ürün adı · Miktar) yükle. Kontrol sekmesinde formlarla JD koduna göre karşılaştırılır.</div>
      <div class="sha">Geçmiş (${G.length})</div>
      <div class="gr">${G.map(k => `<div class="cl tp" data-gc="${k.id}"><div class="f1">${ayYaz(k.zaman)}${k.id === D.kayitId ? ' <span class="ip i-b">Açık</span>' : ''}<div class="sm">${zamanYaz(k.zaman)} · ${esc(k.formDosya)}${k.sip ? ' · LEO siparişi ✓' : ''}</div></div><button class="sil" data-gs="${k.id}">Sil</button></div>`).join('') || '<div class="cl sm">Henüz kayıt yok. Yüklediğin formlar burada tarihiyle saklanır.</div>'}</div>`;
    $('excelSec').onclick = () => $('fForm').click();
    $('fotoSec').onclick = () => $('pForm').click();
    const formVar = () => D.form || (toast('Önce istek formlarını yükle ya da geçmişten bir ay aç.'), false);
    $('sipSec').onclick = () => { if (formVar()) $('fSip').click(); };
    $('sipFoto').onclick = () => { if (formVar()) $('pSip').click(); };
    if ($('soruAc')) $('soruAc').onclick = soruGoster;
    if ($('formlarAc')) $('formlarAc').onclick = formlarGoster;
    if ($('kapat')) $('kapat').onclick = () => { Object.assign(D, { form: null, formDosya: '', sip: null, sipDosya: '', kayitId: null, durum: { sonra: {} } }); sayfaKapat(); hesapla(); toast('Kapatıldı. Geçmişten yeniden açabilirsin.'); };
    if ($('sipKaldir')) $('sipKaldir').onclick = () => { if (!confirm('LEO siparişi bu kayıttan kaldırılsın mı?')) return; D.sip = null; D.sipDosya = ''; kayitKaydet(); hesapla(); toast('LEO siparişi kaldırıldı.'); };
    T[0].querySelectorAll('[data-gc]').forEach(e => e.addEventListener('click', ev => { if (ev.target.closest('button')) return; kayitAc(+e.dataset.gc); sekme(D.sip ? 2 : 1); }));
    T[0].querySelectorAll('[data-gs]').forEach(e => e.onclick = () => {
      const id = +e.dataset.gs, k = gecmis().find(x => x.id === id);
      if (!k || !confirm(zamanYaz(k.zaman) + ' kaydı silinsin mi? Geri alınamaz.')) return;
      gecmisYaz(gecmis().filter(x => x.id !== id));
      if (D.kayitId === id) Object.assign(D, { form: null, formDosya: '', sip: null, sipDosya: '', kayitId: null });
      hesapla(); toast('Kayıt silindi.');
    });
  }

  // Hangi formlar hangi bölüm adıyla okundu (eksik form var mı diye bakmak için).
  function formlarGoster() {
    const ok = (D.okunmayanSayfa || []);
    sayfaAc(`<div style="font-weight:600;font-size:19px">Okunan formlar</div>
      <div class="sm" style="margin:4px 0 10px">Bir bölüm burada yoksa o form okunamamıştır; Excel'deki başlık satırını bana göster.</div>
      <div class="gr">${D.form.map(f => { const okn = f.kalemler.filter(k => k.okunamadi).length; return `<div class="cl" style="font-size:15px"><div class="f1">${esc(SK.formBolumu(f))}<div class="sm">${f.sayfa ? 'Sayfa: ' + esc(f.sayfa) + ' · ' : ''}${f.satir}. satırdan başlıyor</div></div><span style="text-align:right">${f.kalemler.length} malzeme${okn ? '<div class="sm" style="color:var(--rT)">' + okn + ' miktar okunamadı</div>' : ''}</span></div>`; }).join('')}</div>
      ${ok.length ? `<div class="sha" style="margin-left:2px;color:var(--rT)">Form bulunamayan sayfalar</div><div class="gr">${ok.map(n => `<div class="cl" style="font-size:15px">${esc(n)}</div>`).join('')}</div>` : ''}
      <button class="lb" id="fgKapat" style="display:block;width:100%;margin-top:16px">Kapat</button>`);
    $('fgKapat').onclick = sayfaKapat;
  }

  // ---------- Fotoğraftan okuma ----------
  // Okuma telefonun içinde yapılır (Tesseract). Motor dosyaları ilk kullanımda indirilir, sonra internetsiz çalışır.
  let okuyucu = null;
  const tam = p => new URL(p, location.href).href;
  function scriptYukle(src) {
    return new Promise((ok, hata) => {
      if (window.Tesseract) return ok();
      const s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = () => hata(new Error('Okuma motoru yüklenemedi. İlk kullanımda internet gerekir.'));
      document.head.appendChild(s);
    });
  }
  async function okuyucuHazirla() {
    if (okuyucu) return okuyucu;
    await scriptYukle('vendor/tesseract/tesseract.min.js');
    okuyucu = await Tesseract.createWorker('tur', 1, { workerPath: tam('vendor/tesseract/worker.min.js'), corePath: tam('vendor/tesseract/'), langPath: tam('vendor/tesseract/lang'), gzip: true, workerBlobURL: false });
    await okuyucu.setParameters({ tessedit_pageseg_mode: '7', preserve_interword_spaces: '1' });
    return okuyucu;
  }
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  function ilerleme(baslik, alt, oran) {
    if (!$('ilBas')) sayfaAc(`<div style="font-size:17px;font-weight:600;text-align:center" id="ilBas"></div><div class="ilerleme"><div id="ilCubuk" style="width:0"></div></div><div class="sm" style="text-align:center" id="ilAlt"></div><div class="sm" style="text-align:center;margin-top:14px">Okuma telefonun içinde yapılıyor, fotoğraf hiçbir yere gönderilmiyor.</div>`);
    $('ilBas').textContent = baslik; $('ilAlt').textContent = alt; $('ilCubuk').style.width = Math.round(oran * 100) + '%';
  }

  $('pForm').onchange = e => fotoAl(e.target, 'form');
  $('pSip').onchange = e => fotoAl(e.target, 'leo');
  async function fotoAl(inp, tur) {
    const dosyalar = [...inp.files]; inp.value = '';
    if (!dosyalar.length) return;
    const tumu = [], resimler = [];
    try {
      ilerleme('Okuma motoru hazırlanıyor', 'İlk kullanımda birkaç saniye sürebilir', 0.02);
      const w = await okuyucuHazirla();
      for (let d = 0; d < dosyalar.length; d++) {
        const ust = dosyalar.length > 1 ? 'Fotoğraf ' + (d + 1) + '/' + dosyalar.length + ' · ' : '';
        ilerleme('Fotoğraf okunuyor', ust + 'görüntü temizleniyor', d / dosyalar.length);
        await bekle(30);
        const url = URL.createObjectURL(dosyalar[d]); resimler.push(url);
        const img = new Image();
        await new Promise((ok, hata) => { img.onload = ok; img.onerror = () => hata(new Error('Fotoğraf açılamadı.')); img.src = url; });
        const o = Math.min(2, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
        const cw = Math.round(img.naturalWidth * o), ch = Math.round(img.naturalHeight * o);
        const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, cw, ch);
        const H = FOTO.hazirla(cx.getImageData(0, 0, cw, ch).data, cw, ch);
        const satirlar = [], bc = document.createElement('canvas');
        for (let i = 0; i < H.bantlar.length; i++) {
          ilerleme('Fotoğraf okunuyor', ust + 'satır ' + (i + 1) + '/' + H.bantlar.length, (d + (i + 1) / H.bantlar.length) / dosyalar.length);
          const r = FOTO.bantResmi(H.t, H.w, H.bantlar[i]);
          bc.width = r.width; bc.height = r.height;
          bc.getContext('2d').putImageData(new ImageData(r.data, r.width, r.height), 0, 0);
          const { data } = await w.recognize(bc);
          satirlar.push({ text: data.text.trim(), confidence: data.confidence });
        }
        const formOfs = tumu.reduce((m, x) => Math.max(m, x.form || 0), 0);
        FOTO.cozumle(satirlar, tur).forEach(x => { x.form += formOfs; x.foto = d; tumu.push(x); });
      }
    } catch (err) { sayfaKapat(); toast(err.message || 'Fotoğraf okunamadı.'); return; }
    // Kodlar artık kullanılmıyor; şüpheli = okuma güveni düşük, ad yok ya da (formda) birim okunamadı. LEO çıktısında birim yok.
    tumu.forEach(x => { x.supheli = x.guven < 55 || !x.ad || (tur === 'form' && !x.birim); });
    kontrolAc(tur, tumu, resimler);
  }

  // Okunanları kontrol ekranı: kullanıcı fotoğrafla karşılaştırıp düzeltir, sonra kullanılır.
  function kontrolAc(tur, R, resimler) {
    const oku = () => $('st').querySelectorAll('.kr').forEach(e => {
      const r = R[+e.dataset.i], v = a => { const x = e.querySelector('[data-a="' + a + '"]'); return x ? x.value.trim() : ''; };
      r.kod = v('kod'); r.ad = v('ad'); r.miktar = v('miktar'); r.birim = v('birim'); r.bolum = v('bolum');
    });
    const ciz = () => {
      const sup = R.filter(r => r.supheli).length;
      sayfaAc(`<div style="font-size:17px;font-weight:600;text-align:center">Okunanları kontrol et</div>
        <div class="sm" style="text-align:center;margin:4px 0 12px">${R.length} satır okundu${sup ? ' · <span style="color:var(--oT)">' + sup + ' satır şüpheli (turuncu)</span>' : ''}. Fotoğrafla karşılaştırıp düzelt; eksik satır varsa ekle.<br><b style="font-weight:600;color:var(--rT)">Fotoğraftan okuma hata yapabilir: turuncu olmayan satırların kodunu ve adedini de kontrol et. En güvenilir yol Excel.</b></div>
        ${resimler.map((u, i) => `<details style="margin-bottom:8px"><summary class="lb" style="font-size:15px">Fotoğraf ${resimler.length > 1 ? i + 1 + ' ' : ''}göster</summary><img src="${u}" style="width:100%;border-radius:10px;margin-top:6px"></details>`).join('')}
        <div class="gr">${R.map((r, i) => `<div class="kr${r.supheli ? ' sup' : ''}" data-i="${i}">
          <input data-a="kod" value="${esc(r.kod)}" placeholder="Kod" inputmode="numeric">
          <input data-a="miktar" value="${esc(r.miktar)}" placeholder="Adet" inputmode="decimal">
          ${tur === 'leo' ? '<button class="sil" data-sil="' + i + '">Sil</button>' : `<input data-a="birim" value="${esc(r.birim)}" placeholder="Birim">`}
          <input class="gen" data-a="ad" value="${esc(r.ad)}" placeholder="${tur === 'leo' ? 'Ürün ismi' : 'Malzeme adı'}">
          ${tur === 'leo' ? '' : `<div class="gen" style="display:flex;gap:8px;align-items:center"><input data-a="bolum" value="${esc(r.bolum)}" placeholder="Bölüm" style="flex:1"><span class="sm">Form ${r.form}</span><button class="sil" data-sil="${i}">Sil</button></div>`}
        </div>`).join('') || '<div class="cl sm">Okunabilen satır yok. Elle ekleyebilirsin.</div>'}</div>
        <button class="lb" id="kEkle" style="display:block;width:100%;margin:14px 0">+ Satır ekle</button>
        <button class="pb" id="kOnay">Onayla ve kullan</button>
        <button class="lb" id="kVaz" style="display:block;width:100%;margin-top:16px">Vazgeç</button>`);
      $('st').querySelectorAll('[data-sil]').forEach(e => e.onclick = () => { oku(); R.splice(+e.dataset.sil, 1); ciz(); });
      $('kEkle').onclick = () => { oku(); const son = R[R.length - 1] || {}; R.push({ kod: '', ad: '', miktar: '', birim: 'AD', bolum: son.bolum || '', form: son.form || 1, supheli: true }); ciz(); $('st').scrollTop = $('st').scrollHeight; };
      $('kVaz').onclick = () => { if (confirm('Okunanlar kullanılmadan kapatılsın mı?')) sayfaKapat(); };
      $('kOnay').onclick = () => {
        oku();
        const L = R.filter(r => r.kod || r.ad);
        const kotu = L.find(r => isNaN(Number(String(r.miktar).replace(',', '.'))) || r.miktar === '');
        if (kotu) return toast('"' + (kotu.ad || kotu.kod) + '" satırının adedi sayı değil.');
        const kalem = r => ({ kod: String(r.kod).replace(/\D/g, ''), ad: r.ad, ad2: '', miktar: Number(String(r.miktar).replace(',', '.')), birim: SK.birim(r.birim), birimHam: r.birim, bolumHam: r.bolum, aciklama: '', satir: 0 });
        sayfaKapat();
        if (tur === 'leo') return sipKoy(L.filter(r => r.ad).map(r => ({ kod: String(r.kod).replace(/\D/g, ''), ad: r.ad, miktar: Number(String(r.miktar).replace(',', '.')), satir: 0 })), 'Fotoğraf · ' + resimler.length + ' sayfa');
        const nolar = [...new Set(L.map(r => r.form))];
        formKoy(nolar.map((no, i) => ({ no: i + 1, satir: 0, kalemler: L.filter(r => r.form === no).map(kalem) })), 'Fotoğraf · ' + resimler.length + ' sayfa');
      };
    };
    ciz();
  }

  // ---------- 1: Birleşik liste ----------
  const miktarYaz = r => r.birimler.map(b => b.toplam + (b.birim ? ' ' + b.birim : '')).join(' + ');
  function ciz1() {
    const B = D.L;
    $('bdg').textContent = D.Q.length; $('bdg').hidden = !D.Q.length;
    if (!B) { T[1].innerHTML = '<div class="lt">Birleşik liste</div><div class="bos">İstek formlarını yükleyince birleşik liste burada görünür.</div>'; return; }
    const tamam = B.toplam === B.kontrol && !B.okunamayan;
    T[1].innerHTML = `<div class="lt">Birleşik liste</div>
      <div class="se">${IC.search}<input id="ara" placeholder="Malzeme, JD kodu ya da bölüm ara" value="${esc(D.ara)}" autocomplete="off"></div>
      ${D.Q.length ? `<div class="gr" style="margin-top:14px;background:var(--oB)"><button class="cl tp" id="soruAc1" style="width:100%;background:none;color:var(--oT);text-align:left">${IC.help}<div class="f1"><div style="font-weight:600">${D.Q.length} benzer malzeme sorusu bekliyor</div><div style="font-size:13px">Cevaplamadan aynı malzemeler ayrı satırlarda kalır</div></div>${IC.chev}</button></div>` : ''}
      <div class="gr" style="margin-top:14px;background:${tamam ? 'var(--gB)' : 'var(--rB)'}"><div class="cl" style="background:none;color:${tamam ? 'var(--gT)' : 'var(--rT)'}">${IC.check}<div class="f1"><div style="font-weight:600">${B.kaynakSatir} form satırı → ${B.satirlar.length} malzeme</div><div style="font-size:13px">${tamam ? 'Adetler formlarla aynı' : B.okunamayan ? 'KONTROL ET' : 'TOPLAM TUTMUYOR'}${B.okunamayan ? ' · <b>' + B.okunamayan + ' satırın miktarı okunamadı</b>' : ''}${B.satirlar.some(r => r.karisik) ? ' · ' + B.satirlar.filter(r => r.karisik).length + ' malzemede birimler karışık' : ''}</div></div></div></div>
      <button class="pb" id="gonder">${IC.mail}Mail ile gönder</button>
      <div class="sh" id="mh"></div><div class="gr" id="ml"></div>
      <button class="pb" id="gonder2">${IC.mail}Mail ile gönder</button>`;
    const cizListe = () => {
      const q = SK.sik(D.ara);
      const idx = B.satirlar.map((r, i) => i).filter(i => !q || [B.satirlar[i].ad, B.satirlar[i].jd].concat(B.satirlar[i].yazilislar, B.satirlar[i].parcalar.map(p => p.bolum)).some(x => SK.sik(x).includes(q)));
      $('mh').textContent = q ? idx.length + ' sonuç' : 'Toplam adede göre · ayrıntı için dokun';
      $('ml').innerHTML = idx.map(i => {
        const r = B.satirlar[i];
        const bolumSay = new Set(r.parcalar.map(p => p.bolum)).size;
        return `<div class="cl tp" data-i="${i}" style="align-items:flex-start"><div class="f1">${esc(r.ad)}<div class="sm">${r.jd ? 'JD ' + esc(r.jd) : '<span class="ip i-o">Kodsuz</span>'} · ${bolumSay} bölüm${r.okunamayan ? ' <span class="ip i-r">⚠ Miktar okunamadı</span>' : ''}${r.karisik ? ' <span class="ip i-r">⚠ Birimler karışık</span>' : ''}</div></div><div style="max-width:45%"><div class="num">${esc(miktarYaz(r))}</div><div class="sm" style="text-align:right;word-break:break-all">${r.parcalar.length > 1 ? '= ' + r.parcalar.map(p => p.miktar).join('+') : 'tek satır'}</div></div>${IC.chev}</div>`;
      }).join('') || '<div class="cl sm">Sonuç yok</div>';
      $('ml').querySelectorAll('[data-i]').forEach(e => e.onclick = () => malzemeAc(B.satirlar[+e.dataset.i]));
    };
    $('ara').oninput = e => { D.ara = e.target.value; cizListe(); };
    cizListe();
    if ($('soruAc1')) $('soruAc1').onclick = soruGoster;
    $('gonder').onclick = $('gonder2').onclick = () => gonderSayfasi(B);
  }

  // Bir malzemenin ayrıntısı: bölümler, farklı yazılışlar (Ayır), listede görünen ad (Değiştir).
  const parcaMiktar = p => p.okunamadi
    ? `<span style="color:var(--rT);text-align:right">⚠ Okunamadı<div class="sm">Excel'de: ${p.miktarHam ? '"' + esc(p.miktarHam) + '"' : 'boş'}</div><button class="lb" data-gir="${p.form}|${p.satir}" style="margin-top:4px">Miktarı gir</button></span>`
    : `<span style="text-align:right">${p.miktar}${p.birim ? ' ' + esc(p.birim) : ''}${p.elle ? `<div class="sm">elle girildi · <button class="lb" data-gir="${p.form}|${p.satir}" style="font-size:13px">değiştir</button></div>` : ''}</span>`;
  // Okunamayan miktarı kullanıcı elle girer; kayda yazılır (geçmişte de kalır).
  function girKur() {
    $('st').querySelectorAll('[data-gir]').forEach(e => e.onclick = () => {
      const [fn, sn] = e.dataset.gir.split('|').map(Number);
      const f = D.form.find(x => x.no === fn), k = f && f.kalemler.find(x => x.satir === sn);
      if (!k) return;
      const v = prompt((k.ad || 'Malzeme') + ' · ' + SK.formBolumu(f, k) + '\nMiktarı yaz' + (k.miktarHam ? ' (Excel’de: "' + k.miktarHam + '")' : '') + ':', k.elle ? String(k.miktar) : '');
      if (v == null) return;
      const o = SK.miktarOku(v);
      if (o.okunamadi) return toast('Sayı yazmalısın, ör. 400');
      k.miktar = o.m; k.okunamadi = false; k.elle = true;
      if (o.birim && !k.birim) { k.birim = o.birim; k.birimHam = o.birim; }
      kayitKaydet(); sayfaKapat(); hesapla(); toast('Miktar kaydedildi.');
    });
  }
  // Ekler: bu malzemeye bağlanmış kodsuz form adları ve LEO kodları; "Ayır" ile ayrılır.
  const ekEtiket = k => k.startsWith('L:') ? 'LEO kodu ' + k.slice(2) : 'Formda kodsuz';
  function eklerHtml(r) {
    return r.ekler.length ? `<div class="sha" style="margin-left:2px">Bu malzemeye bağlananlar</div><div class="sm" style="margin:0 4px 8px">Yanlış bağlanmış olanı "Ayır" ile ayrı malzeme yapabilirsin; bir daha bağlanmaz.</div>
      <div class="gr">${r.ekler.map(e => `<div class="cl" style="font-size:15px"><div class="f1">${esc(e.ad)}<div class="sm">${ekEtiket(e.anahtar)}</div></div><button class="sil" data-ayir="${esc(e.anahtar)}">Ayır</button></div>`).join('')}</div>` : '';
  }
  function ayirKur(r) {
    $('st').querySelectorAll('[data-ayir]').forEach(e => e.onclick = () => {
      const ek = r.ekler.find(x => x.anahtar === e.dataset.ayir);
      if (!confirm('"' + ek.ad + '" bu malzemeden ayrılsın mı? Bir daha bağlanmaz.')) return;
      SK.ayir(ayar, ek.anahtar, true, r.kok); ayarKaydet(); sayfaKapat(); hesapla(); toast('Ayrıldı.');
    });
  }
  function malzemeAc(r) {
    const adlar = [...new Set(r.yazilislar.concat(r.leoAd ? [r.leoAd] : []))].filter(a => a !== r.ad);
    sayfaAc(`<div style="font-weight:600;font-size:19px">${esc(r.ad)}</div>
      <div class="sm" style="margin-top:2px">${r.jd ? 'JD kodu ' + esc(r.jd) : '<span class="ip i-o">Formda JD kodu yazılmamış</span>'}</div>
      <div style="font-size:17px;margin-top:4px">${esc(miktarYaz(r))}${r.karisik ? ' <span class="ip i-r">⚠ Birimler karışık</span>' : ''}</div>
      ${r.okunamayan ? '<div class="sm" style="margin-top:6px;color:var(--rT)">Bazı bölümlerin miktarı Excel’den okunamadı; toplama katılmadı. Aşağıda Excel’de ne yazdığı görünüyor.</div>' : ''}${r.formBirimleri ? '<div class="sm" style="margin-top:6px">Formlarda farklı birimler var (' + esc(r.formBirimleri) + '); hepsi adet sayılıp toplandı.</div>' : ''}
      <div class="sha" style="margin-left:2px">Bölümler</div>
      <div class="gr">${r.parcalar.map(p => `<div class="cl" style="font-size:15px"><div class="f1">${esc(p.bolum)}<div class="sm">${esc(p.ad)}</div></div>${parcaMiktar(p)}</div>`).join('')}</div>
      ${eklerHtml(r)}
      <div class="sha" style="margin-left:2px">Listede görünen ad</div>
      <div class="gr"><div class="cl"><input class="ti" id="yeniAd" style="padding:0" value="${esc(r.ad)}"><button class="lb" id="adKaydet">Kaydet</button></div>
      ${adlar.map(a => `<div class="cl tp lb" data-ad="${esc(a)}" style="font-size:15px">"${esc(a)}" olsun</div>`).join('')}</div>
      <div class="sm" style="margin:8px 4px">Seçtiğin ad hatırlanır. En iyisi LEO'da yazan ad.</div>
      <button class="lb" id="mKapat" style="display:block;width:100%;margin-top:16px">Kapat</button>`);
    const adYap = ad => { ad = ad.trim(); if (!ad) return toast('Ad boş olamaz.'); ayar.gorunenAd[r.kok] = ad; ayarKaydet(); sayfaKapat(); hesapla(); toast('Ad kaydedildi.'); };
    $('adKaydet').onclick = () => adYap($('yeniAd').value);
    $('st').querySelectorAll('[data-ad]').forEach(e => e.onclick = () => adYap(e.dataset.ad));
    ayirKur(r); girKur();
    $('mKapat').onclick = sayfaKapat;
  }

  // ---------- 2: Kontrol (LEO siparişi ↔ istek formları) ----------
  const KD = { DOGRU: ['Doğru', 'g'], FAZLA: ['', 'r'], EKSIK: ['', 'o'], SIPARISTE_YOK: ['Siparişte yok', 'r'], FORMDA_YOK: ['Formda yok', 'r'], BIRIM: ['Birim kontrol', 'p'], MIKTAR: ['Miktar okunamadı', 'r'] };
  const kEtiket = r => `<span class="ip i-${KD[r.durum][1]}">${r.durum === 'FAZLA' ? r.fark + ' fazla' : r.durum === 'EKSIK' ? -r.fark + ' eksik' : KD[r.durum][0]}</span>`;
  function ciz2() {
    const K = D.K;
    $('bdg2').textContent = K ? K.sorunlu : ''; $('bdg2').hidden = !(K && K.sorunlu);
    if (!K) { T[2].innerHTML = `<div class="lt">Kontrol</div><div class="bos">${D.form ? 'LEO siparişinin Excel çıktısını İstek formları sekmesinden yükle; burada formlarla karşılaştırılır.' : 'Önce istek formlarını, sonra LEO siparişini yükle.'}</div>`; return; }
    const dogru = K.satirlar.length - K.sorunlu;
    const L = K.satirlar.filter(r => D.kfiltre === 2 || (D.kfiltre === 0 ? r.durum !== 'DOGRU' : r.durum === 'DOGRU'));
    const seg = (i, ad, n, renk) => `<button data-v="${i}" class="${D.kfiltre === i ? 'on' : ''}">${ad} <b style="${renk}">${n}</b></button>`;
    T[2].innerHTML = `<div class="lt">Kontrol</div>
      <div class="sm" style="margin:-6px 4px 12px">${esc(D.sipDosya)} · ${D.sip.length} sipariş satırı</div>
      ${D.Q.length ? `<div class="gr" style="margin-bottom:12px;background:var(--oB)"><button class="cl tp" id="soruAc2" style="width:100%;background:none;color:var(--oT);text-align:left">${IC.help}<div class="f1"><div style="font-weight:600">${D.Q.length} benzer malzeme sorusu bekliyor</div><div style="font-size:13px">Cevaplamadan LEO'daki ad ile formdaki ad eşleşmez</div></div>${IC.chev}</button></div>` : ''}
      <div class="sg">${seg(0, 'Sorunlu', K.sorunlu, 'background:var(--red);color:#fff')}${seg(1, 'Doğru', dogru, 'background:var(--green);color:#fff')}${seg(2, 'Tümü', K.satirlar.length, 'background:var(--fill2)')}</div>
      <div class="gr" style="margin-top:12px">${L.map(r => { const i = K.satirlar.indexOf(r); return `<div class="cl tp" data-k="${i}"><div class="f1">${esc(r.ad)}<div class="sm">Sipariş ${r.siparis.length ? r.sToplam : '—'} · Formlar ${r.parcalar.length ? esc(miktarYaz(r)) : '—'}</div></div>${kEtiket(r)}${IC.chev}</div>`; }).join('') || '<div class="cl sm">Bu grupta malzeme yok</div>'}</div>`;
    T[2].querySelectorAll('.sg button').forEach(b => b.onclick = () => { D.kfiltre = +b.dataset.v; ciz2(); });
    T[2].querySelectorAll('[data-k]').forEach(e => e.onclick = () => kontrolDetay(K.satirlar[+e.dataset.k]));
    if ($('soruAc2')) $('soruAc2').onclick = soruGoster;
  }
  function kontrolDetay(r) {
    const ACK = { DOGRU: 'Siparişteki adet formlardaki toplamla aynı.', FAZLA: 'Siparişte formlardan ' + r.fark + ' fazla var.', EKSIK: 'Siparişte formlardan ' + (-r.fark) + ' eksik var.', SIPARISTE_YOK: 'Formlarda isteniyor ama LEO siparişinde yok. Siparişi açmayı unutmuş olabilirsin ya da LEO\'daki adı farklı; o zaman benzer malzeme sorularına bak.', FORMDA_YOK: 'LEO siparişinde var ama hiçbir formda yok.', MIKTAR: 'Formlardaki bazı miktarlar okunamadı (Excel’de sayı yerine yazı ya da boş). Toplam eksik olabilir; elle kontrol et.', BIRIM: 'Formlarda bu malzeme farklı birimlerle istenmiş; LEO siparişinde birim yok. Adedi elle kontrol et.' };
    sayfaAc(`<div style="display:flex;gap:8px;align-items:center">${kEtiket(r)}</div>
      <div style="font-weight:600;font-size:19px;margin-top:8px">${esc(r.ad)}</div>
      <div class="sm">${r.jd ? 'JD kodu ' + esc(r.jd) : r.parcalar.length ? 'Formda JD kodu yazılmamış' : ''}</div>
      <div class="sm" style="margin-top:4px">${ACK[r.durum]}</div>
      <div class="sha" style="margin-left:2px">LEO siparişi</div>
      <div class="gr">${r.siparis.map(x => `<div class="cl" style="font-size:15px"><div class="f1">${esc(x.ad)}${x.kod || x.jd ? '<div class="sm">' + [x.jd ? 'JD ' + esc(x.jd) : '', x.kod ? 'LEO kodu ' + esc(x.kod) : ''].filter(Boolean).join(' · ') + '</div>' : ''}</div><span>${x.miktar}</span></div>`).join('') || '<div class="cl sm">Siparişte yok</div>'}
      ${r.siparis.length > 1 ? `<div class="cl" style="font-weight:600"><span class="f1">Toplam</span><span>${r.sToplam}</span></div>` : ''}</div>
      <div class="sha" style="margin-left:2px">İstek formları</div>
      <div class="gr">${r.parcalar.map(p => `<div class="cl" style="font-size:15px"><div class="f1">${esc(p.bolum)}<div class="sm">${esc(p.ad)}</div></div>${parcaMiktar(p)}</div>`).join('') || '<div class="cl sm">Hiçbir formda yok</div>'}
      ${r.parcalar.length > 1 ? `<div class="cl" style="font-weight:600"><span class="f1">Toplam</span><span>${esc(miktarYaz(r))}</span></div>` : ''}</div>
      ${eklerHtml(r)}
      <button class="lb" id="kKapat" style="display:block;width:100%;margin-top:20px">Kapat</button>`);
    ayirKur(r); girKur();
    $('kKapat').onclick = sayfaKapat;
  }

  // ---------- Mail ile gönderme ----------
  const tarih = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear(); };
  const dosyaAdi = () => 'Birlesik_Liste_' + tarih() + '.xlsx';
  function excelDosyasi(B) {
    const satir = [['JD Kod', 'Malzeme adı', 'Toplam', 'Birim', 'Bölümler', 'Not']];
    B.satirlar.forEach(r => r.birimler.forEach(b => {
      const bol = r.parcalar.filter(p => p.birim === b.birim).map(p => p.bolum + ' ' + p.miktar).join(', ');
      const not = [r.okunamayan ? 'MİKTAR OKUNAMADI: ' + r.parcalar.filter(p => p.okunamadi).map(p => p.bolum + (p.miktarHam ? ' "' + p.miktarHam + '"' : ' boş')).join(', ') : '', r.formBirimleri ? 'Formlarda: ' + r.formBirimleri : '', r.yazilislar.length > 1 ? 'Formlarda: ' + r.yazilislar.join(' / ') : ''].filter(Boolean).join(' · ');
      satir.push([r.jd ? Number(r.jd) : 'Kodsuz', r.ad, b.toplam, b.birim, bol, not]);
    }));
    const ws = XLSX.utils.aoa_to_sheet(satir); ws['!cols'] = [10, 40, 10, 8, 50, 40].map(w => ({ wch: w }));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Birleşik liste');
    return new File([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], dosyaAdi(), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function gonderSayfasi(B) {
    const uyar = D.Q.length ? `<div class="sm" style="color:var(--oT);text-align:center;margin-bottom:12px">${D.Q.length} benzer malzeme sorusu cevaplanmadı; o malzemeler listede ayrı satırlarda.</div>` : '';
    sayfaAc(`<div style="font-size:17px;font-weight:600;text-align:center">Gönderilecek dosya</div><div class="sm" style="text-align:center;margin:4px 0 16px">Kontrol edip onayla</div>${uyar}
      <div class="gr"><div class="cl"><span class="xl">${IC.xls}</span><div class="f1" style="font-size:15px">${dosyaAdi()}<div class="sm">${B.satirlar.length} malzeme · ${B.kaynakSatir} form satırından</div></div></div></div>
      <button class="pb" id="mailAc">Mail'i aç</button><button class="lb" id="vazgec" style="display:block;width:100%;margin-top:16px">Vazgeç</button>`);
    $('vazgec').onclick = sayfaKapat;
    $('mailAc').onclick = () => {
      const f = [excelDosyasi(B)];
      if (navigator.canShare && navigator.canShare({ files: f })) {
        navigator.share({ files: f, title: 'Birleşik liste ' + tarih() }).then(sayfaKapat).catch(e => { if (e.name !== 'AbortError') toast('Paylaşım açılamadı.'); });
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(f[0]); a.download = f[0].name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        sayfaKapat(); toast('Bu cihaz paylaşımı desteklemiyor, dosya indirildi.');
      }
    };
  }

  // ---------- 2: Ayarlar ----------
  const AYAR = {
    ayni: { ad: 'Bağlanan malzemeler', aciklama: 'Hangi LEO kodunun ve formda kodsuz yazılan hangi adın hangi JD malzemesine ait olduğunu onayladın. Bunlar bir daha sorulmaz. Sil dersen bağ kopar; bir dahaki yüklemede yeniden sorulabilir.' },
    ayri: { ad: 'Ayrı sayılan malzemeler', aciklama: 'Benzese de farklı malzeme olduğunu söylediğin adlar. Bunlar bir daha sorulmaz. Sil dersen yeniden sorulabilir.' }
  };
  const adOku = k => (k.startsWith('K:') ? 'JD ' + k.slice(2) + ' · ' : k.startsWith('L:') ? 'LEO ' + k.slice(2) + ' · ' : '') + (ayar.adlar[k] || '');
  function ayniGruplar() {
    const M = new Map();
    for (const k in ayar.ayni) { const r = ayar.ayni[k]; M.set(r, (M.get(r) || [r]).concat(k)); }
    return [...M.entries()].map(([r, uyeler]) => ({ r, uyeler, ad: ayar.gorunenAd[r] || adOku(r) })).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  }
  const sayi = t => t === 'ayni' ? ayniGruplar().length : Object.keys(ayar.ayri).length;
  function ayarDegisti() { ayarKaydet(); hesapla(); }

  function ciz3() {
    T[3].innerHTML = `<div class="lt">Ayarlar</div>
      <div class="sha">Hatırlananlar</div>
      <div class="gr">${Object.keys(AYAR).map(t => `<div class="cl tp" data-ay="${t}" style="font-size:18px"><span class="f1">${AYAR[t].ad}</span><span class="sm" style="font-size:16px">${sayi(t)}</span>${IC.chev}</div>`).join('')}</div>
      <div class="sha">Sıfırlama</div>
      <div class="gr"><button class="cl tp" id="sifirla" style="width:100%;color:var(--red);justify-content:center;font-size:17px">Başlangıç ayarlarına dön</button></div>
      <div class="sm" style="margin:8px 16px">Aynı ve ayrı sayılan malzemeler ile seçtiğin adlar silinir; sorular baştan sorulur.</div>
      <div class="sm" style="text-align:center;margin:24px 0 8px">Sürüm ${SURUM}</div>`;
    T[3].querySelectorAll('[data-ay]').forEach(e => e.onclick = () => { D.ayarSayfa = e.dataset.ay; cizAyarDetay(); ayarIleri(); });
    $('sifirla').onclick = () => {
      if (!confirm('Hatırlanan bütün malzeme eşleşmeleri silinsin mi?')) return;
      ayar = SK.varsayilanAyar(); D.durum = { sonra: {} }; ayarDegisti(); toast('Başlangıç ayarlarına dönüldü.');
    };
  }

  function cizAyarDetay() {
    const t = D.ayarSayfa; if (!t) return;
    let govde = '', n = 0;
    if (t === 'ayni') {
      const G = ayniGruplar(); n = G.length;
      govde = G.map(g => `<div class="sha" style="margin:18px 4px 6px;font-size:15px;color:var(--t1)">${esc(g.ad)}</div><div class="gr">${g.uyeler.filter(k => !SK.kodlu(k)).map(k => `<div class="cl" style="font-size:15px"><span class="f1">${esc(adOku(k))}</span><button class="sil" data-k="${esc(k)}">Sil</button></div>`).join('')}</div>`).join('') || '<div class="gr"><div class="cl sm">Henüz yok.</div></div>';
    } else {
      const P = Object.keys(ayar.ayri); n = P.length;
      govde = '<div class="gr">' + (P.map(p => { const [a, b] = p.split('|'); return `<div class="cl" style="font-size:15px"><div class="f1">${esc(adOku(a))}<div class="sm">≠ ${esc(adOku(b))}</div></div><button class="sil" data-p="${esc(p)}">Sil</button></div>`; }).join('') || '<div class="cl sm">Henüz yok.</div>') + '</div>';
    }
    $('d3').innerHTML = `<div class="nb"><button class="bk" id="ayGeri"><span style="font-size:28px;line-height:20px">&#x2039;</span>Ayarlar</button>${AYAR[t].ad}</div>
      <div class="sm" style="margin:8px 4px 0">${AYAR[t].aciklama}</div>
      <div class="sha">${AYAR[t].ad} (${n})</div>${govde}`;
    $('ayGeri').onclick = () => { ayarGeri(); ciz3(); };
    $('d3').querySelectorAll('[data-k]').forEach(e => e.onclick = () => { if (confirm('"' + adOku(e.dataset.k) + '" bu gruptan ayrılsın mı?')) { SK.ayir(ayar, e.dataset.k, false); ayarDegisti(); toast('Silindi.'); } });
    $('d3').querySelectorAll('[data-p]').forEach(e => e.onclick = () => { if (confirm('Bu çift silinsin mi? Yeniden sorulabilir.')) { delete ayar.ayri[e.dataset.p]; ayarDegisti(); toast('Silindi.'); } });
  }

  cizHepsi();

  // Otomatik güncelleme: yeni sürüm yayınlanınca uygulama kendini bir kez yeniler.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const vardi = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => { });
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi && !D.form) location.reload(); });
  }
})();
