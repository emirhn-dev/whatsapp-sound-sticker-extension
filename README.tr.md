<p align="center"><img src="icons/128.png" width="96" alt="Orvian SoundSticker logosu"></p>
<h1 align="center">Orvian SoundSticker</h1>
<p align="center">WhatsApp Web için açık kaynaklı sesli sticker düzenleyicisi.</p>
<p align="center"><a href="README.md">English</a> · <a href="https://orviandev.com/">Orvian Development</a> · <a href="https://github.com/svorssy/whatsapp-sound-sticker/releases">Sürümler</a></p>

## Proje hakkında

Orvian SoundSticker, görselleri, GIF'leri ve videoları sesle birleştirerek WhatsApp Web üzerinden sesli sticker olarak göndermeyi hedefleyen Manifest V3 tarayıcı eklentisidir. Ayrı bir hesap, ücretli API, API anahtarı veya Orvian sunucusu gerekmez. Mevcut WhatsApp Web oturumunu kullanır.

> [!IMPORTANT]
> v1.0 ilk herkese açık sürümdür; WhatsApp gönderim entegrasyonu deneysel niteliktedir. WhatsApp'ın belgelenmemiş dahili arayüzleri değişebilir, gönderim ACK -1 gibi hatalarla reddedilebilir. Bu sürümde canlı sunucu teslimi ve sesli oynatma bağımsız olarak doğrulanmamıştır. Bu depo yalnızca masaüstü tarayıcı eklentisini içerir.

## Özellikler

- 512 × 512 kare düzenleme alanı, döngüsel video önizlemesi, yakınlaştırma ve sürükleme.
- Görsel, video ve GIF seçimi; videonun sesi veya ayrı ses dosyası.
- Dalga formu, ses kırpma, ses seviyesi, isteğe bağlı mikrofon kaydı.
- Sticker yazısı, paket adı ve yazar bilgisi.
- 30 FPS hedefli WebP animasyonu ve 48 kHz mono Ogg/Opus.
- WhatsApp sayfası içinde kalıcı panel, tek tıklamayla gönderme ve aşama yüzdesi.
- Sunucu onayı ve eşleşen ses eki doğrulanırsa panelin otomatik gizlenmesi.

## Kurulum

GitHub'da **Code → Download ZIP** ile dosyaları indir (veya yayımlanmışsa Releases paketini kullan). ZIP'i kalıcı bir klasöre çıkar. Her tarayıcıda seçilecek klasörün içinde doğrudan `manifest.json` bulunmalı. ZIP dosyası doğrudan yüklenmez. Node.js veya npm kurulumu gerekmez.

| Tarayıcı | Adres çubuğuna yaz | Kurulum |
| --- | --- | --- |
| Google Chrome | `chrome://extensions/` | Geliştirici modu → Paketlenmemiş öğe yükle |
| Brave | `brave://extensions/` | Developer mode → Load unpacked |
| Microsoft Edge | `edge://extensions/` | Geliştirici modu (genelde solda) → Paketlenmemiş yükle |
| Opera / Opera GX | `opera://extensions/` | Developer mode → Load unpacked extension |

Her satır için aynı işlem: adresi aç, geliştirici modunu etkinleştir, paketlenmemiş öğe yükleme butonuyla `manifest.json` içeren klasörü seç. Ardından uzantılar menüsünden simgeyi aç veya araç çubuğuna sabitle. Menü adları sürüme göre farklılık gösterebilir. Chrome 120+ hedeflenir; güncel Chromium tabanlı Brave, Edge ve Opera sürümleri beklenen hedeflerdir ancak dört tarayıcıda da canlı gönderim testi tamamlanmamıştır. Firefox, Safari ve mobil tarayıcılar bu paketin kapsamında değildir.

## Kullanım

1. [WhatsApp Web](https://web.whatsapp.com/) sayfasını aç ve mevcut oturumunu kullan.
2. Gönderilecek sohbeti seç; ilk test için kendi sohbetini kullan.
3. Eklenti simgesine tıkla. WhatsApp içinde panel açılır.
4. Görsel veya video seç, kadrajı sürükle ve yakınlaştırma ayarını yap.
5. Videonun sesini kullan veya ayrı ses ekle. Dalga formundan istediğin aralığı seç; ses ayarlarını düzenle.
6. İstersen yazı, paket ve yazar bilgisi ekle.
7. **Sticker gönder** butonuna bas. İşlem boyunca seçili sohbeti değiştirme.
8. Başarı doğrulanırsa panel gizlenir. Hata veya belirsiz sonuç olursa açık kalır; tekrar göndermeden önce sohbeti kontrol et.

Girdi dosyaları en fazla 150 MiB olabilir. Seçilen ses aralığı 0,2–10 saniyedir. Gönderim kodu WebP ve Ogg için ayrı ayrı 500.000 bayt sınırı uygular. Karmaşık videolarda kalite düşebilir veya dönüştürme başarısız olabilir. Yüzde, işleme aşamalarını gösterir; gerçek ağ yükleme yüzdesi değildir.

## Güncelleme ve kaldırma

Yeni ZIP'i indir, aynı eklenti klasöründeki dosyaları değiştir, uzantılar sayfasında Yenile/Reload düğmesine bas ve WhatsApp Web'i yenile. Alternatif olarak eski sürümü kaldırıp yeni klasörü yükle. Aynı anda iki sürümü etkin bırakma. Otomatik güncelleme yoktur. Kaldırmak için tarayıcının uzantılar sayfasındaki Kaldır/Remove düğmesini kullan.

## Gizlilik ve destek

Medya yerel olarak işlenir, gönder tuşuna basıldığında WhatsApp altyapısına aktarılır. Mikrofon yalnızca kayıt için kullanılır ve izin gerektirebilir. Kaynak kodunda ayrı hesap girişi, telemetri ya da özel sunucu yoktur. Sayfa yenilenince düzenlemeler sıfırlanır. Ayrıntılar: [gizlilik bildirimi](PRIVACY.md), [kurulum ve sorun giderme](docs/INSTALLATION.md), [katkı rehberi](CONTRIBUTING.md), [güvenlik](SECURITY.md).

MIT lisanslı bağımsız bir projedir. WhatsApp veya Meta ile resmî bağlantısı yoktur. Platform kurallarına uy ve paylaşma iznin olan medyayı kullan.
