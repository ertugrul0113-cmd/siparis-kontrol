// Sipariş kontrol: istek formlarını okuma ve malzeme adına göre birleştirme mantığı.
// Arayüzden bağımsızdır; tarayıcıda window.SK, Node'da module.exports olarak kullanılır.
(function (root) {
  'use strict';

  const BIRIM = {
    AD: 'AD', ADET: 'AD', ADT: 'AD', PK: 'PK', PKT: 'PK', PAKET: 'PK', PAK: 'PK',
    TP: 'TP', TOP: 'TP', CF: 'CF', CIFT: 'CF',
    KOLI: 'KOLİ', KL: 'KOLİ', KU: 'KU', KUTU: 'KU', KG: 'KG', BD: 'BD', LT: 'LT'
  };

  const up = s => String(s == null ? '' : s).toLocaleUpperCase('tr-TR').trim();
  // Türkçe harfler karşılaştırmada düz harf sayılır (İ=I, Ş=S, Ğ=G, Ü=U, Ö=O, Ç=C): İngilizce klavyeyle yazılmış "IDARI BINA" = "İDARİ BİNA".
  const duz = s => up(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const sik = s => duz(s).replace(/[^A-Z0-9+]/g, '');
  const birim = s => { const u = duz(s).replace(/[^A-Z]/g, ''); return BIRIM[u] || u; };

  function kod(v) {
    const s = String(v == null ? '' : v).trim().replace(/\.0+$/, '');
    return /^\d{1,8}$/.test(s) ? String(parseInt(s, 10)) : '';
  }
  function sayi(v) {
    if (typeof v === 'number') return v;
    const s = String(v == null ? '' : v).trim().replace(',', '.');
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  }

  // ---------- İstek formları ----------
  function basliktaMi(satir) {
    const t = satir.map(sik).join('|');
    return t.includes('MIKTAR') && (t.includes('MALZEMENUMARASI') || t.includes('JDADVERS'));
  }
  function sutunBul(a, b) {
    const s = {};
    const n = Math.max(a.length, (b || []).length);
    for (let i = 0; i < n; i++) {
      const t = sik(a[i]) + sik(b ? b[i] : '');
      if (s.jd == null && (t.includes('JDADVERS') || (t.includes('MALZEMENUMARASI') && !t.includes('LEO')))) s.jd = i;
      else if (s.leo == null && t.includes('LEO')) s.leo = i;
      else if (s.ad == null && t.includes('TANIM')) s.ad = i;
      else if (s.birim == null && t.includes('BIRIM')) s.birim = i;
      else if (s.miktar == null && t.includes('MIKTAR')) s.miktar = i;
      else if (s.bolum == null && t.includes('BOLUM')) s.bolum = i;
      else if (s.aciklama == null && t.includes('ACIKLAMA')) s.aciklama = i;
    }
    return s;
  }

  function formlariOku(satirlar) {
    const formlar = [];
    let s = null, f = null;
    for (let r = 0; r < satirlar.length; r++) {
      const row = satirlar[r] || [];
      const metin = row.map(sik).join('|');
      if (basliktaMi(row)) {
        const sonraki = satirlar[r + 1] || [];
        const devam = sonraki.some(c => sik(c)) && !sonraki.some(c => !isNaN(sayi(c)) && sik(c));
        s = sutunBul(row, devam ? sonraki : null);
        if (devam) r++;
        f = { no: formlar.length + 1, satir: r + 1, kalemler: [] };
        formlar.push(f);
        continue;
      }
      if (!f) continue;
      if (metin.includes('TALEBIYAPAN') || metin.includes('MALZEMEISTEKFORMU')) { f = null; continue; }
      const al = i => (i == null ? '' : row[i]);
      const ad = String(al(s.ad) || '').trim();
      const m = sayi(al(s.miktar));
      const jd = kod(al(s.jd)), leo = kod(al(s.leo));
      if (!ad && !jd && !leo && isNaN(m)) continue;
      f.kalemler.push({
        kod: jd || leo, ad, miktar: isNaN(m) ? 0 : m, birim: birim(al(s.birim)), birimHam: String(al(s.birim) || '').trim(),
        bolumHam: String(al(s.bolum) || '').trim(), aciklama: String(al(s.aciklama) || '').trim(), satir: r + 1
      });
    }
    return formlar.filter(x => x.kalemler.length);
  }

  const OLCU = new Set(['KG', 'GR', 'LT', 'ML', 'CM', 'MM', 'MT', 'AD', 'PK', 'TP', 'LU', 'LI', 'CC']);
  // ---------- Ad benzerliği ----------
  function ikili(s) { const t = sik(s), b = new Map(); for (let i = 0; i < t.length - 1; i++) { const x = t.substr(i, 2); b.set(x, (b.get(x) || 0) + 1); } return b; }
  function benzerlik(a, b) {
    const A = ikili(a), B = ikili(b); let o = 0, na = 0, nb = 0;
    A.forEach((v, k) => { na += v; if (B.has(k)) o += Math.min(v, B.get(k)); });
    B.forEach(v => { nb += v; });
    if (!(na + nb)) return 0;
    // Ana kelime (ör. marka) ortak değilse benzer sayma: "Pril deterjanı" ile "Fairy deterjanı" eşleşmesin.
    // Kelime: harf içeren, en az 2 harfli parça; ölçü birimleri (KG, LT…) kelime sayılmaz ("Su 0,5 lt" → SU).
    const kel = s => duz(s).split(/[^A-Z0-9]+/).filter(w => w.length >= 2 && /[A-Z]/.test(w) && !OLCU.has(w));
    const ka = kel(a), kb = kel(b);
    if (!ka.length || !kb.length || !(kb.includes(ka[0]) || ka.includes(kb[0]))) return 0;
    return (2 * o) / (na + nb);
  }

  // ---------- Adla birleştirme ----------
  // Malzemeler kodla değil adla birleştirilir (kodlar formlarda güvenilir yazılmıyor).
  // Anahtar: büyük harf, Türkçe harf farkı, boşluk ve noktalama yok sayılır ("Çaykur çay 1kg" = "ÇAYKUR ÇAY 1 KG").
  const adAnahtar = ad => sik(ad);
  // Addaki sayılar (1 KG, 100'LÜK, 5 LT). Sayıları farklı iki ad asla aynı sayılmaz.
  const sayilar = ad => (duz(ad).match(/\d+(?:[.,]\d+)?/g) || []).map(x => String(Number(x.replace(',', '.')))).sort().join(' ');
  const siraliAd = ad => duz(ad).split(/[^A-Z0-9]+/).filter(Boolean).sort().join(' ');
  const ESIK = 0.43;

  // İki adın benzerliği (0-1). Sayılar farklıysa ya da ana kelime (marka) ortak değilse 0.
  function benzerAd(a, b) {
    const sa = sayilar(a), sb = sayilar(b);
    if (sa && sb && sa !== sb) return 0;
    const p = benzerlik(a, b);
    // Kelime sırası farklı yazılmışsa ("Çay Çaykur" / "Çaykur Çay") sıralı haliyle de bakılır;
    // ama ana kelime kontrolü sırasız haliyle geçmiş olmalı (yoksa "Pril deterjanı" / "Fairy deterjanı" eşleşir).
    return p ? Math.max(p, benzerlik(siraliAd(a), siraliAd(b))) : 0;
  }

  const cift = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  // Hatırlanan aynılık: ayar.ayni[anahtar] = grubun kök anahtarı (düz tutulur, zincir yok).
  const kok = (ayar, k) => ayar.ayni[k] || k;

  // Form satırlarını adına göre gruplar. Her grup: kök, anahtarlar, satırlar.
  function gruplar(formlar, ayar) {
    const G = new Map();
    for (const f of formlar) {
      const dolu = f.kalemler.find(k => k.bolumHam);
      for (const k of f.kalemler) {
        const ad = k.ad || (k.kod ? 'Kod ' + k.kod : '');
        if (!ad) continue;
        const a = adAnahtar(ad);
        if (!a) continue;
        const r = kok(ayar, a);
        const g = G.get(r) || { kok: r, anahtarlar: new Map(), satirlar: [] };
        if (!g.anahtarlar.has(a)) g.anahtarlar.set(a, ad);
        g.satirlar.push({ ad, anahtar: a, miktar: k.miktar, birim: k.birim, birimHam: k.birimHam, bolum: k.bolumHam || (dolu && dolu.bolumHam) || 'Form ' + f.no, form: f.no });
        G.set(r, g);
      }
    }
    return [...G.values()];
  }

  // İki grup daha önce "ayrı" denmiş mi?
  function ayriMi(ayar, g1, g2) {
    const k1 = [g1.kok, ...g1.anahtarlar.keys()], k2 = [g2.kok, ...g2.anahtarlar.keys()];
    for (const a of k1) for (const b of k2) if (ayar.ayri[cift(a, b)]) return true;
    return false;
  }

  // "Bunlar aynı mı?" soruları. Her soru: bir grup + ona benzeyen gruplar (benzerliği yüksekten düşüğe).
  function sorular(G, ayar, durum) {
    durum = durum || { sonra: {} };
    const adlar = g => [...g.anahtarlar.values()];
    const ciftler = [];
    for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
      const x = G[i], y = G[j];
      if (durum.sonra[cift(x.kok, y.kok)]) continue;
      let p = 0;
      for (const a of adlar(x)) for (const b of adlar(y)) p = Math.max(p, benzerAd(a, b));
      if (p < ESIK || ayriMi(ayar, x, y)) continue;
      ciftler.push({ x, y, p });
    }
    ciftler.sort((a, b) => b.p - a.p);
    const kullanildi = new Set(), Q = [];
    for (const c of ciftler) {
      const id = cift(c.x.kok, c.y.kok);
      if (kullanildi.has(id)) continue;
      const merkez = c.x, adaylar = [];
      for (const d of ciftler) {
        const did = cift(d.x.kok, d.y.kok);
        if (kullanildi.has(did)) continue;
        const o = d.x === merkez ? d.y : d.y === merkez ? d.x : null;
        if (!o) continue;
        kullanildi.add(did); adaylar.push({ grup: o, puan: d.p });
      }
      Q.push({ merkez, adaylar });
    }
    return Q;
  }

  // Grupları birleştirir ve kalıcı olarak hatırlar.
  function ayniYap(ayar, merkez, digerleri) {
    const r = merkez.kok;
    for (const [a, ad] of merkez.anahtarlar) { ayar.adlar[a] = ayar.adlar[a] || ad; if (a !== r) ayar.ayni[a] = r; }
    for (const g of digerleri) {
      const eski = g.kok;
      for (const k in ayar.ayni) if (ayar.ayni[k] === eski) ayar.ayni[k] = r;
      if (eski !== r) ayar.ayni[eski] = r;
      for (const [a, ad] of g.anahtarlar) { ayar.adlar[a] = ayar.adlar[a] || ad; if (a !== r) ayar.ayni[a] = r; }
      if (ayar.gorunenAd[eski] && !ayar.gorunenAd[r]) ayar.gorunenAd[r] = ayar.gorunenAd[eski];
      delete ayar.gorunenAd[eski];
    }
  }
  // Gruplar ayrı malzemedir; bir daha sorulmaz.
  function ayriYap(ayar, g1, g2) {
    for (const [a, ad] of g1.anahtarlar) ayar.adlar[a] = ayar.adlar[a] || ad;
    for (const [b, ad] of g2.anahtarlar) ayar.adlar[b] = ayar.adlar[b] || ad;
    for (const a of g1.anahtarlar.keys()) for (const b of g2.anahtarlar.keys()) ayar.ayri[cift(a, b)] = true;
  }
  // Bir yazılışı grubundan çıkarır. hatirla=true ise grupla ayrı olduğu da hatırlanır (bir daha sorulmaz).
  function ayir(ayar, a, hatirla) {
    const r = kok(ayar, a);
    const uyeler = Object.keys(ayar.ayni).filter(k => ayar.ayni[k] === r);
    let kalan = r;
    if (a === r) {
      if (!uyeler.length) return;
      kalan = uyeler[0];
      delete ayar.ayni[kalan];
      uyeler.slice(1).forEach(k => { ayar.ayni[k] = kalan; });
      if (ayar.gorunenAd[r]) { ayar.gorunenAd[kalan] = ayar.gorunenAd[r]; delete ayar.gorunenAd[r]; }
    } else delete ayar.ayni[a];
    if (hatirla) ayar.ayri[cift(a, kalan)] = true;
  }

  // Birleşik liste satırları.
  function liste(G, ayar) {
    const satirlar = G.map(g => {
      const say = new Map();
      g.satirlar.forEach(s => say.set(s.ad, (say.get(s.ad) || 0) + 1));
      const enCok = [...say.entries()].sort((a, b) => b[1] - a[1])[0][0];
      const B = new Map();
      g.satirlar.forEach(s => B.set(s.birim, (B.get(s.birim) || 0) + s.miktar));
      const birimler = [...B.entries()].map(([birim, toplam]) => ({ birim, toplam })).sort((a, b) => b.toplam - a.toplam);
      return {
        kok: g.kok, ad: ayar.gorunenAd[g.kok] || enCok, yazilislar: [...g.anahtarlar.values()], anahtarlar: [...g.anahtarlar.keys()],
        birimler, karisik: birimler.length > 1, toplam: birimler.reduce((t, b) => t + b.toplam, 0),
        parcalar: g.satirlar.map(s => ({ bolum: s.bolum, miktar: s.miktar, birim: s.birim, ad: s.ad }))
      };
    }).sort((a, b) => (b.toplam - a.toplam) || a.ad.localeCompare(b.ad, 'tr'));
    const kaynak = G.reduce((t, g) => t + g.satirlar.length, 0);
    const toplam = G.reduce((t, g) => t + g.satirlar.reduce((u, s) => u + s.miktar, 0), 0);
    return { satirlar, kaynakSatir: kaynak, toplam, kontrol: satirlar.reduce((t, x) => t + x.toplam, 0) };
  }

  // CSV dosyasının harflerini çözer: önce UTF-8, olmazsa Türkçe Windows (1254). UTF-16 ise dokunmaz (null).
  function csvMetni(buf) {
    const b = new Uint8Array(buf);
    if ((b[0] === 0xFF && b[1] === 0xFE) || (b[0] === 0xFE && b[1] === 0xFF)) return null;
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1254').decode(b); }
  }

  const varsayilanAyar = () => ({ ayni: {}, ayri: {}, gorunenAd: {}, adlar: {} });

  const SK = { formlariOku, gruplar, sorular, ayniYap, ayriYap, ayir, liste, benzerAd, adAnahtar, kok, varsayilanAyar, csvMetni, benzerlik, sik, birim };
  if (typeof module !== 'undefined' && module.exports) module.exports = SK; else root.SK = SK;
})(typeof window !== 'undefined' ? window : globalThis);
