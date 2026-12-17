# API Dokümantasyonu ve Kullanım Kılavuzu

Temel adres: `http://localhost:3000`. İstek ve yanıtlar JSON biçimindedir. Gövdeli isteklerde
`Content-Type: application/json` başlığı gönderilmelidir. Alan kuralları için [Veri Modeli](VERI_MODELI.md).

## Yanıt biçimi

Başarılı yanıtlarda `success: true` ve `data`, hatalarda `success: false` ve `message` bulunur.
Doğrulama hatalarında alan bazlı `errors` listesi de döner:

```json
{
  "success": false,
  "message": "Doğrulama hatası",
  "errors": [
    { "field": "priority", "message": "priority şu değerlerden biri olmalıdır: low, medium, high" }
  ]
}
```

| Kod | Anlamı |
| --- | --- |
| 200 | İşlem başarılı |
| 201 | Görev oluşturuldu |
| 400 | Eksik veya geçersiz veri |
| 404 | Görev veya endpoint bulunamadı |
| 500 | Beklenmeyen sunucu hatası |

## Görevler

### POST /tasks - Görev ekleme

```json
{
  "title": "Backend API geliştir",
  "description": "Express.js ile CRUD uçlarını yaz",
  "priority": "high",
  "assignee": "Musa",
  "project": "TaskFlow",
  "dueDate": "2026-12-31"
}
```

`title`, `description`, `priority` ve `assignee` zorunludur. Yanıt, `201 Created`:

```json
{
  "success": true,
  "message": "Görev oluşturuldu",
  "data": {
    "id": 6,
    "title": "Backend API geliştir",
    "description": "Express.js ile CRUD uçlarını yaz",
    "status": "pending",
    "priority": "high",
    "assignee": "Musa",
    "project": "TaskFlow",
    "dueDate": "2026-12-31",
    "createdAt": "2026-12-17T15:49:32.100Z",
    "updatedAt": "2026-12-17T15:49:32.100Z"
  }
}
```

### GET /tasks - Görev listeleme

Parametre verilmezse tüm görevler döner: `{ "success": true, "count": 5, "data": [ ... ] }`

| Parametre | Örnek | Açıklama |
| --- | --- | --- |
| `status` | `?status=completed` | Duruma göre filtreler |
| `priority` | `?priority=high` | Önceliğe göre filtreler |
| `assignee` | `?assignee=musa` | Çalışana göre filtreler |
| `project` | `?project=TaskFlow` | Projeye göre filtreler |
| `sort` | `?sort=-createdAt` | Sıralar; `-` azalan demektir |
| `page`, `limit` | `?page=1&limit=10` | Sayfalar; `limit` varsayılan 10, en fazla 100 |

Sıralanabilir alanlar: `id`, `title`, `status`, `priority`, `dueDate`, `createdAt`, `updatedAt`.
Parametreler birlikte kullanılabilir. Sayfalama istendiğinde yanıta şu bilgi eklenir:

```json
"pagination": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
```

### GET /tasks/:id - Görev detayı

Yanıt: `{ "success": true, "data": { ... } }`. Görev yoksa `404`:

```json
{ "success": false, "message": "99 numaralı görev bulunamadı" }
```

### PUT /tasks/:id - Görevin tamamını güncelleme

Gövde `POST` ile aynıdır ve aynı alanlar zorunludur. Gönderilmeyen isteğe bağlı alanlar varsayılana döner
(`status: pending`, `project: null`, `dueDate: null`). Yalnızca bir alanı değiştirmek için `PATCH` kullanın.

### PATCH /tasks/:id - Kısmi güncelleme

```json
{ "status": "completed" }
```

PUT ve PATCH, görevin güncel halini `"message": "Görev güncellendi"` ile döner.

### DELETE /tasks/:id - Görev silme

Silinen görevi `"message": "Görev silindi"` ile döner.

### GET /tasks/search?keyword=backend - Arama

Başlık ve açıklamada büyük/küçük harf duyarsız arar. `keyword` zorunludur.

### GET /tasks/assignee/:assignee - Kullanıcı bazlı listeleme

Örnek: `/tasks/assignee/musa`. Büyük/küçük harf duyarsızdır.

Bu iki uç da `GET /tasks` filtre, sıralama ve sayfalama parametrelerini kabul eder.

## Raporlar

`GET /reports/completed` ve `GET /reports/pending`:

```json
{ "success": true, "data": { "status": "completed", "count": 2 } }
```

`GET /reports/summary`:

```json
{
  "success": true,
  "data": {
    "total": 5,
    "completionRate": 40,
    "overdue": 0,
    "byStatus": { "pending": 2, "in_progress": 1, "completed": 2 },
    "byPriority": { "low": 1, "medium": 2, "high": 2 },
    "byAssignee": [{ "assignee": "Musa", "total": 2, "completed": 2 }]
  }
}
```

`completionRate` yüzde değeridir. `overdue`, son tarihi geçmiş ve tamamlanmamış görev sayısıdır.

## Entegrasyon örneği

Node.js üzerinden görev ekleyip tamamlandı olarak işaretleme:

```js
const API = 'http://localhost:3000';

async function api(method, path, body) {
  const response = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const result = await response.json();
  if (!result.success) throw new Error(result.message);
  return result.data;
}

const task = await api('POST', '/tasks', {
  title: 'Sunumu hazırla',
  description: 'Proje sunumunun slaytları',
  priority: 'medium',
  assignee: 'Ayşe',
});

await api('PATCH', `/tasks/${task.id}`, { status: 'completed' });
```

Tarayıcıda başka bir adresten çalışan bir arayüz için sunucuya CORS desteği eklenmelidir.
