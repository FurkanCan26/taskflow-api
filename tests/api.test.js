const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

// Uygulama yüklenmeden önce ayarlanır: testler gerçek veritabanına ve loga dokunmaz.
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'taskflow-test-'));
process.env.DB_FILE = ':memory:';
process.env.LOG_FILE = path.join(tempDir, 'access.log');

const app = require('../src/app');
const db = require('../src/db/connection');

let server;
let baseUrl;

const validTask = {
  title: 'Backend görevi',
  description: 'API geliştirme',
  priority: 'high',
  assignee: 'Musa',
};

async function request(method, url, body) {
  const response = await fetch(baseUrl + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : body && JSON.stringify(body),
  });
  return { status: response.status, headers: response.headers, body: await response.json() };
}

const createTask = async (overrides) =>
  (await request('POST', '/tasks', { ...validTask, ...overrides })).body.data;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(() => db.exec('DELETE FROM tasks'));

after(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  db.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

// --- CRUD ---

test('POST /tasks görevi oluşturur ve varsayılanları atar', async () => {
  const res = await request('POST', '/tasks', { ...validTask, title: '  Boşluklu başlık  ' });
  assert.equal(res.status, 201);
  assert.equal(res.headers.get('location'), `/tasks/${res.body.data.id}`);
  assert.equal(res.body.data.title, 'Boşluklu başlık');
  assert.equal(res.body.data.status, 'pending');
  assert.equal(res.body.data.project, null);
});

test('GET /tasks sayfalama istenmezse tüm görevleri döner', async () => {
  for (let i = 0; i < 12; i += 1) await createTask();
  const res = await request('GET', '/tasks');
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 12);
  assert.equal(res.body.pagination, undefined);
});

test('GET /tasks/:id görevi döner, yoksa 404, geçersizse 400', async () => {
  const task = await createTask();
  assert.deepEqual((await request('GET', `/tasks/${task.id}`)).body.data, task);
  assert.equal((await request('GET', '/tasks/999999')).status, 404);
  for (const id of ['abc', '0', '-1', '1.5', '1e3']) {
    assert.equal((await request('GET', `/tasks/${id}`)).status, 400, id);
  }
});

test('PUT görevin tamamını değiştirir', async () => {
  const task = await createTask({ project: 'TaskFlow', dueDate: '2026-12-31' });
  const res = await request('PUT', `/tasks/${task.id}`, {
    ...validTask,
    title: 'Yeni',
    status: 'completed',
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.title, 'Yeni');
  assert.equal(res.body.data.status, 'completed');
  assert.equal(res.body.data.project, null);
  assert.equal(res.body.data.createdAt, task.createdAt);
  assert.equal((await request('PUT', `/tasks/${task.id}`, { title: 'Eksik' })).status, 400);
});

test('PATCH yalnızca gönderilen alanı değiştirir', async () => {
  const task = await createTask({ project: 'TaskFlow' });
  const res = await request('PATCH', `/tasks/${task.id}`, { status: 'in_progress' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data, {
    ...task,
    status: 'in_progress',
    updatedAt: res.body.data.updatedAt,
  });
  assert.equal((await request('PATCH', `/tasks/${task.id}`, {})).status, 400);
  const cleared = await request('PATCH', `/tasks/${task.id}`, { project: null });
  assert.equal(cleared.body.data.project, null);
});

test('DELETE görevi kaldırır', async () => {
  const task = await createTask();
  assert.equal((await request('DELETE', `/tasks/${task.id}`)).status, 200);
  assert.equal((await request('GET', `/tasks/${task.id}`)).status, 404);
  assert.equal((await request('DELETE', `/tasks/${task.id}`)).status, 404);
});

test('Olmayan görev güncellenemez', async () => {
  assert.equal((await request('PUT', '/tasks/999999', validTask)).status, 404);
  assert.equal((await request('PATCH', '/tasks/999999', { title: 'Yeni' })).status, 404);
});

// --- Doğrulama ve hatalar ---

test('Eksik alanların tümü tek yanıtta bildirilir', async () => {
  const res = await request('POST', '/tasks', {});
  assert.equal(res.status, 400);
  assert.deepEqual(
    res.body.errors.map((error) => error.field),
    ['title', 'description', 'priority', 'assignee']
  );
});

test('Geçersiz alan değerleri reddedilir', async () => {
  const invalid = [
    { title: 'ab' },
    { title: 123 },
    { title: null },
    { description: '   ' },
    { priority: 'acil' },
    { assignee: 'x' },
    { status: 'bitti' },
    { dueDate: '2026-02-30' },
    { dueDate: '31.12.2026' },
  ];
  for (const override of invalid) {
    const res = await request('POST', '/tasks', { ...validTask, ...override });
    assert.equal(res.status, 400, JSON.stringify(override));
    assert.equal(res.body.errors[0].field, Object.keys(override)[0]);
  }
});

test('Bozuk JSON, nesne olmayan gövde ve bilinmeyen endpoint JSON hata döner', async () => {
  assert.equal((await request('POST', '/tasks', '{bozuk')).status, 400);
  assert.equal((await request('POST', '/tasks', [])).status, 400);
  assert.equal((await request('POST', '/tasks')).status, 400);
  const res = await request('GET', '/olmayan');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});

// --- Filtreleme, arama, sayfalama ---

test('Durum, öncelik ve kişi filtreleri birlikte çalışır', async () => {
  await createTask({ status: 'completed' });
  await createTask({ priority: 'low' });
  await createTask({ assignee: 'Çağrı' });
  assert.equal((await request('GET', '/tasks?status=completed')).body.count, 1);
  assert.equal((await request('GET', '/tasks?priority=high')).body.count, 2);
  assert.equal((await request('GET', '/tasks?status=pending&priority=high')).body.count, 1);
  assert.equal((await request('GET', '/tasks/assignee/musa')).body.count, 2);
  const turkish = await request('GET', `/tasks/assignee/${encodeURIComponent('ÇAĞRI')}`);
  assert.equal(turkish.body.count, 1);
});

test('Arama başlık ve açıklamada, Türkçe harflere uygun çalışır', async () => {
  await createTask({ title: 'ŞEMA TASARIMI', description: 'x' });
  await createTask({ title: 'Diğer', description: 'Yüzde %50' });
  const search = async (word) =>
    (await request('GET', `/tasks/search?keyword=${encodeURIComponent(word)}`)).body.count;
  assert.equal(await search('şema tasarımı'), 1);
  assert.equal(await search('%'), 1);
  assert.equal(await search("' OR 1=1 --"), 0);
  assert.equal((await request('GET', '/tasks/search')).status, 400);
});

test('Sayfalama ve sıralama', async () => {
  for (const priority of ['medium', 'low', 'high']) await createTask({ priority });
  const page = await request('GET', '/tasks?page=2&limit=2');
  assert.equal(page.body.count, 1);
  assert.deepEqual(page.body.pagination, { page: 2, limit: 2, total: 3, totalPages: 2 });

  const sorted = await request('GET', '/tasks?sort=-priority');
  assert.deepEqual(
    sorted.body.data.map((task) => task.priority),
    ['high', 'medium', 'low']
  );
});

test('Geçersiz sorgu parametreleri reddedilir', async () => {
  const invalid = [
    'status=x',
    'priority=x',
    'sort=sifre',
    'page=0',
    'limit=101',
    'limit=abc',
    'status=pending&status=completed',
  ];
  for (const query of invalid) {
    assert.equal((await request('GET', `/tasks?${query}`)).status, 400, query);
  }
});

// --- Raporlar ---

test('Raporlar doğru sayıları döner', async () => {
  const empty = await request('GET', '/reports/summary');
  assert.equal(empty.body.data.completionRate, 0);

  await createTask({ status: 'completed', dueDate: '2020-01-01' });
  await createTask({ dueDate: '2020-01-01' });
  await createTask({ status: 'in_progress', assignee: 'Ayşe' });

  assert.equal((await request('GET', '/reports/completed')).body.data.count, 1);
  assert.equal((await request('GET', '/reports/pending')).body.data.count, 1);
  assert.deepEqual((await request('GET', '/reports/summary')).body.data, {
    total: 3,
    completionRate: 33,
    overdue: 1,
    byStatus: { pending: 1, in_progress: 1, completed: 1 },
    byPriority: { low: 0, medium: 0, high: 3 },
    byAssignee: [
      { assignee: 'Musa', total: 2, completed: 1 },
      { assignee: 'Ayşe', total: 1, completed: 0 },
    ],
  });
});

// --- Logger ---

test('Logger zaman, metot, endpoint ve durum kodunu dosyaya yazar', async () => {
  await request('GET', '/tasks?priority=low');
  await new Promise((resolve) => setTimeout(resolve, 100));
  const log = fs.readFileSync(process.env.LOG_FILE, 'utf8');
  assert.match(log, /\[\d{4}-\d{2}-\d{2}T[\d:.]+Z\] GET \/tasks\?priority=low 200 \d+ms/);
});
