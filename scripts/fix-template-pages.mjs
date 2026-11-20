#!/usr/bin/env node
/**
 * One-time structural fix for Arabic service pages written from the same
 * legacy template (services 33–53). The legacy HTML put every line in <p>,
 * so the extractor could not tell section headings from list items. This
 * script only moves lines between heading/list/paragraph roles; it never
 * changes wording.
 *
 *  - drops a leading SEO title line ("… | مكتب جاسم الحمادي للمحاماة"), which
 *    duplicates the page H1 / <title>;
 *  - "- خدمات … في دبي والإمارات" inside a list → "## …" section heading;
 *  - the following one-line items / "## " headings in that section that are
 *    followed by a description paragraph → "### " sub-headings;
 *  - "## خبرة …" right after a "## لماذا …؟" heading → "### ";
 *  - "- منهجيت…/منهجية…" → "## " heading.
 *
 * Usage: node scripts/fix-template-pages.mjs content/ar/services/<file>.md …
 */
import fs from 'node:fs';

const NL = String.fromCharCode(10);

export function fixTemplate(src) {
  const [, fm, bodyRaw] = src.split(/^---$/m);
  let lines = bodyRaw.split(NL);
  // Drop the SEO title line (first non-empty line).
  const first = lines.findIndex((l) => l.trim() !== '');
  if (first !== -1 && /[|]\s*مكتب جاسم الحمادي/u.test(lines[first])) lines.splice(first, 1);

  const out = [];
  let inServices = false;
  const nextNonEmpty = (i) => {
    for (let j = i + 1; j < lines.length; j++) if (lines[j].trim() !== '') return lines[j];
    return '';
  };
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const t = line.trim();
    const item = t.startsWith('- ') ? t.slice(2) : null;
    const next = nextNonEmpty(i);
    const nextIsPara = next && !/^(- |#{2,3} |\d+\. )/.test(next.trim());

    if (item && /^(خدمات|خدماتنا) /u.test(item) && !/[:：.]/.test(item) && next.trim().startsWith('- ')) {
      // Section heading stuck at the end of a list, followed by the first sub-service.
      out.push('', '## ' + item, '');
      inServices = true;
      continue;
    }
    if (item && /^منهجي/u.test(item)) {
      out.push('', '## ' + item, '');
      inServices = false;
      continue;
    }
    if (/^## لماذا/u.test(t)) inServices = false;
    if (inServices && item && item.length < 70 && !/[:：.]/.test(item) && nextIsPara) {
      out.push('', '### ' + item, '');
      continue;
    }
    if (inServices && /^## /.test(t) && nextIsPara) {
      out.push('### ' + t.slice(3));
      continue;
    }
    if (/^## (خبرة|خبرتنا)/u.test(t)) {
      const prev = out.filter((l) => l.trim() !== '').pop() || '';
      if (/^## لماذا/u.test(prev)) {
        out.push('### ' + t.slice(3));
        continue;
      }
    }
    out.push(line);
  }
  const body = out.join(NL).replace(new RegExp(NL + '{3,}', 'g'), NL + NL);
  return `---${fm}---${body.startsWith(NL) ? '' : NL}${body}`;
}

for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f, 'utf8');
  const next = fixTemplate(src);
  if (next !== src) {
    fs.writeFileSync(f, next);
    console.log('fixed', f);
  }
}
