# Proje Tanıtım Dokümanı

**Proje:** TaskFlow - Görev ve Proje Yönetim Sistemi API
**Hazırlayan:** [FurkanCan26](https://github.com/FurkanCan26)
**Eğitim:** Node.js ile Backend Programlama, 2026

## Amaç

TaskFlow, bir yazılım ekibinin görevlerini tek bir yerden yönetmesini sağlayan bir REST API'dir. Arayüzü
yoktur; web, mobil veya masaüstü uygulamaları HTTP üzerinden JSON alışverişi yaparak kullanabilir.

## Senaryo

Bir yazılım şirketinde hangi görevin kimde olduğu ve ne durumda bulunduğu takip edilmek istenmektedir.

1. Ekip lideri bir görev oluşturur, önceliğini belirler ve bir çalışana atar.
2. Çalışan kendi görevlerini listeler, işe başlayınca durumu `in_progress` yapar.
3. İş bitince durum `completed` olur.
4. Ekip lideri özet rapordan tamamlanma oranını ve geciken görevleri görür.

## Temel özellikler

| Özellik | Açıklama |
| --- | --- |
| Görev yönetimi | Ekleme, listeleme, detay, güncelleme, silme |
| Atama | Her görevin bir sorumlusu vardır |
| Durum takibi | `pending`, `in_progress`, `completed` |
| Öncelik | `low`, `medium`, `high` |
| Proje bilgisi | Görevler proje adına göre gruplanıp filtrelenebilir |
| Logger | Tüm istekler konsola ve dosyaya kaydedilir |

İsteğe bağlı bölümden filtreleme, arama, sayfalama, sıralama, doğrulama ve raporlama da eklenmiştir.

## Mimari

```text
İstek → Logger → Route → Doğrulama → Controller → Model → SQLite
                                         ↓
                                    JSON yanıt
```

Her katmanın tek bir sorumluluğu vardır. Örneğin SQL sorguları yalnızca model katmanındadır; veritabanı
değişirse route ve controller kodları etkilenmez. Herhangi bir katmanda oluşan hata, merkezi hata
middleware'inde aynı biçimde JSON yanıta çevrilir.

## Teknik tercihler

- **SQLite:** Gerçek bir SQL veritabanıdır ve tek dosyada çalışır. Ayrı sunucu veya şifre gerektirmediği
  için proje indirildiği gibi çalıştırılabilir.
- **Parametreli sorgular:** Kullanıcıdan gelen değerler SQL metnine eklenmez, böylece SQL injection önlenir.
- **PUT ve PATCH ayrımı:** PUT görevin tamamını, PATCH yalnızca gönderilen alanları değiştirir.

## Kapsam dışı

Kullanıcı girişi ve yetkilendirme bu sürümde yoktur. Çalışan ve proje bilgileri ayrı tablolarda değil,
görev üzerinde metin olarak tutulur. Bunlar projenin doğal geliştirme adımlarıdır.
