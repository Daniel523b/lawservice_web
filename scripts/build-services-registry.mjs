// One-time helper used during migration to create content/services.json.
import fs from 'node:fs';
import { parse } from 'node-html-parser';
const rows = fs.readFileSync(new URL('./services-table.txt', import.meta.url), 'utf8').trim().split('\n').map((l) => {
  const [id, slug, category, en] = l.split('|');
  return { id: +id, slug, category, en };
});
const svcIndex = parse(fs.readFileSync('legacy/services.html', 'utf8'));
const cardImg = new Map();
svcIndex.querySelectorAll('.service-card').forEach((c) => {
  const href = c.querySelector('a')?.getAttribute('href') || '';
  const m = href.match(/service-(\d+)\.html/);
  if (m) cardImg.set(+m[1], c.querySelector('img')?.getAttribute('src'));
});
// Spelling fixes applied to Arabic titles (documented in AUDIT_REPORT.md)
const FIX = [
  [/^الإستشارات/, 'الاستشارات'], [/الأستشارات/, 'الاستشارات'], [/المنازاعات/, 'المنازعات'],
  [/الاتصلات/, 'الاتصالات'], [/تشوية/, 'تشويه'], [/الادمان/, 'الإدمان'], [/الاموال/, 'الأموال'],
  [/الابعاد/, 'الإبعاد'], [/والافراد/, 'والأفراد'], [/\s*\|.*$/, ''],
];
const imgs = new Set(fs.readdirSync('legacy/assets/images'));
const norm = (s) => s.normalize('NFC').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\.jpg|\.png|\.jpeg/, '').replace(/\s*\(1\)/, '');
const out = rows.map((r) => {
  const page = parse(fs.readFileSync(`legacy/services/service-${r.id}.html`, 'utf8'));
  let ar = page.querySelector('h1').text.replace(/\s+/g, ' ').trim();
  for (const [re, to] of FIX) ar = ar.replace(re, to);
  let src = (cardImg.get(r.id) || '').replace(/^assets\/images\//, '');
  if (!imgs.has(src)) {
    const want = norm(src || ar.replace(/\s+/g, '-'));
    src = [...imgs].find((f) => norm(f) === want) || [...imgs].find((f) => norm(f).includes(norm(ar.replace(/\s+/g, '-')))) || null;
  }
  return { id: r.id, slug: r.slug, category: r.category, title: { ar, en: r.en }, legacyImage: src };
});
fs.writeFileSync('content/services.json', JSON.stringify(out, null, 2) + '\n');
console.log(out.filter((o) => !o.legacyImage).map((o) => o.id + ' ' + o.title.ar));
