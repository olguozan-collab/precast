# Precast üretim planlama

Precast beton eleman üretimi için planlama uygulaması (Faz 1: üretim planlama). Tek dosyalık bir web sayfasıdır: `index.html`.

## Neler var

- **Ana veriler:** eleman tipleri ve kesitler, kalıplar (dökebildiği kesitler, maksimum boy, bir dökümdeki eleman sayısı, yatak boyu), projeler, eleman listesi (Excel'den yapıştırarak aktarma).
- **Takvim ve vardiya:** tek/çift vardiya, çalışma günleri, tatiller, döküm–söküm süresi.
- **Planlama motoru:** elemanları proje önceliği ve istenen tarihe göre uygun kalıplara en erken boş güne yerleştirir; aynı kesiti döken kalıbı tercih eder; döküldü işaretli elemanlar yeniden planlamada yerinde kalır.
- **Üretim planı:** kalıp bazlı ve proje bazlı iki haftalık görünüm, proje başlangıç/bitiş karşılaştırması, eleman bazında plan.
- **Yeni eleman ekleme:** mevcut plan korunur, yeni proje ve elemanlar her kalıpta mevcut işlerin arkasına eklenir. "Baştan planla" tüm planı yeniden kurar.
- **Kalıpta proje öne alma:** bir kalıpta seçilen projenin dökümleri bir tarihten itibaren öne alınır; diğer projeler duraklar, dökülenler yerinde kalır, kalanlar kaldığı sıradan devam eder. Gantt'ta duraklamalar kesikli çizgiyle görünür.
- **Öteleme:** bir döküm ileri alınınca o kalıptaki (veya tüm plandaki) sonraki dökümler de kayar; geri alınınca araya girer. Günlük döküm ekranından birden fazla kalıp birlikte, istenen iş günü kadar ertelenebilir.
- **Günlük döküm listesi:** döküldü işaretleme, sabah sökülecekler, Excel ve yazdırma çıktısı.
- **Gantt** ve **kalıp doluluğu** ekranları, planın Excel'e aktarılması.
- **Yeni kalıp:** yapımı süren kalıba devreye giriş tarihi girilir; o tarihe kadar planlamada kullanılmaz, Gantt ve plan takviminde "Yapımda" görünür.
- **Kalıp tadilatı:** kalıba tarih ve süreyle tadilat girilir; o günlerde döküm planlanmaz, tadilat sonrası kesit/boy/kapasite değişiyorsa motor o tarihten sonra yeni değerleri kullanır. Mevcut plandaki dökümler tadilat sonrasına kaydırılabilir.
- **Üretim sırası:** elemanlara sıra numarası verilir; motor proje önceliğinden sonra bu sıraya göre döker.
- **Aksesuarlar:** elemanlara gerekli aksesuarlar (cephe kanalı, tij vb.) ve adet başına miktar atanır; toplu atama ve Excel aktarma desteklenir. Beklenen geliş tarihi olan aksesuarı kullanan elemanlar o tarihten önce planlanmaz; günlük döküm listesinde günün aksesuar ihtiyacı görünür.
- **Teklif metrajı:** proje başına tip bazında teklif m³/adet girilir; eleman listesi bu miktarları aşamaz (elle ekleme ve Excel aktarma engellenir).
- **Toplu eleman girişi:** Excel'den yapıştırma veya dosya ile aktarma, indirilebilir şablon; projede aynı poz varsa güncellenir.

## Çalışma ortamı

Sayfa bir Claude Artifact olarak çalışır ve verileri Artifact'ın ortak veritabanında tutar (`window.claude.use("db")`). Koleksiyonlar: `kesitler`, `kaliplar`, `tadilatlar`, `aksesuarlar`, `projeler` (teklif metrajı dahil), `elemanlar`, `ayarlar/genel`, `plankalip/{kalıp}`, `plan/meta`. Bu ortamın dışında açılırsa veriye bağlanamaz ve bunu ekranda belirtir.

Excel çıktısı için SheetJS (cdnjs) gerektiğinde yüklenir.
