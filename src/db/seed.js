const db = require('./connection');
const Task = require('../models/task.model');

const sampleTasks = [
  ['Backend mimarisini tasarla', 'Katmanlı klasör yapısını ve API sözleşmesini hazırla', 'completed', 'high', 'Musa', 'TaskFlow', '2026-12-10'],
  ['Görev CRUD uçlarını geliştir', 'Ekleme, listeleme, detay, güncelleme ve silme uçları', 'in_progress', 'high', 'Ayşe', 'TaskFlow', '2026-12-28'],
  ['Logger middleware yaz', 'Tüm istekleri konsola ve dosyaya kaydet', 'completed', 'medium', 'Musa', 'TaskFlow', '2026-12-12'],
  ['Postman testlerini hazırla', 'CRUD uçları için koleksiyon oluştur', 'pending', 'medium', 'Çağrı', 'TaskFlow', '2026-12-30'],
  ['Mobil giriş ekranını tasarla', 'Giriş ve şifre sıfırlama ekranlarının taslağı', 'pending', 'low', 'Ayşe', 'Mobil Uygulama', null],
];

const { total } = Task.findAll();

if (total > 0) {
  console.log(`Veritabanında zaten ${total} görev var, örnek veri eklenmedi.`);
} else {
  const insertAll = db.transaction(() => {
    for (const [title, description, status, priority, assignee, project, dueDate] of sampleTasks) {
      Task.create({ title, description, status, priority, assignee, project, dueDate });
    }
  });
  insertAll();
  console.log(`${sampleTasks.length} örnek görev eklendi.`);
}

db.close();
