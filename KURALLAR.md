# Sipariş Kontrol: kurallar ve kararlar

Kullanıcıyla adım adım konuşularak kararlaştırılan kurallar (10.11.2026). Uygulamayı değiştirmeden önce bunları oku; burada yazan bir kararı kullanıcıya sormadan değiştirme.

## 0.10 (11.12.2026): tekrar koda göre, kullanıcı kararı
Gerçek Excel'lerle denedikten sonra kullanıcı: "isim üzerinden gidince çok hata çıktı, kod üzerinden gidelim". Aşağıdaki 0.7 kurallarından **adla birleştirme** kısmının yerine geçer; geçmiş, Kontrol, mail, fotoğraf aynen kalır.
- Formlarda **sadece JD ADVERS kodu** esas alınır. LEO sütunu hiç kullanılmaz (aynı ürünün JD ve LEO kodu farklıdır).
- **Aynı JD kodu = aynı malzeme**, adı nasıl yazılmış olursa olsun; sormadan birleşir. **Farklı JD kodu = farklı malzeme**; adları benzese de birleşmez, sorulmaz. İki farklı JD kodlu malzeme el ile de birleştirilemez.
- JD kodu boş form satırı ("Kodsuz") adına göre gruplanır. Formdaki bir JD malzemesinin adıyla harfi harfine aynıysa (büyük-küçük harf, boşluk, Türkçe harf farkı hariç) sormadan ona bağlanır; benziyorsa "Bunlar aynı malzeme mi?" sorulur, cevap hatırlanır.
- **LEO siparişindeki Kod LEO programının kodudur**, JD koduyla karşılaştırılmaz. LEO satırı formdaki adla birebir aynıysa sormadan bağlanır; benziyorsa sorulur. Cevap **LEO koduna** hatırlanır: gelecek ay aynı LEO kodu sormadan aynı JD malzemesine gider. LEO'da kodu boş satır adıyla eşleşir.
- Yanlış bağlanan kodsuz ad ya da LEO kodu malzeme ayrıntısında ve Kontrol ayrıntısında "Bu malzemeye bağlananlar" altında "Ayır" ile ayrılır, bir daha bağlanmaz.
- Birleşik listede her satırda JD kodu (yoksa turuncu "Kodsuz"), arama JD koduyla da yapılır. Mail Excel'i: JD Kod | Malzeme adı | Toplam | Birim | Bölümler | Not.
- Ayarlar: "Bağlanan malzemeler" (LEO kodu / kodsuz ad → JD malzemesi) ve "Ayrı sayılan malzemeler". 0.7–0.9'da adla verilen "aynı" cevapları kodlu malzemelere bağlanmaz (eski anahtarlar adla kaldı); gerekirse yeniden sorulur.

- 0.11 (11.12.2026, kullanıcının gerçek dosyası: YRD İŞLETMELER şeffaf dosya 400 adet listede 0 çıktı): miktar hücresi "400 ADET", "400 AD.", "1.000" (binlik), "400,00", "2,5 KG" gibi yazılmışsa da okunur; yazıdaki birim, Birim sütunu boşsa kullanılır. Okunamayan ya da boş miktar **sessizce 0 sayılmaz**: listede ve Kontrol'de kırmızı "⚠ Miktar okunamadı", ayrıntıda Excel'de ne yazdığı, mail Excel'inin Not sütununda "MİKTAR OKUNAMADI".

- 0.12 (11.12.2026, kullanıcı: "YRD İŞLETMELER formundaki hiçbir ürünü görmüyor" + "miktarı okunamayanı elle gireyim"):
  - Başlık satırı daha geniş tanınır: malzeme sütunu JD ADVERS / Malzeme Numarası / Malzeme No / Malzeme Kodu / Stok Kodu / Tanım / Malzeme Adı; miktar sütunu Miktar… / Adet / Adedi. İki satıra bölünmüş başlık da olur; "MALZEME İSTEK FORMU" yazısı başlık sayılmaz.
  - Bölüm adı sırası: satırın Bölüm hücresi → formdaki dolu ilk Bölüm hücresi → başlığın üstünde "Bölüm: X" → sayfa adı (Sayfa1/Sheet1 değilse) → "Form N".
  - İstek formları kartında "Okunan formlar ve bölümler" (bölüm, sayfa, başladığı satır, malzeme sayısı, okunamayan miktar) ve dolu olup form bulunamayan sayfalar için kırmızı uyarı.
  - Okunamayan miktarın yanında "Miktarı gir": kullanıcı yazar, kayda (geçmişe) kaydedilir, "elle girildi · değiştir" olarak görünür.

- 0.14 (11.12.2026, kullanıcı: "LEO listesinde de LEO kodu, JD kodu, ürün adı, miktar olacak; karşılaştırmayı ürün koduna göre yapalım"): LEO sipariş listesinde **JD kodu sütunu varsa karşılaştırma JD koduyla yapılır**: aynı JD kodu = aynı malzeme, sormadan. Yukarıdaki "LEO kodu JD ile karşılaştırılmaz" kuralı değişmedi: LEO kodu hâlâ JD'ye benzetilmez. JD kodu boş LEO satırı eskisi gibi adla eşleşir ya da sorulur. Başlıkta "JD" geçen sütun JD kodu, "LEO" geçen sütun LEO kodu sayılır.

- 0.15 (11.12.2026, kullanıcının gerçek LEO listesi görüldü): sütunlar **JD Edwards Kodu | * Ürün Adı | * Miktar ("1,00") | Talep Ölçü Birim Kodu**, LEO kodu sütunu yok; 95 satırın hepsi okunuyor. "Birim Kodu" birim sayılır, LEO kodu sanılmaz. LEO çıktısı sayfa boyutunu A1:XFD1048576 yazıyor; uygulama artık bütün Excel sayfalarını sadece dolu hücrelere göre okur (yoksa telefon donardı).

- 0.16 (11.12.2026, kullanıcı isteği; örnek resim onaylandı): **Kontrol'de "LEO'da düzelttim"**. Kullanıcı hatayı iş bilgisayarında LEO'da elle düzeltir, uygulamada işaretler (A yolu; LEO'daki sipariş uygulamadan değişmez).
  - Düğmeler: Eksik/Fazla → "✓ LEO'da düzelttim → (form toplamı)" ve "Başka adet yaz"; Siparişte yok → "✓ LEO'ya ekledim (form toplamı)" ve "Başka adet yaz"; Formda yok → "✓ LEO'dan çıkardım" ve "Forma ekle" (LEO adedi forma yazılmış sayılır). Miktarı okunamayan satırda önce "Miktarı gir".
  - Düzeltilen satır **Düzeltildi** olur (yeşil, eski LEO adedi üstü çizili, "elle düzeltildi", Geri al). Düzeltmeler açık kayda (Geçmiş) yazılır.
  - Düzeltince ayrıntı kapanmaz, **sıradaki hataya geçer** ("3 / 12"); hata kalmayınca söyler.
  - Üstte kabarık kutular: Kalan hata / Düzeltildi / Doğru. Seçici: Sorunlu / Düzeltildi / Doğru / Tümü. **Arama** (ad ya da JD kodu). Sekme rozeti = kalan hata.
  - Sıralama: okunamayan miktar en üstte, sonra **farkı büyük olan önce** (Siparişte yok = form toplamı, Formda yok = LEO adedi, Eksik/Fazla = fark).
  - Okunamayan miktar ve cevaplanmamış "Bunlar aynı mı?" soruları listenin üstünde **mor uyarı kutusunda**.
  - **LEO listesi tekrar yüklenince** "düzelttim" denenler yeni listeyle karşılaştırılır: tutanlar onaylanır, tutmayanlar kırmızı kutuda ("36 yaptım dedin, LEO'da hâlâ 30") gösterilir ve hata olarak geri döner. "Forma ekle" düzeltmeleri kalır.
  - Görünüm: kartlar, kodlar (mavi), birim (gri), sayılar ve durum kutuları kabartmalı (gölge + ışık).

- 0.17 (11.12.2026, kullanıcının gerçek form dosyası görüldü: NİSAN MALZEME İSTEK FORMU.XLS, tek sayfa, 26 form, 155 satır): YRD İŞLETMELER okunmuyordu çünkü o formda **Miktar ile Birim sütunları yer değiştirmiş yazılmış** (Birim'de 400, Miktar'da "Adet"). Artık Miktar okunamıyor, Miktar'da sayı yok ve Birim hücresi sadece sayıysa ikisi yer değiştirilir; ayrıntıda turuncu "Formda Miktar ile Birim yer değiştirmiş yazılmış" yazar. Gerçek dosyayla gerçek LEO listesi karşılaştırıldı: 155 satırın hepsi okundu, 82 doğru, 17 sorunlu (bazıları aynı malzemenin formda ve LEO'da farklı JD koduyla yazılması, ör. çamaşır suyu 130277 / 197853).

- 0.18 (11.12.2026, kullanıcı: "birebir aynıysa doğru kabul edilsin ama bana haberin olsun diye söylesin"): formda JD kodu yazılmamış satırın adı bir JD malzemesinin **LEO'daki adıyla** da harfi harfine aynıysa sormadan bağlanır (önceden sadece formdaki adla). İki LEO satırı birbirine bağlanmaz. Böyle sormadan bağlananlar için Kontrol'de ve Birleşik liste'de mavi kabarık kutu: "ℹ N malzemeyi adı birebir aynı olduğu için aynı kabul ettim · Haberin olsun". Dokununca liste (hangi formdaki ad → hangi JD malzemesi) ve her birinde "Ayır"; "Tamam, gördüm" o kayıtta kutuyu gizler (yeni bağlanan çıkarsa yine görünür). Kartta mavi "ℹ adı aynı, eşleştirdim" etiketi.

- 0.19 (11.12.2026, kullanıcı isteği "ajan"; A yolu seçildi, örnek resim onaylandı): **Malzeme hafızası**.
  - Program her yüklenen listeden (formlar ve LEO) JD kodunu ve yanında yazan adı öğrenir. Hafıza telefonda, Geçmiş'ten ayrı tutulur (`siparis-kontrol-hafiza-v1`); Geçmiş'ten kayıt silinse de hafızadan silinmez. Hafıza o kaydın son halinden öğrenir (kod düzeltilirse düzeltilmiş hali); kod uyarısı cevaplanmamış satırlar öğrenilmez (yanlış kod hafızaya girmesin, gelecek ay yine uyarsın).
  - **Kod aynı, ad farklı:** aynı malzeme sayılır; malzeme ayrıntısında mavi bilgi "Bu kod hafızada X adıyla kayıtlı".
  - **Ad hafızada başka kodla kayıtlı** (adı harfi harfine aynı; büyük-küçük harf, boşluk, Türkçe harf farkı sayılmaz): turuncu kutu "⚠ N malzemenin kodu hafızayla uyuşmuyor". Her birinde "Kodu X yap" (o kayıttaki form satırlarının JD kodu değişir) ve "Kod doğru, böyle kalsın" (hafızaya yazılır, bir daha uyarmaz). Formda JD kodu boş ama adı hafızada kayıtlıysa da aynı kutuda "Kodu X yap" önerilir. Karşılaştırma sadece **önceki kayıtlarla** yapılır.
  - Ayarlar → **Malzeme hafızası**: tek liste (ay seçici yok, ay bilgisi gösterilmez), arama (ad ya da JD kodu). Her kod için LEO'daki adı ve formlarda yazılan adlar.
  - **Hafızayı yedekle** (ayrı düğme, kullanıcı seçti): hafıza tek dosya olarak paylaşılır (mail). **Yedekten yükle**: o dosya seçilir, hafızaya eklenir. Safari verileri silinirse ya da telefon değişirse geri getirmek için.
  - İlk sekmede yüklenen **istek formlarında** (ad, JD kodu, bölüm) ve **LEO listesinde** (ad, JD kodu) arama kutusu.

## 0.7 (08.12.2026): yeni kural, kullanıcı kararı
İş yeri LEO programına geçti. Kodlar formlarda güvenilir yazılmıyor (LEO sütunu da sık hatalı), siparişler malzeme **adından** açılıyor. Bu yüzden:
- **Önce istek formları yüklenir**, birleşik liste çıkar; kullanıcı siparişi bu listeye bakarak LEO'da açar. Eski sipariş listesi yükleme, Rapor, düzeltme ekranı ve Düzeltilmiş Sipariş Excel'i **kaldırıldı**.
- **LEO siparişi kontrolü** (09.12.2026, kullanıcı isteği): LEO'dan alınan sipariş çıktısı (Excel; sütunlar Kod | Ürün ismi | Adet, bölüm ve birim yok) açık kayda yüklenir. Kontrol sekmesi malzeme malzeme karşılaştırır: siparişteki adet ↔ formlardaki toplam (bölüm bölüm dökümüyle). Durumlar: Doğru, N fazla, N eksik, Siparişte yok (formda var), Formda yok (siparişte var), Birim kontrol (formlarda birimler karışık; LEO'da birim yok). Sorunlu / Doğru / Tümü seçici, sekmede sorunlu sayısı rozeti.
  - LEO'daki ad formdakiyle birebir aynı olmayabilir: aynı benzerlik soruları ("Bunlar aynı malzeme mi?") LEO adları için de sorulur, cevaplar hatırlanır. İki LEO adı birbiriyle eşleştirilmez (LEO'da her ad ayrı ürün).
  - LEO'daki ad resmi ad: eşleşen malzeme listede LEO adıyla görünür (kullanıcı kendisi ad seçmediyse).
  - Sayı kuralı: sayılar **çelişirse** (1 kg / 5 kg) sorulmaz; bir adın sayıları ötekinde de varsa ("A4" / "A4 80 GR") sorulabilir.
- **Geçmiş** (09.12.2026, kullanıcı isteği; önceki "karşılaştırma geçmişi saklanmaz" kararının yerine): her form yüklemesi tarihiyle telefonda saklanır (`siparis-kontrol-gecmis-v1`), LEO siparişi aynı kayda eklenir. İstek formları sekmesinde Geçmiş listesi (ay adı, tarih, dosya, LEO siparişi ✓): dokununca açılır, Sil ile silinir (geri alınamaz). Formlarda "Kapat" kaydı silmez. Safari verileri silinirse geçmiş de gider.
- ~~**Birleşik liste formlardan, malzeme adına göre** yapılır; kodlara bakılmaz.~~ 0.10'da değişti: JD koduna göre (yukarıda).
  - Büyük-küçük harf, boşluk, noktalama ve Türkçe harf farkı olan adlar kendiliğinden aynı sayılır ("Çaykur çay 1kg" = "ÇAYKUR ÇAY 1 KG").
  - Benzeyen adlar için "Bunlar aynı malzeme mi?" sorulur (A yolu, kullanıcı seçti). Aynı olanlar işaretli bırakılır, olmayanların işareti kaldırılır. Cevaplar hatırlanır; gelecek ay aynı adlar sorulmaz. "Sonra sor" sadece o yüklemede geçerli.
  - Güvenlik: addaki sayılar çelişiyorsa (1 kg / 5 kg) asla sorulmaz ve birleşmez. Ana kelime/marka ortak değilse (Pril / Fairy, Lipton / Çaykur) sorulmaz. Benzerlik eşiği `ESIK` (logic.js).
  - LEO'dan malzeme listesi çıkarmak mümkün değil (çok büyük); bu yol seçilmedi.
- Satıra dokununca: bölümler ve miktarları, aynı sayılan yazılışlar ("Ayır" ile ayrılır ve bir daha birleştirilmez), listede görünen ad (değiştirilebilir, hatırlanır; en iyisi LEO'daki ad). Görünen ad seçilmemişse en çok yazılan ad.
- ~~Aynı malzeme farklı birimlerle istenmişse birimler toplanmaz~~ (0.7'de yanlışlıkla eski kuralı bozmuştu). **0.13 (11.12.2026, kullanıcı: "daha önceki kurallarda söylemiştim")**: eski kural geri geldi: bütün birimler adet sayılır, çevirme yok, doğrudan toplanır (5 AD + 5 TP + 5 KOLİ = 15 AD). Listede tek satır "15 AD"; ayrıntıda gri bilgi "Formlarda farklı birimler var (…); hepsi adet sayılıp toplandı"; mail Excel'inde tek satır, Not'ta birim dökümü. Kontrol'de "Birim kontrol" durumu artık çıkmaz.
- Bölüm, formda ne yazıyorsa öyle gösterilir (boşsa "Form N"). Bölüm soruları, bölüm listesi ve eşleşmeler kalktı.
- Sıralama: toplam adede göre büyükten küçüğe (önceki karar korundu).
- Ayarlar: "Aynı sayılan malzemeler" ve "Ayrı sayılan malzemeler" (silinebilir), "Başlangıç ayarlarına dön". Ayarlar yeni anahtarda (`siparis-kontrol-ayar-v2`); eski bölüm/kod ayarları kullanılmıyor.
- Mail: tek Excel `Birlesik_Liste_GG.AA.YYYY.xlsx`, sütunlar Malzeme adı | Toplam | Birim | Bölümler | Not (karışık birim ve formlardaki farklı yazılışlar). Karışık birimli malzeme her birim için ayrı satır.
- Fotoğrafla okuma istek formları için yedek yol olarak kaldı. 0.9 (kullanıcı isteği): LEO siparişi de fotoğrafla okunabilir (Kod | Ürün ismi | Adet; adet satırın sonundaki sayı, birim/bölüm alanı yok). Okunanlar yine kontrol ekranında düzeltilip onaylanır. 0.8'de form fotoğrafı bozuktu (aynı adlı iki fonksiyon), 0.9'da düzeldi.
- Birleşik listede "Mail ile gönder" düğmesi listenin hem üstünde hem altında (0.9; kullanıcı alttakini göremedi).
- "Yapay zekâ" isteği (08.12.2026): uygulama her cevaptan öğreniyor (hatırlanan eşleşmeler). İnternetteki bir yapay zekâ servisi verinin telefondan çıkması demek; kullanıcıya soruldu, karar bekleniyor.

Aşağısı 0.6'ya kadarki kurallar; kodla karşılaştırma kısımları artık kullanılmıyor, geçmiş için duruyor.

## Amaç
Malzeme istek formları (bölümlerin istekleri) ile satınalmaya geçilen sipariş listesini **bölüm bölüm** karşılaştırmak, hataları göstermek, sonra sipariş listesindeki aynı kodları toplayıp tek satıra indiren **birleşik liste** üretmek.

## Kullanım ortamı
- iPhone, Safari'den açılan web uygulaması (PWA), Ana Ekrana eklenir. Ücretsiz, App Store yok.
- Veriler sadece telefonda işlenir, hiçbir sunucuya gönderilmez.
- iOS görünümü ve geçişleri. Arayüz dili Türkçe.

## Girdiler
- **İstek formları:** Tek Excel, formlar aynı sayfada alt alta; her formun kendi başlığı ve imza kısmı var. Form, "Malzeme Numarası/JD ADVERS" + "Miktar" başlık satırıyla başlar, "Talebi Yapanın" satırıyla biter. Başlık iki satıra bölünmüş olabilir.
- **Kod** JD ADVERS ya da LEO sütununda olabilir; ikisi de geçerli, hata değil. İkisi doluysa JD esas.
- **Sipariş listesi:** Sistemden alınan Excel: Mlz No. | Malzeme Tanımı 1 | Malzeme Tanımı 2 | Sipariş Miktarı | İşlem Ö.B. (birim) | Açıklama 1 (bölüm).
- CSV de okunur (0.4): harfler önce UTF-8, olmazsa Türkçe Windows (1254) olarak çözülür. Asıl yol yine .xlsx.
- İkisi de yüklenince rapor kendiliğinden açılır (Karşılaştır düğmesi yok).
- Yüklenen dosyanın yanında **Kaldır** tuşu var (0.5): o dosyayı kaldırır, rapor boşalır, diğer dosya ve ayarlar kalır. Düzeltme yapılmışsa önce sorar.
- Fotoğrafla okuma **yedek yoldur** (0.3'te eklendi): Tesseract telefonun içinde çalışır (`foto.js` + `vendor/tesseract`), fotoğraf dışarı gönderilmez. Görüntü temizlenir (gölge, tablo çizgileri, kenar lekeleri), eğim düzeltilir, satır satır okunur. Okunanlar kontrol ekranında düzenlenip onaylanmadan kullanılmaz.
- Fotoğraf test sonuçları (10.11.2026, kullanıcının fotoğrafları): düz sipariş listesi 31 satırın 29'u, kodların çoğu doğru; Yemekhane formu 13 satırın 12'si, kodların yarısı okunamadı; gölgeli İç Alan formu hiç okunamadı. Şüpheli işaretlenmeyen satırlarda da hata olabiliyor. Kullanıcıya açıkça söylendi: Excel asıl yol, fotoğraf elle düzeltme gerektirir. Daha iyi okuma çevrimiçi servis ister, bu da "veri telefonda kalır" kuralına aykırı; kullanıcıya sormadan yapma.

## Bölümler
- Sabit liste (30): MEDE, LOKAL, BOYAHANE İDARİ BİNA, İDARİ BİNA, YEMEKHANE, İÇ ALAN, TEST LAB, İPLİK LAB, BOYA LAB, SERA, ENERJİ, KOJEN, TEKİRDAĞ ENERJİ, SEVKİYAT, ARITMA, DOKUMA, BÜKÜM, GÜVENLİK, REVİR, HAM KONTROL, MAMÜL KONTROL, BOYAHANE, YARDIMCI İŞLETMELER, ÜRGE, SATINALMA, KARTELA, SERA YEMEKHANESİ, MUHASEBE, İDARİ BİNA SEKRETER, KONUT. Kullanıcı uygulamadan yeni bölüm ekleyebilir.
- Adlar **tahminle eşleştirilmez**. Sadece büyük-küçük harf, boşluk, nokta, tire farkı ve (0.4'ten beri, kullanıcı onayıyla) Türkçe harf farkı yok sayılır (TEKİRDAĞ-ENERJİ = TEKİRDAĞ ENERJİ, ÜR-GE = ÜRGE, IDARI BINA = İDARİ BİNA, GUVENLIK = GÜVENLİK). Aynı kural sütun başlıkları (MIKTAR = MİKTAR), birimler ve kodsuz satırların ad benzerliği için de geçerli.
- Benzer ama **ayrı** bölümler: Boyahane / Boyahane İdari Bina, İdari Bina / İdari Bina Sekreter, Sera / Sera Yemekhanesi, Enerji / Tekirdağ Enerji.
- Onaylanmış eşleşmeler: MEDE KIDS→MEDE, Enerji Şefliği→KOJEN, Enerji Üretim→ENERJİ, BOYA&APRE MDR./BOYA LAB.ŞEFLİĞİ→BOYA LAB, KUMAŞ TEST LAB/KGM→TEST LAB, İPLİK TEST LAB/KGM→İPLİK LAB, H.K.K ve HAM KON→HAM KONTROL, MUH.→MUHASEBE.
- Tanınmayan ad → kullanıcıya listeden seçtirilir, cevap hatırlanır. Formun bölüm sütunu tamamen boşsa → o form için sorulur (❓ uyarısıyla).
- **Açık soru:** "DOKU" formunda gerçek bölüm Açıklamalar sütununda (BÜKÜM, DOKUMA, BÜKÜM+İPLİK). Nasıl ele alınacağı kullanıcıya soruldu, cevap bekleniyor.

## Karşılaştırma (bölüm bölüm, Kod + Bölüm üzerinden)
- Birimlerin hepsi adet sayılır; **birim çevirme yapılmaz** (4 KOLİ = 4).
- Sipariş listesinde aynı bölümde aynı kod birden fazla geçerse önce toplanır.
- Uyarılar:
  - ✅ Doğru
  - 🔴 Eksik: formda var, siparişte yok
  - 🔴 Fazla: siparişte var, formda yok
  - 🔀 Muhtemel kod hatası: aynı bölümde aynı adetli bir eksik ve bir fazla
  - 🟡 Adet farkı: birim aynı, adet farklı
  - 📦 Birim farkı: birim farklı, adet farklı
  - ⚠️ Kod çakışması: **aynı bölüm formunda aynı kod birden fazla satırda**. Ad benzerliği çakışma DEĞİLDİR; ürünü kod belirler. Kod aynı ad farklıysa sorun yok.
  - 🔁 Eski kod: siparişte eşdeğeriyle değiştirilmesi gereken kod
  - ⚪ Kodsuz / 🔵 Tahmin: kod boş; program addan tahmin eder (ana kelime/marka tutmalı), kullanıcı ✔/✖ ile onaylar
  - ❓ Bölüm belirsiz
  - 📭 Form yok: bölümün siparişi var, formu yok (tek satırda, kalem sayısıyla)
- **Eşdeğer kodlar:** 152958 ≡ 179920 (kahve kreması; satınalma 152958'i 179920'ye çevirir). Eşdeğerle eşleşen doğru sayılır, not düşülür. Siparişte 152958 görülürse uyarılır.

## Hatırlanan / hatırlanmayan
- Hatırlanır: bölüm eşleşmeleri, eşdeğer kodlar, onaylanan kod tahminleri, bölüm listesi.
- **Hatırlanmaz:** adet ve birim farkı onayları. Her karşılaştırmada yeniden sorulur; geçen aya bakıp kendiliğinden "doğru" demez.
- Karşılaştırma geçmişi saklanmaz.

## Rapor ekranı
- Seçici: Sorunlu / Onaylanan / Tümü, her birinin yanında sayı.
- Rapor sekmesinde sorunlu bölüm sayısı kırmızı rozet.
- Bölüme dokununca detay sağdan gelir; adet/birim farkı satırları sola kaydırılarak ya da "Doğru" düğmesiyle onaylanır.
- Hata satırına dokununca düzeltme penceresi açılır: hızlı düzeltmeler (siparişe ekle, siparişten çıkar, kodu düzelt, adedi forma eşitle) ve elle kod/adet düzenleme. Sonuç anında yeniden hesaplanır; düzeltmeler Rapor'un üstünde listelenir, "Son düzeltmeyi geri al" var. Sipariş düzeltmeleri gönderilen Düzeltilmiş Sipariş Excel'ine yansır; form düzeltmeleri sadece o karşılaştırmada geçerli.
- Eksik ve Fazla satırlarında (0.5, kullanıcı isteği): **Görmezden gel** (satırda ve düzeltme penceresinde; sadece o karşılaştırmada geçerli, hatırlanmaz, pencereden geri alınabilir). Fazla satırında ayrıca **Forma ekle**, Eksik satırında **Siparişe ekle**.
- Düzeltme penceresinde form satırlarında da **Sil** var (0.6, kullanıcı isteği; önce sadece sipariş satırlarında vardı). Kod çakışmasında fazladan yazılmış satırı silmek için istendi; form satırı görünen bütün hata türlerinde çıkar. Sil → ad üstü çizilir, Kaydet'e basınca silinir, düzeltmeler listesine yazılır, geri alınabilir. Sadece o karşılaştırmada geçerli. Silinen satırın adedi form toplamından düşer.
- Ayarlar: Bölüm listesi, bölüm eşleşmeleri, eşdeğer kodlar, öğrenilmiş kodlar ayrı sayfalarda; ekleme ve silme var; "Başlangıç ayarlarına dön".
- Ana sayfada "İstek formları" / "Sipariş listesi" başlıkları büyük ve kırmızı; Ayarlar başlıkları büyük.

## Birleşik liste
- Sipariş listesindeki aynı kodlar bölüme bakılmadan toplanır. Sütunlar: Kod | Ürün adı | Toplam adet.
- Sıralama: toplam adede göre büyükten küçüğe, eşitse kod sırası.
- Üstte özet: "176 satır → 103 satır · Toplam 4343 adet · sipariş listesiyle aynı".
- Her satırda toplama işlemi (= 4+210); dokununca hangi bölümden geldiği açılır. Arama kutusu var.
- Aynı kod farklı birimlerle geçerse uyarı (güvenlik önlemi; normalde olmaz).

## Çıktı
- İki **ayrı** Excel: Birlesik_Liste_GG.AA.YYYY.xlsx ve Duzeltilmis_Siparis_GG.AA.YYYY.xlsx. Mail öncesi dosya adları ve satır sayıları gösterilir, sonra iPhone paylaşım ekranından Mail.
- Hata raporu sadece ekranda.

## Görünüm
- Ana başlık "Sipariş kontrol" mavi. Sekmeler: İstek form / liste · Rapor · Birleşik · Ayarlar.
- "Excel seç" Excel yeşili, "Fotoğraf çek" turuncu.

## Test verisi
Kullanıcının 10.11.2026 tarihli 28 fotoğrafından aktarılan veriyle beklenen sonuç: 155 doğru satır (eşdeğer kod dahil), 25 bölüm (12 sorunlu, 13 onaylı), birleşik liste 176 → 103 satır, 4343 adet. Test Excel'leri gizli veri içerdiği için depoya konmaz.

## Yapılacaklar
1. Gerçek Excel dosyalarıyla deneme (kullanıcı iş bilgisayarından telefona atıp deneyecek).
2. DOKU formu kararı.
3. Fotoğrafın kalıp kalmayacağı / nasıl iyileştirileceği: kullanıcının kararı bekleniyor.
