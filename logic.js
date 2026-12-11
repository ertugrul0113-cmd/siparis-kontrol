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

  // Miktar hücresi: düz sayı, "400 ADET", "400 AD.", "1.000" (binlik), "400,00", "1.000,5", "2,5 KG".
  // Okunamazsa ya da boşsa okunamadi=true döner; miktar sessizce 0 sayılmaz, ekranda uyarı çıkar.
  function miktarOku(v) {
    if (typeof v === 'number') return { m: v, birim: '', okunamadi: false };
    const ham = String(v == null ? '' : v).trim();
    const x = ham.match(/^(\d[\d.,\s]*?)\s*([A-Za-zÇĞİÖŞÜçğıöşü][A-Za-zÇĞİÖŞÜçğıöşü.\s]*)?$/);
    if (!x) return { m: 0, birim: '', okunamadi: true };
    let n = x[1].replace(/\s/g, '');
    if (n.includes('.') && n.includes(',')) n = n.replace(/\./g, '').replace(',', '.');
    else if (n.includes(',')) n = /^\d+,\d+$/.test(n) ? n.replace(',', '.') : '';
    else if (/^\d{1,3}(\.\d{3})+$/.test(n)) n = n.replace(/\./g, '');
    if (!/^\d+(\.\d+)?$/.test(n)) return { m: 0, birim: '', okunamadi: true };
    return { m: Number(n), birim: x[2] ? birim(x[2]) : '', okunamadi: false };
  }

  // ---------- İstek formları ----------
  // Başlık satırı: bir hücrede malzeme sütunu (JD ADVERS, Malzeme Numarası/No/Kodu, Tanım, Malzeme Adı)
  // ve bir hücrede miktar sütunu (Miktar…, Adet, Adedi) olmalı. İki satıra bölünmüş başlık da olur.
  const MALZ = /JDADVERS|MALZEMENUMARASI|MALZEMENO|MALZEMEKODU|STOKKODU|STOKNO|TANIM|MALZEMEADI|MALZEMECINSI|URUNADI/;
  const MIK = t => t.includes('MIKTAR') || t === 'ADET' || t === 'ADEDI' || t === 'ADETI';
  const birlestir = (a, b) => { const n = Math.max(a.length, (b || []).length), r = []; for (let i = 0; i < n; i++) r.push(sik(a[i]) + sik(b ? b[i] : '')); return r; };
  function basliktaMi(satir, sonraki) {
    const tek = satir.map(sik);
    if (tek.some(t => MALZ.test(t)) && tek.some(MIK)) return 1;
    if (!sonraki) return 0;
    // Başlık sonraki satırda tek başına tamsa bu satır başlık değildir (ör. "MALZEME İSTEK FORMU" yazısı).
    const st = sonraki.map(sik);
    if (st.some(t => MALZ.test(t)) && st.some(MIK)) return 0;
    if (tek.filter(Boolean).length < 2 || tek.some(t => t.includes('ISTEKFORMU'))) return 0;
    const ik = birlestir(satir, sonraki);
    return tek.some(Boolean) && ik.some(t => MALZ.test(t)) && ik.some(MIK) && !sonraki.some(c => typeof c === 'number') ? 2 : 0;
  }
  function sutunBul(a, b) {
    const s = {};
    birlestir(a, b).forEach((t, i) => {
      if (!t) return;
      if (s.jd == null && (t.includes('JDADVERS') || (/MALZEMENUMARASI|MALZEMENO|MALZEMEKODU|STOKKODU|STOKNO/.test(t) && !t.includes('LEO')))) s.jd = i;
      else if (s.leo == null && t.includes('LEO')) s.leo = i;
      else if (s.ad == null && /TANIM|MALZEMEADI|MALZEMECINSI|URUNADI/.test(t)) s.ad = i;
      else if (s.birim == null && t.includes('BIRIM')) s.birim = i;
      else if (s.miktar == null && MIK(t)) s.miktar = i;
      else if (s.bolum == null && t.includes('BOLUM')) s.bolum = i;
      else if (s.aciklama == null && t.includes('ACIKLAMA')) s.aciklama = i;
    });
    return s;
  }
  // Başlığın üstündeki satırlarda "Bölüm: X" / "Bölümü | X" yazıyorsa bölüm adı odur.
  function ustBolum(satirlar, r, bas) {
    for (let i = r - 1; i >= Math.max(bas, r - 8); i--) {
      const row = satirlar[i] || [];
      if (row.sayfaSonu || basliktaMi(row)) break;
      for (let j = 0; j < row.length; j++) {
        const h = String(row[j] == null ? '' : row[j]).trim();
        if (!sik(h).includes('BOLUM')) continue;
        const iki = h.split(/[:：]/);
        if (iki.length > 1 && iki.slice(1).join(':').trim()) return iki.slice(1).join(':').trim();
        for (let k = j + 1; k < row.length; k++) { const v = String(row[k] == null ? '' : row[k]).trim(); if (v) return v; }
      }
    }
    return '';
  }
  const sayfaAdiAnlamli = n => n && !/^(SAYFA|SHEET|TABLO|PAGE)\d*$/.test(sik(n));

  function formlariOku(satirlar) {
    const formlar = [];
    let s = null, f = null, sonBit = 0;
    for (let r = 0; r < satirlar.length; r++) {
      const row = satirlar[r] || [];
      const metin = row.map(sik).join('|');
      const bt = basliktaMi(row, satirlar[r + 1]);
      if (bt) {
        const sonraki = satirlar[r + 1] || [];
        const devam = bt === 2 || (sonraki.some(c => sik(c)) && !sonraki.some(c => !isNaN(sayi(c)) && sik(c)));
        s = sutunBul(row, devam ? sonraki : null);
        const ust = ustBolum(satirlar, r, sonBit), basSatir = row.satirNo || r + 1;
        if (devam) r++;
        f = { no: formlar.length + 1, satir: basSatir, kalemler: [], sayfa: row.sayfa || '', bolumUst: ust };
        formlar.push(f);
        continue;
      }
      if (!row.length && satirlar[r] && satirlar[r].sayfaSonu) { f = null; sonBit = r; continue; }
      if (!f) continue;
      if (metin.includes('TALEBIYAPAN') || metin.includes('MALZEMEISTEKFORMU')) { f = null; sonBit = r; continue; }
      const al = i => (i == null ? '' : row[i]);
      const ad = String(al(s.ad) || '').trim();
      let ho = al(s.miktar), mo = miktarOku(ho);
      const jd = kod(al(s.jd)), leo = kod(al(s.leo));
      let bh = String(al(s.birim) == null ? '' : al(s.birim)).trim();
      // 0.17 (kullanıcının gerçek dosyası, YRD İŞLETMELER): Miktar ve Birim sütunları yer değiştirmiş yazılmış olabilir
      // (Birim'de "400", Miktar'da "Adet"). Miktar okunamıyor, Birim hücresi sadece sayıysa ve Miktar'da sayı yoksa yer değiştirilir.
      let yerDegisti = false;
      const hoY = String(ho == null ? '' : ho).trim();
      if (mo.okunamadi && hoY && !/\d/.test(hoY) && /^\d[\d.,]*$/.test(bh)) {
        const mb = miktarOku(bh);
        if (!mb.okunamadi) { mo = mb; ho = bh; bh = hoY; yerDegisti = true; }
      }
      if (!ad && !jd && !leo && mo.okunamadi) continue;
      f.kalemler.push({
        kod: jd, jd, leo, ad, miktar: mo.m, okunamadi: mo.okunamadi, miktarHam: String(ho == null ? '' : ho).trim(),
        birim: bh ? birim(bh) : mo.birim, birimHam: bh || mo.birim, yerDegisti,
        bolumHam: String(al(s.bolum) || '').trim(), aciklama: String(al(s.aciklama) || '').trim(), satir: row.satirNo || r + 1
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
  // Addaki sayılar (1 KG, 100'LÜK, 5 LT). Sayıları çelişen iki ad asla aynı sayılmaz.
  const sayilar = ad => (duz(ad).match(/\d+(?:[.,]\d+)?/g) || []).map(x => String(Number(x.replace(',', '.')))).sort().join(' ');
  const siraliAd = ad => duz(ad).split(/[^A-Z0-9]+/).filter(Boolean).sort().join(' ');
  const ESIK = 0.43;

  // Birinin sayıları ötekinde de var mı? ("A4" ⊂ "A4 80 GR" olur; "1 KG" / "5 KG" olmaz.)
  const altKume = (x, y) => { const Y = y.split(' ').filter(Boolean); return x.split(' ').filter(Boolean).every(n => { const i = Y.indexOf(n); if (i < 0) return false; Y.splice(i, 1); return true; }); };
  // İki adın benzerliği (0-1). Sayılar çelişiyorsa ya da ana kelime (marka) ortak değilse 0.
  // LEO'daki ad formdakinden fazla bilgi içerebilir ("FOTOKOPİ KAĞIDI A4 80 GR"); bu çelişki sayılmaz.
  function benzerAd(a, b) {
    const sa = sayilar(a), sb = sayilar(b);
    if (!altKume(sa, sb) && !altKume(sb, sa)) return 0;
    const p = benzerlik(a, b);
    // Kelime sırası farklı yazılmışsa ("Çay Çaykur" / "Çaykur Çay") sıralı haliyle de bakılır;
    // ama ana kelime kontrolü sırasız haliyle geçmiş olmalı (yoksa "Pril deterjanı" / "Fairy deterjanı" eşleşir).
    return p ? Math.max(p, benzerlik(siraliAd(a), siraliAd(b))) : 0;
  }

  const cift = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  // Hatırlanan aynılık: ayar.ayni[anahtar] = grubun kök anahtarı (düz tutulur, zincir yok).
  const kok = (ayar, k) => ayar.ayni[k] || k;

  // Satırları gruplar. Her grup: kök, anahtarlar (anahtar → ad), satırlar.
  // 0.10 (kullanıcı kararı): formlarda sadece JD ADVERS kodu esas; aynı JD kodu = aynı malzeme (anahtar "K:kod").
  // JD kodu boş form satırı adıyla gruplanır (anahtar = ad). LEO siparişinin kodu LEO programının kodudur, JD'den
  // farklıdır: anahtar "L:kod"; hangi JD malzemesine ait olduğu bir kez sorulur, sonra koddan hatırlanır.
  // Satırın tarafı: 'f' = istek formu, 's' = LEO siparişi.
  const kodlu = k => String(k).startsWith('K:');
  // Bölüm adı: satırın Bölüm hücresi → formda dolu ilk Bölüm hücresi → başlığın üstündeki "Bölüm: X" → sayfa adı → "Form N".
  function formBolumu(f, k) {
    const dolu = f.kalemler.find(x => x.bolumHam);
    return (k && k.bolumHam) || (dolu && dolu.bolumHam) || f.bolumUst || (sayfaAdiAnlamli(f.sayfa) ? f.sayfa : '') || 'Form ' + f.no;
  }
  function gruplar(formlar, ayar, siparis) {
    const G = new Map();
    const koy = (a, ad, satir) => {
      if (!a) return;
      const r = kok(ayar, a);
      const g = G.get(r) || { kok: r, anahtarlar: new Map(), satirlar: [] };
      if (!g.anahtarlar.has(a)) g.anahtarlar.set(a, ad);
      g.satirlar.push(Object.assign({ ad, anahtar: a }, satir));
      G.set(r, g);
    };
    for (const f of formlar || []) {
      for (const k of f.kalemler) {
        const jd = 'jd' in k ? k.jd : k.kod;
        const ad = k.ad || (jd ? 'JD ' + jd : '');
        if (ad) koy(jd ? 'K:' + jd : adAnahtar(ad), ad, { taraf: 'f', jd: jd || '', okunamadi: !!k.okunamadi, miktarHam: k.miktarHam || '', miktar: k.miktar, birim: k.birim, birimHam: k.birimHam, bolum: formBolumu(f, k), form: f.no, satir: k.satir, elle: !!k.elle, yerDegisti: !!k.yerDegisti, kodEski: k.kodEski || '' });
      }
    }
    for (const k of siparis || []) koy(k.jd ? 'K:' + k.jd : k.kod ? 'L:' + k.kod : adAnahtar(k.ad), k.ad, { taraf: 's', miktar: k.miktar, birim: '', bolum: 'LEO siparişi', kod: k.kod, jd: k.jd || '', birimHam: k.birimHam || '' });
    // Kodsuz satır ya da LEO satırının adı, tek bir JD malzemesinin adıyla harfi harfine aynıysa
    // (büyük-küçük harf, boşluk, Türkçe harf farkı hariç) sormadan o malzemeye bağlanır ("Ayır" denmediyse).
    // 0.18 (kullanıcı kararı): JD malzemesinin LEO'daki adı da sayılır (kodsuz form satırı = LEO'daki ad). İki LEO satırı
    // birbirine bağlanmaz. Böyle bağlananlar h.otomatik'te tutulur; kullanıcıya "aynı kabul ettim, haberin olsun" denir.
    const hepsi = [...G.values()], jdGrup = hepsi.filter(grupKodlu);
    for (const g of hepsi) {
      if (grupKodlu(g)) continue;
      const adlar = new Set(g.satirlar.map(x => adAnahtar(x.ad))), gLeo = sadeceSiparis(g);
      const aday = jdGrup.filter(h => h.satirlar.some(x => (x.taraf === 'f' || !gLeo) && adlar.has(adAnahtar(x.ad))));
      if (aday.length !== 1 || ayriMi(ayar, g, aday[0])) continue;
      const h = aday[0];
      for (const [a, ad] of g.anahtarlar) if (!h.anahtarlar.has(a)) h.anahtarlar.set(a, ad);
      h.otomatik = (h.otomatik || []).concat([...g.anahtarlar.entries()].map(([anahtar, ad]) => ({
        anahtar, ad, leo: gLeo, bolum: [...new Set(g.satirlar.map(x => x.bolum))].join(', ')
      })));
      h.satirlar.push(...g.satirlar);
      G.delete(g.kok);
    }
    return [...G.values()];
  }
  const sadeceSiparis = g => g.satirlar.every(x => x.taraf === 's');
  const grupKodlu = g => kodlu(g.kok) || [...g.anahtarlar.keys()].some(kodlu);

  // İki grup daha önce "ayrı" denmiş mi?
  function ayriMi(ayar, g1, g2) {
    const k1 = [g1.kok, ...g1.anahtarlar.keys()], k2 = [g2.kok, ...g2.anahtarlar.keys()];
    for (const a of k1) for (const b of k2) if (ayar.ayri[cift(a, b)]) return true;
    return false;
  }

  // "Bunlar aynı mı?" soruları. Her soru: bir grup + ona benzeyen gruplar (benzerliği yüksekten düşüğe).
  function sorular(G, ayar, durum) {
    durum = durum || { sonra: {} };
    const adlar = g => [...new Set(g.satirlar.map(x => x.ad))];
    const ciftler = [];
    for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
      const x = G[i], y = G[j];
      if (durum.sonra[cift(x.kok, y.kok)]) continue;
      // LEO'daki iki ayrı ürün adı birbiriyle eşleştirilmez; LEO'da her ad zaten ayrı üründür.
      if (sadeceSiparis(x) && sadeceSiparis(y)) continue;
      // Farklı JD kodlu iki malzeme hiç sorulmaz: kodu farklıysa ürün farklıdır.
      if (grupKodlu(x) && grupKodlu(y)) continue;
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

  // Grupları birleştirir ve kalıcı olarak hatırlar. JD kodlu grup varsa kök odur.
  // İki farklı JD kodu birleştirilmez (false döner).
  function ayniYap(ayar, merkez, digerleri) {
    const hepsi = [merkez].concat(digerleri);
    const kokler = [...new Set(hepsi.map(g => kok(ayar, g.kok)))];
    const jdKok = kokler.filter(kodlu);
    if (jdKok.length > 1) return false;
    const r = jdKok[0] || kokler[0];
    for (const g of hepsi) {
      for (const [a, ad] of g.anahtarlar) ayar.adlar[a] = ayar.adlar[a] || ad;
      const eski = kok(ayar, g.kok);
      if (eski !== r) {
        for (const k in ayar.ayni) if (ayar.ayni[k] === eski) ayar.ayni[k] = r;
        ayar.ayni[eski] = r;
        if (ayar.gorunenAd[eski] && !ayar.gorunenAd[r]) ayar.gorunenAd[r] = ayar.gorunenAd[eski];
        delete ayar.gorunenAd[eski];
      }
      for (const a of g.anahtarlar.keys()) if (a !== r) ayar.ayni[a] = r;
    }
    return true;
  }
  // Gruplar ayrı malzemedir; bir daha sorulmaz.
  function ayriYap(ayar, g1, g2) {
    for (const [a, ad] of g1.anahtarlar) ayar.adlar[a] = ayar.adlar[a] || ad;
    for (const [b, ad] of g2.anahtarlar) ayar.adlar[b] = ayar.adlar[b] || ad;
    for (const a of g1.anahtarlar.keys()) for (const b of g2.anahtarlar.keys()) ayar.ayri[cift(a, b)] = true;
  }
  // Bir yazılışı grubundan çıkarır. hatirla=true ise grupla ayrı olduğu da hatırlanır (bir daha sorulmaz).
  // grupKok: yazılışın şu an göründüğü grup (aynı ad yüzünden kendiliğinden bağlananlar için gerekir).
  function ayir(ayar, a, hatirla, grupKok) {
    const r = kok(ayar, a);
    const uyeler = Object.keys(ayar.ayni).filter(k => ayar.ayni[k] === r);
    let kalan = r;
    if (a === r) {
      if (!uyeler.length) { if (hatirla && grupKok && grupKok !== a) ayar.ayri[cift(a, grupKok)] = true; return; }
      kalan = uyeler[0];
      delete ayar.ayni[kalan];
      uyeler.slice(1).forEach(k => { ayar.ayni[k] = kalan; });
      if (ayar.gorunenAd[r]) { ayar.gorunenAd[kalan] = ayar.gorunenAd[r]; delete ayar.gorunenAd[r]; }
    } else delete ayar.ayni[a];
    if (hatirla) ayar.ayri[cift(a, kalan)] = true;
  }

  // Bir grubun özeti: listede görünen ad, form miktarları (birim birim), sipariş miktarı.
  function ozet(g, ayar) {
    const f = g.satirlar.filter(x => x.taraf === 'f'), s = g.satirlar.filter(x => x.taraf === 's');
    const say = new Map();
    (f.length ? f : s).forEach(x => say.set(x.ad, (say.get(x.ad) || 0) + 1));
    const enCok = [...say.entries()].sort((a, b) => b[1] - a[1])[0][0];
    // LEO'daki ad resmi addır: siparişte geçiyorsa listede o görünür (kullanıcı kendisi ad seçmediyse).
    const leoAd = s.length ? s[0].ad : '';
    const B = new Map();
    f.forEach(x => B.set(x.birim, (B.get(x.birim) || 0) + x.miktar));
    // Kullanıcı kuralı (10.11.2026, 0.11'de geri getirildi): bütün birimler adet sayılır, çevirme yapılmaz,
    // doğrudan toplanır (5 AD + 5 TP + 5 KOLİ = 15 AD). Formlardaki birim dökümü sadece bilgi için tutulur.
    const dokum = [...B.entries()].map(([birim, toplam]) => ({ birim, toplam })).sort((a, b) => b.toplam - a.toplam);
    const hepsi = dokum.reduce((t, b) => t + b.toplam, 0);
    const birimler = dokum.length > 1 ? [{ birim: 'AD', toplam: hepsi }] : dokum;
    const formBirimleri = dokum.length > 1 ? dokum.map(b => b.toplam + (b.birim ? ' ' + b.birim : ' (birimsiz)')).join(' + ') : '';
    const yaz = new Map(); f.forEach(x => { const k = adAnahtar(x.ad); if (!yaz.has(k)) yaz.set(k, x.ad); });
    return {
      kok: g.kok, jd: kodlu(g.kok) ? g.kok.slice(2) : '', ad: ayar.gorunenAd[g.kok] || leoAd || enCok, leoAd, yazilislar: [...yaz.values()], anahtarlar: [...g.anahtarlar.keys()],
      // Bu malzemeye sonradan bağlanan kodsuz adlar / LEO kodları ("Ayır" ile ayrılabilir).
      ekler: [...g.anahtarlar.entries()].filter(([k]) => k !== g.kok).map(([anahtar, ad]) => ({ anahtar, ad })),
      // Adı birebir aynı olduğu için sormadan bağlananlar (kullanıcıya bildirilir).
      otomatik: g.otomatik || [],
      birimler, formBirimleri, karisik: false, toplam: birimler.reduce((t, b) => t + b.toplam, 0),
      parcalar: f.map(x => ({ bolum: x.bolum, miktar: x.miktar, birim: x.birim, ad: x.ad, okunamadi: x.okunamadi, miktarHam: x.miktarHam, form: x.form, satir: x.satir, elle: x.elle, yerDegisti: x.yerDegisti, kodEski: x.kodEski, jd: x.jd })),
      okunamayan: f.filter(x => x.okunamadi).length,
      siparis: s.map(x => ({ ad: x.ad, kod: x.kod, jd: x.jd || '', birim: x.birimHam || '', miktar: x.miktar })), sToplam: s.reduce((t, x) => t + x.miktar, 0)
    };
  }

  // Birleşik liste: sadece istek formlarından.
  function liste(G, ayar) {
    const satirlar = G.filter(g => !sadeceSiparis(g)).map(g => ozet(g, ayar))
      .sort((a, b) => (b.toplam - a.toplam) || a.ad.localeCompare(b.ad, 'tr'));
    const f = G.reduce((t, g) => t.concat(g.satirlar.filter(x => x.taraf === 'f')), []);
    return { satirlar, okunamayan: f.filter(x => x.okunamadi).length, kaynakSatir: f.length, toplam: f.reduce((t, x) => t + x.miktar, 0), kontrol: satirlar.reduce((t, x) => t + x.toplam, 0) };
  }

  // LEO siparişi ile formların karşılaştırması (malzeme malzeme).
  // durum: DOGRU, FAZLA (siparişte formlardan çok), EKSIK (az), SIPARISTE_YOK, FORMDA_YOK, BIRIM (formlarda birimler karışık).
  // 0.16: duz = kullanıcının "LEO'da düzelttim" kayıtları (grup köküne göre):
  //   { tur: 'adet' | 'eklendi' | 'cikarildi' | 'formaEkle', eski, yeni, zaman }. yeni = LEO'da olması gereken adet (formaEkle'de yok).
  // Düzeltilen satırın durumu DUZELTILDI olur (okunamayan miktar varsa önce o çözülmeli; zaten doğruysa DOGRU kalır).
  // Sıralama: okunamayan miktar, sonra farkı büyük olan önce (Siparişte yok = form toplamı, Formda yok = LEO adedi).
  function hamDurum(o) {
    const fark = o.sToplam - o.toplam;
    if (!o.siparis.length) return 'SIPARISTE_YOK';
    if (!o.parcalar.length) return 'FORMDA_YOK';
    if (o.okunamayan) return 'MIKTAR';
    if (o.karisik) return 'BIRIM';
    return fark === 0 ? 'DOGRU' : fark > 0 ? 'FAZLA' : 'EKSIK';
  }
  function kontrol(G, ayar, duz) {
    duz = duz || {};
    const satirlar = G.map(g => {
      const o = ozet(g, ayar), ham = hamDurum(o), d = duz[o.kok];
      const fark = o.sToplam - o.toplam;
      const durum = d && ham !== 'DOGRU' && ham !== 'MIKTAR' ? 'DUZELTILDI' : ham;
      const agirlik = ham === 'SIPARISTE_YOK' ? o.toplam : ham === 'FORMDA_YOK' ? o.sToplam : Math.abs(fark);
      return Object.assign(o, { durum, ham, fark, agirlik, duz: durum === 'DUZELTILDI' ? d : null });
    });
    const grup = r => r.durum === 'MIKTAR' ? 0 : r.durum === 'DUZELTILDI' ? 2 : r.durum === 'DOGRU' ? 3 : 1;
    satirlar.sort((a, b) => (grup(a) - grup(b)) || (grup(a) === 1 ? b.agirlik - a.agirlik : 0) || a.ad.localeCompare(b.ad, 'tr'));
    const say = d => satirlar.filter(x => x.durum === d).length;
    return { satirlar, sorunlu: satirlar.filter(x => x.durum !== 'DOGRU' && x.durum !== 'DUZELTILDI').length, duzeltildi: say('DUZELTILDI'), dogru: say('DOGRU') };
  }

  // LEO listesi tekrar yüklenince "düzelttim" kayıtları yeni listeyle karşılaştırılır.
  // Tutan: LEO'daki adet = kullanıcının yazdığı. Form toplamıyla da aynıysa kayıt silinir (satır zaten Doğru), değilse onaylı kalır.
  // Tutmayan: kayıt silinir (hata geri döner) ve listelenir. "Forma ekle" LEO'yla ilgili değil, kalır.
  function duzeltmeKontrol(G, ayar, duz) {
    const kalan = {}, tutan = [], tutmayan = [];
    const ozetler = new Map(G.map(g => [g.kok, ozet(g, ayar)]));
    for (const kok in duz || {}) {
      const d = duz[kok], o = ozetler.get(kok);
      if (d.tur === 'formaEkle') { kalan[kok] = d; continue; }
      const ger = o ? o.sToplam : 0, ad = o ? o.ad : (d.ad || kok);
      if (ger === d.yeni) {
        tutan.push({ ad, yeni: d.yeni });
        if (!o || d.yeni !== o.toplam || o.okunamayan) kalan[kok] = Object.assign({}, d, { dogrulandi: true });
      } else tutmayan.push({ kok, ad, yeni: d.yeni, ger });
    }
    return { kalan, tutan, tutmayan };
  }

  // ---------- LEO sipariş çıktısı ----------
  // Sütunlar: LEO Kodu | JD Kodu | Ürün ismi | Adet/Miktar (başlık adları farklı yazılmış olabilir). Bölüm ve birim yok.
  // 0.14 (kullanıcı kararı): LEO listesinde JD kodu varsa karşılaştırma JD koduyla yapılır (anahtar "K:jd", sormadan).
  // JD kodu boş satır eskisi gibi LEO kodu / adla eşleşir.
  function siparisOku(satirlar) {
    let s = null; const kalemler = [];
    for (let r = 0; r < satirlar.length; r++) {
      const row = satirlar[r] || [];
      if (!s) {
        const t = row.map(sik), b = {};
        t.forEach((x, i) => {
          if (!x) return;
          // Gerçek LEO çıktısı (11.12.2026): JD Edwards Kodu | * Ürün Adı | * Miktar | Talep Ölçü Birim Kodu.
          // "Birim Kodu" birim sütunudur, LEO kodu sanılmamalı.
          if (b.birim == null && /BIRIM/.test(x)) b.birim = i;
          else if (b.jd == null && /JD/.test(x)) b.jd = i;
          else if (b.kod == null && /LEO/.test(x)) b.kod = i;
          else if (b.ad == null && /ISIM|ISMI|TANIM|ADI$|^AD$|URUN|MALZEMEADI|MALZEMECINSI/.test(x) && !/KOD/.test(x)) b.ad = i;
          else if (b.kod == null && /KOD|^NO$|MLZNO/.test(x)) b.kod = i;
          else if (b.ad == null && /MALZEME/.test(x)) b.ad = i;
          else if (b.miktar == null && MIK(x)) b.miktar = i;
        });
        if ((b.ad != null || b.jd != null) && b.miktar != null) s = b;
        continue;
      }
      const al = i => (i == null || row[i] == null ? '' : row[i]);
      const jd = kod(al(s.jd)), ad = String(al(s.ad)).trim() || (jd ? 'JD ' + jd : ''), mo = miktarOku(al(s.miktar));
      if (!ad || mo.okunamadi) continue;
      const bh = String(al(s.birim)).trim();
      kalemler.push({ kod: String(al(s.kod)).trim(), jd, ad, miktar: mo.m, birim: bh ? birim(bh) : mo.birim, birimHam: bh, satir: row.satirNo || r + 1 });
    }
    if (!s) throw new Error('Sipariş dosyasında "Ürün ismi" ve "Adet" başlıkları bulunamadı.');
    if (!kalemler.length) throw new Error('Sipariş dosyasında okunabilen satır yok.');
    return kalemler;
  }

  // CSV dosyasının harflerini çözer: önce UTF-8, olmazsa Türkçe Windows (1254). UTF-16 ise dokunmaz (null).
  function csvMetni(buf) {
    const b = new Uint8Array(buf);
    if ((b[0] === 0xFF && b[1] === 0xFE) || (b[0] === 0xFE && b[1] === 0xFF)) return null;
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1254').decode(b); }
  }

  const varsayilanAyar = () => ({ ayni: {}, ayri: {}, gorunenAd: {}, adlar: {} });

  // ---------- Malzeme hafızası (0.19) ----------
  // Her kayıttan JD kodu ↔ ad öğrenilir. Hafıza = kayıt başına anlık görüntü: { kayitlar: { id: { zaman, s: [[jd, ad, 'f'|'s'], ...] } }, dogru: { 'adAnahtar|jd': 1 } }.
  // Geçmiş'ten kayıt silinse de hafızada kalır. Uyarılar sadece ÖNCEKİ kayıtlarla karşılaştırılır (açık kayıt hariç).
  const grupJd = g => kodlu(g.kok) ? g.kok.slice(2) : ([...g.anahtarlar.keys()].find(kodlu) || '').slice(2);
  // haric: cevaplanmamış kod uyarısı olan form satırları (form|satir); yanlış kod hafızaya girmesin diye öğrenilmez.
  function hafizaOgren(G, haric) {
    const S = new Map();
    for (const g of G || []) {
      const gj = grupJd(g);
      for (const x of g.satirlar) {
        const jd = x.jd || gj; if (!jd || !x.ad || /^JD \d/.test(x.ad)) continue;
        if (haric && x.taraf === 'f' && haric.has(x.form + '|' + x.satir)) continue;
        S.set(jd + '|' + adAnahtar(x.ad) + '|' + x.taraf, [jd, x.ad, x.taraf]);
      }
    }
    return [...S.values()];
  }
  function hafizaDizin(H, haric) {
    const kodlar = new Map(), adlar = new Map();
    const K = (H && H.kayitlar) || {};
    for (const id of Object.keys(K).sort((a, b) => K[a].zaman - K[b].zaman)) {
      if (String(id) === String(haric)) continue;
      const z = K[id].zaman;
      for (const [jd, ad, t] of K[id].s || []) {
        const a = adAnahtar(ad); if (!a) continue;
        const k = kodlar.get(jd) || { jd, leo: '', adlar: new Map(), zaman: 0 };
        if (t === 's') k.leo = ad; else k.adlar.set(a, ad);
        k.zaman = Math.max(k.zaman, z); kodlar.set(jd, k);
        const m = adlar.get(a) || new Map(); m.set(jd, Math.max(m.get(jd) || 0, z)); adlar.set(a, m);
      }
    }
    return { kodlar, adlar };
  }
  // Formdaki ad hafızada başka JD koduyla kayıtlıysa (ya da form satırında kod yoksa) uyarı.
  // "Ayır" denmiş ad-kod çifti (ayar.ayri) uyarılmaz.
  function hafizaUyarilari(G, dizin, dogru, ayar) {
    const U = [], gor = new Set();
    for (const g of G || []) {
      const kodluGrup = !!grupJd(g);
      for (const x of g.satirlar) {
        if (x.taraf !== 'f' || (!x.jd && kodluGrup)) continue;
        const a = adAnahtar(x.ad), m = a && dizin.adlar.get(a);
        if (!m || m.has(x.jd) || (dogru && dogru[a + '|' + (x.jd || '')])) continue;
        const ayri = jd => ayar && ayar.ayri && (ayar.ayri[cift(a, 'K:' + jd)] || ayar.ayri[cift(x.anahtar || a, 'K:' + jd)]);
        const aday = [...m.entries()].filter(([jd]) => !ayri(jd)).sort((p, q) => q[1] - p[1]);
        if (!aday.length) continue;
        const oneri = aday[0][0], k = dizin.kodlar.get(oneri);
        const id = x.form + '|' + x.satir; if (gor.has(id)) continue; gor.add(id);
        U.push({ id, form: x.form, satir: x.satir, bolum: x.bolum, ad: x.ad, jd: x.jd || '', anahtar: a, oneri, oneriAd: (k && (k.leo || [...k.adlar.values()][0])) || '' });
      }
    }
    return U;
  }

  const SK = { hafizaOgren, hafizaDizin, hafizaUyarilari, kodlu, miktarOku, formBolumu, formlariOku, siparisOku, kontrol, duzeltmeKontrol, gruplar, sorular, ayniYap, ayriYap, ayir, liste, benzerAd, adAnahtar, kok, varsayilanAyar, csvMetni, benzerlik, sik, birim };
  if (typeof module !== 'undefined' && module.exports) module.exports = SK; else root.SK = SK;
})(typeof window !== 'undefined' ? window : globalThis);
