# SONİK KENT — Saha Kaydı & Akustik Not Defteri

**Sonik Kent**, kentlerin görsel mimarisinin yanı sıra işitsel ekolojisini (soundscape) de belgelemek amacıyla geliştirilmiş, tarayıcı tabanlı bir saha kaydı ve akustik not defteri uygulamasıdır.

## Ekran Görüntüsü
![Sonik Kent Uygulama Ekran Görüntüsü](./screenshot.png)

## Özellikler
- **Saha Kaydı Ekleme & Silme:** Semt, koordinat, tarih, tahmini desibel (dBA), ses ekolojisi sınıfı ve spektral notlar ile kayıt oluşturma.
- **LocalStorage Kalıcılığı:** Eklenen tüm veriler tarayıcı hafızasında (`localStorage`) otomatik olarak saklanır, sayfa yenilendiğinde kaybolmaz.
- **Dinamik Özet İstatistikler:** Toplam kayıt noktası, ortalama ses şiddeti (dBA) ve en yüksek ses eşiğine sahip lokasyonun anlık hesaplanması.
- **Kategori Bazlı Filtreleme & Arama:** Deniz/Vapur, Raylı Sistem, Kentsel Yankı, Rüzgâr & Doğa ve Mekanik Uğultu rozetlerine göre filtreleme.
- **JSON Veri Dışa Aktarımı:** Toplanan saha verilerini tek tıkla `.json` formatında indirme.

## Kullanılan Teknolojiler
- **React 19 (Vite)** — Bileşen tabanlı arayüz ve durum yönetimi (`useState`, `useEffect`, `useMemo`)
- **Tailwind CSS** — Neo-brutalist arayüz tasarımı ve duyarlı (responsive) ızgara sistemi
- **Web Storage API (`localStorage`)** — İstemci taraflı kalıcı veri saklama

## Kurulum ve Çalıştırma

```bash
git clone [https://github.com/KULLANICI_ADIN/sonik-kent-log.git](https://github.com/KULLANICI_ADIN/sonik-kent-log.git)
cd sonik-kent-log
npm install
npm run dev