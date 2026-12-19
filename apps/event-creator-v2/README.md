# SKS Etkinlik Stüdyosu V2

Excel'den aktarılan öğrenci kulübü etkinliklerini Mail Bülteni, Instagram Post, Instagram Story ve haftalık özet tasarımlarına dönüştüren üretim sürümüdür.

**Canlı uygulama:** [pelinaybar.com/apps/event-creator-v2](https://pelinaybar.com/apps/event-creator-v2/)

## Çalışma ekranı

- Sol panel: çıktı formatları, Excel / logo / arka plan kaynakları ve etkinlik listesi.
- Orta alan: canlı tasarım ve post / story sayfalarının küçük önizlemeleri.
- Sağ panel: seçili etkinliğin metni, vurgu rengi, başlık ve logo boyutu; tasarım temaları ve yerleşim ayarları.
- Mail bülteninde seçili etkinliği tam satır genişliğinde öne çıkarın; Yukarı, Aşağı veya En üste al ile aynı gün içindeki yerini değiştirin. Mail sırası post ve story sırasından bağımsız kaydedilir.
- Önizlemedeki metinleri veya kulüp logosunu çift tıklayarak düzenleyin. Değişiklikler önizleme ve PNG çıktısında aynıdır.
- Etkinlikleri soldaki sürükleme tutamacından aynı günün sayfa önizlemesine bırakın veya sağ paneldeki sayfa seçimini kullanın. Yer yetmiyorsa taşıma uygulanmaz.
- Post ve story için ayrı kart sayısı, kart aralığı, iç boşluk ve yazı ölçeği seçilebilir. Dengeli dağılım beş etkinliği 3+2 olarak böler; otomatik dağılıma dönülebilir.
- Kurumsal, Minimal ve Kampüs temaları ile en fazla 20 adlandırılmış tasarım saklanabilir. Kayıtlı tasarımlar etkinlik içeriklerini değiştirmez.
- Excel güncellemesi önce karşılaştırılır. Alan değişiklikleri seçilerek uygulanır; mevcut kimlikler, özel logolar ve kart görünümleri korunur. Excel’de bulunmayan etkinlikler ancak açıkça seçilirse kaldırılır. Belirsiz eşleşmeler elle seçilebilir.
- Tema, yerleşim ve kart ayarları mevcut taslak, geçmiş ve JSON yedekleriyle birlikte saklanır. Eski yedekler varsayılan görünümle açılabilir.

## Klasörler

- `index.html` ve `_next/`: GitHub Pages için oluşturulan statik üretim çıktısı
- `logos/`: Otomatik eşleştirmede kullanılan hazır kulüp logoları
- `source/`: React, Next.js ve TypeScript kaynak kodları

## Yerel çalıştırma

```bash
cd source
npm install
npm run dev
```

## Üretim

```bash
cd source
npm run test:studio
npx next build --webpack
```

Uygulama GitHub Pages alt dizininde çalışacak şekilde `/apps/event-creator-v2` temel yoluyla derlenir.
