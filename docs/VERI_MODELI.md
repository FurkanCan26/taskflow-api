# Veri Modeli

Veriler SQLite veritabanında, `tasks` tablosunda tutulur. Şema: [`src/db/schema.sql`](../src/db/schema.sql)

| API alanı | Sütun | Tip | Zorunlu | Kural |
| --- | --- | --- | --- | --- |
| `id` | `id` | INTEGER | Otomatik | Birincil anahtar, silinen id tekrar kullanılmaz |
| `title` | `title` | TEXT | Evet | 3-100 karakter |
| `description` | `description` | TEXT | Evet | 1-1000 karakter |
| `priority` | `priority` | TEXT | Evet | `low`, `medium`, `high` |
| `assignee` | `assignee` | TEXT | Evet | 2-50 karakter |
| `status` | `status` | TEXT | Hayır | `pending` (varsayılan), `in_progress`, `completed` |
| `project` | `project` | TEXT | Hayır | 2-100 karakter veya `null` |
| `dueDate` | `due_date` | TEXT | Hayır | `YYYY-AA-GG` veya `null` |
| `createdAt` | `created_at` | TEXT | Otomatik | ISO 8601, UTC |
| `updatedAt` | `updated_at` | TEXT | Otomatik | ISO 8601, UTC |

Kurallar iki yerde denetlenir: doğrulama middleware'i kullanıcıya anlaşılır hata mesajı verir, tablodaki
`CHECK` kısıtları ise hatalı verinin veritabanına girmesini engeller. Tarih biçimini yalnızca middleware denetler.

`status` ve `priority` sütunlarında, filtrelemeyi hızlandırmak için indeks vardır.
