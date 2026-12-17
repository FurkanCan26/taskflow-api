/**
 * Büyük/küçük harf duyarsız karşılaştırma için metni sadeleştirir.
 * SQLite'ın LOWER() fonksiyonu yalnızca ASCII harfleri çevirir; "Ç", "Ş", "İ" gibi
 * harfler için bu fonksiyon kullanılır. "ı" ve "i" aynı kabul edilir ki
 * "API" araması "api" metnini de bulsun.
 */
function normalizeText(value) {
  if (value === null || value === undefined) return '';
  return String(value).toLocaleLowerCase('tr').replaceAll('ı', 'i');
}

module.exports = normalizeText;
