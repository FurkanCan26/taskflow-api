# Test Senaryoları

Aşağıdaki senaryolar [Postman koleksiyonunda](../postman/TaskFlow.postman_collection.json) hazırdır.
CRUD senaryoları sırayla çalıştırılmalıdır: ilk istek, oluşan görevin id değerini sonrakiler için saklar.

| No | Senaryo | İstek | Beklenen |
| --- | --- | --- | --- |
| 1 | Görev ekleme | `POST /tasks` | 201, durum `pending` |
| 2 | Görev listeleme | `GET /tasks` | 200, görev dizisi |
| 3 | Görev detayı | `GET /tasks/:id` | 200, istenen görev |
| 4 | Görev güncelleme | `PUT /tasks/:id` | 200, yeni değerler |
| 5 | Kısmi güncelleme | `PATCH /tasks/:id` | 200, yalnızca durum değişir |
| 6 | Görev silme | `DELETE /tasks/:id` | 200, silinen görev |
| 7 | Silinen görevi isteme | `GET /tasks/:id` | 404 |
| 8 | Duruma göre filtre | `GET /tasks?status=completed` | 200, hepsi `completed` |
| 9 | Önceliğe göre filtre | `GET /tasks?priority=high` | 200, hepsi `high` |
| 10 | Arama | `GET /tasks/search?keyword=backend` | 200 |
| 11 | Kullanıcı bazlı listeleme | `GET /tasks/assignee/musa` | 200 |
| 12 | Sayfalama | `GET /tasks?page=1&limit=10` | 200, `pagination` bilgisi |
| 13 | Sıralama | `GET /tasks?sort=createdAt` | 200 |
| 14 | Eksik alan | `POST /tasks` | 400, dört alan hatası |
| 15 | Geçersiz öncelik | `POST /tasks` | 400 |
| 16 | Bozuk JSON | `POST /tasks` | 400 |
| 17 | Geçersiz id | `GET /tasks/abc` | 400 |
| 18 | Olmayan endpoint | `GET /olmayan` | 404 |
| 19 | Tamamlanan sayısı | `GET /reports/completed` | 200 |
| 20 | Bekleyen sayısı | `GET /reports/pending` | 200 |
| 21 | Genel özet | `GET /reports/summary` | 200 |

## Otomatik testler

`npm test` komutu [`tests/api.test.js`](../tests/api.test.js) dosyasındaki 16 testi bellek içi bir
veritabanında çalıştırır; gerçek veriler etkilenmez. Bu testler CRUD, doğrulama, filtreleme, Türkçe karakterli
arama, raporlar ve logger çıktısını kapsar.
