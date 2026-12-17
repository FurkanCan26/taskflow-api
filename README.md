# TaskFlow API

Bir yazılım ekibinin görevlerini oluşturmasını, çalışanlara atamasını ve takip etmesini sağlayan REST API.
Node.js ile Backend Programlama eğitiminin bitirme projesidir.

**Teknolojiler:** Node.js, Express 5, SQLite (better-sqlite3)

## Kurulum

Gereksinim: [Node.js](https://nodejs.org) 22 veya üzeri. Veritabanı için ayrıca bir program kurmak gerekmez.

```bash
# 1. Projeyi indirin
git clone https://github.com/FurkanCan26/taskflow-api.git
cd taskflow-api

# 2. Bağımlılıkları kurun
npm install

# 3. Örnek görevleri ekleyin (isteğe bağlı)
npm run seed

# 4. Sunucuyu başlatın
npm start
```

API `http://localhost:3000` adresinde çalışır. Veritabanı dosyası (`data/taskflow.db`) ve tablolar ilk
çalıştırmada otomatik oluşur. Sunucuyu durdurmak için `Ctrl+C` kullanın.

| Komut | Açıklama |
| --- | --- |
| `npm start` | Sunucuyu başlatır |
| `npm run dev` | Kod değiştikçe yeniden başlayan geliştirme modu |
| `npm run seed` | Veritabanı boşsa 5 örnek görev ekler |
| `npm test` | Otomatik testleri çalıştırır |

Port, veritabanı veya log dosyasının yolunu değiştirmek için `.env.example` dosyasını `.env` adıyla
kopyalayıp düzenleyin.

## Endpoint'ler

| Metot | Endpoint | Açıklama |
| --- | --- | --- |
| POST | `/tasks` | Görev ekler |
| GET | `/tasks` | Görevleri listeler |
| GET | `/tasks/:id` | Görev detayını getirir |
| PUT | `/tasks/:id` | Görevin tamamını günceller |
| PATCH | `/tasks/:id` | Yalnızca gönderilen alanları günceller |
| DELETE | `/tasks/:id` | Görevi siler |
| GET | `/tasks/search?keyword=backend` | Başlık ve açıklamada arar |
| GET | `/tasks/assignee/:assignee` | Bir çalışanın görevlerini listeler |
| GET | `/reports/completed` | Tamamlanan görev sayısı |
| GET | `/reports/pending` | Bekleyen görev sayısı |
| GET | `/reports/summary` | Genel özet |

Listeler `status`, `priority`, `assignee`, `project`, `sort`, `page` ve `limit` parametrelerini destekler.
Örnek: `/tasks?status=pending&priority=high&sort=-createdAt&page=1&limit=10`

## Klasör yapısı

```text
src/
├── server.js        Sunucuyu başlatır
├── app.js           Express uygulaması ve middleware sırası
├── config/          Ortam ayarları ve sabitler
├── db/              Veritabanı bağlantısı, tablo şeması, örnek veri
├── routes/          URL'leri controller'lara bağlar
├── middleware/      Logger, doğrulama, hata yönetimi
├── controllers/     İsteği işler, yanıtı oluşturur
├── models/          SQL sorguları
└── utils/           Yardımcı fonksiyonlar
tests/               Otomatik testler
postman/             Postman koleksiyonu
docs/                Dokümanlar ve ekran görüntüleri
```

Bir isteğin izlediği yol: `logger → route → doğrulama → controller → model → SQLite`

## Logger

Her istek konsola ve `logs/access.log` dosyasına yazılır:

```text
[2026-12-17T15:49:35.454Z] GET /tasks/3 200 1ms
```

## Postman ile test

1. Sunucuyu `npm start` ile başlatın.
2. Postman'de **Import** ile `postman/TaskFlow.postman_collection.json` dosyasını açın.
3. **1 - CRUD (Zorunlu)** klasöründeki istekleri sırayla gönderin.

## Dokümanlar

- [Proje Tanıtım Dokümanı](docs/PROJE_TANITIM.md)
- [Veri Modeli](docs/VERI_MODELI.md)
- [API Dokümantasyonu ve Kullanım Kılavuzu](docs/API.md)
- [Test Senaryoları](docs/TEST_SENARYOLARI.md)
- [Postman Ekran Görüntüleri](docs/ekran-goruntuleri/README.md)
