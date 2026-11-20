#!/usr/bin/env node
/**
 * One-time migration tool: extracts the Arabic content of the legacy static
 * site (./legacy) into structured Markdown files under ./content/ar.
 *
 * The output was reviewed and hand-edited after extraction. Re-running this
 * script will NOT overwrite existing files unless --force is passed.
 *
 * Usage: node scripts/extract-legacy.mjs [--force]
 */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';

const ROOT = path.resolve(import.meta.dirname, '..');
const LEGACY = path.join(ROOT, 'legacy');
const OUT = path.join(ROOT, 'content');
const FORCE = process.argv.includes('--force');

/** Editor/developer notes that leaked into the published legacy pages. */
const EDITOR_NOTES = [
  /ايقونة المزيد/,
  /الصفحه المحولة/,
  /الصورة دى للصفحه/,
  /بتكون الصفحه نفس الشكل/,
  /^بعد ذالك/,
  /طبعا هيظهر فيها/,
];
/** Generic placeholder headings used on every legacy page. */
const PLACEHOLDER_HEADINGS = new Set(['تفاصيل الخدمة']);

const clean = (s) =>
  s
    .replace(/ /g, ' ')
    .replace(/[​-‏﻿]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const isNote = (t) => EDITOR_NOTES.some((re) => re.test(t));
const endsSentence = (t) => /[.!?؟…»"”)]$/.test(t);
const isLeadIn = (t) => /[:：]$/.test(t);
const isShort = (t) => t.length <= 80 && !endsSentence(t) && !isLeadIn(t);

/**
 * Legacy service pages put every line in a <p>. Infer headings and lists:
 * - a paragraph ending with ":" introduces a list of following short lines;
 * - a lone short line followed by prose is a heading;
 * - a run of short lines with no lead-in at the start of the page is a list.
 */
function structureParagraphs(paras) {
  const out = [];
  let i = 0;
  let inList = false;
  while (i < paras.length) {
    const t = paras[i];
    if (isLeadIn(t)) {
      out.push(t, '');
      i++;
      while (i < paras.length && (isShort(paras[i]) || /^[•\-–]/.test(paras[i]))) {
        out.push('- ' + paras[i].replace(/^[•\-–]\s*/, ''));
        i++;
      }
      out.push('');
      continue;
    }
    if (/^[•\-–]/.test(t)) {
      out.push('- ' + t.replace(/^[•\-–]\s*/, ''));
      inList = true;
      i++;
      continue;
    }
    if (inList) {
      out.push('');
      inList = false;
    }
    if (isShort(t)) {
      // collect the run of short lines
      let j = i;
      while (j < paras.length && isShort(paras[j])) j++;
      const run = paras.slice(i, j);
      if (run.length === 1) {
        out.push('## ' + t, '');
      } else if (out.length === 0) {
        run.forEach((r) => out.push('- ' + r));
        out.push('');
      } else {
        out.push('## ' + run[0], '');
        if (run.length === 2) out.push('### ' + run[1], '');
        else {
          run.slice(1).forEach((r) => out.push('- ' + r));
          out.push('');
        }
      }
      i = j;
      continue;
    }
    out.push(t, '');
    i++;
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/** Convert structured legacy markup (h2/h3/ul/li/p/faq) into Markdown. */
function structuredToMarkdown(container) {
  const lines = [];
  const faqs = [];
  const walk = (node) => {
    for (const c of node.childNodes) {
      if (c.nodeType === 3) {
        // Some legacy pages put paragraphs directly in the container without <p>.
        const t = clean(c.text);
        if (t.length > 15 && !isNote(t)) lines.push(t, '');
        continue;
      }
      if (c.nodeType !== 1) {
        continue;
      }
      const tag = c.tagName.toLowerCase();
      const cls = c.getAttribute('class') || '';
      if (cls.includes('faq-item')) {
        const q = clean(c.querySelector('.faq-question')?.text || '');
        const a = clean(
          (c.querySelector('.faq-answer')?.innerHTML || '')
            .replace(/<br\s*\/?>/gi, ' ')
            .replace(/<[^>]+>/g, ' '),
        );
        if (q && a) faqs.push({ q: q.replace(/^\d+\.\s*/, ''), a });
        continue;
      }
      if (cls.includes('articles-slider-section') || cls.includes('articles-slider')) continue;
      if (['h2', 'h3', 'h4'].includes(tag)) {
        const t = clean(c.text);
        if (!t || PLACEHOLDER_HEADINGS.has(t) || isNote(t)) continue;
        if (/الأسئلة الشائعة/.test(t)) continue; // FAQ heading rendered by component
        if (/أحدث المدونات/.test(t)) continue;
        lines.push('', (tag === 'h2' ? '## ' : '### ') + t, '');
      } else if (tag === 'p') {
        const t = clean(c.text);
        if (!t || isNote(t)) continue;
        lines.push(t, '');
      } else if (tag === 'ul' || tag === 'ol') {
        c.querySelectorAll('li').forEach((li) => {
          const t = clean(li.text);
          if (t) lines.push('- ' + t);
        });
        lines.push('');
      } else if (['div', 'section', 'article'].includes(tag)) {
        walk(c);
      }
    }
  };
  walk(container);
  let md = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  if (faqs.length) {
    md += '\n:::faq\n' + faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n') + '\n:::\n';
  }
  return md;
}

function loadPage(rel) {
  const html = fs.readFileSync(path.join(LEGACY, rel), 'utf8');
  const root = parse(html);
  return { root, title: clean(root.querySelector('title')?.text || '') };
}

function mainParagraphs(desc) {
  return desc
    .querySelectorAll('p')
    .map((p) => clean(p.text))
    .filter((t) => t && !isNote(t) && !PLACEHOLDER_HEADINGS.has(t));
}

/**
 * Post-process generated Markdown:
 * - a bullet that ends a list and is immediately followed by a lead-in
 *   paragraph (ending with ":") is really the next section heading;
 * - drop editor artefacts such as "تواصل معنا (CTA)" and leading emoji.
 */
function fixStructure(md) {
  const NL = String.fromCharCode(10);
  const lines = md.split(NL);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/[(]CTA[)][ ]*$/.test(line)) continue;
    const prevIsItem = (out[out.length - 1] || "").startsWith("- ");
    const next = lines[i + 1] ?? "";
    const after = lines[i + 2] ?? "";
    if (line.startsWith("- ") && prevIsItem && next === "" && /[:：]$/.test(after) && !after.startsWith("- ")) {
      out.push("", "## " + line.slice(2));
      continue;
    }
    // "Why choose us?" lines (paragraphs or stray bullets) are section headings.
    const why = line.match(/^(?:- )?(لماذا [^:：]{3,70})$/u);
    if (why) {
      out.push("", "## " + why[1], "");
      continue;
    }
    // Citations of laws/regulations are list items, never headings or loose paragraphs.
    const law = line.match(/^(?:#{2,3} )?((?:قانون اتحادي|القانون الاتحادي|مرسوم بقانون|المرسوم بقانون|قانون رقم|اللوائح|القوانين|القرار الوزاري|قرار مجلس الوزراء)[^:：]*)$/u);
    if (law && law[1].length < 220) {
      out.push("- " + law[1].replace(/[.]$/, ""));
      continue;
    }
    out.push(line.replace(/^(📞|✅|✔️|👉)[ ]*/u, ""));
  }
  return out.join(NL).replace(new RegExp(NL + '{3,}', 'g'), NL + NL);
}

/** Hand-verified corrections of defects in the legacy source text. */
const SOURCE_FIXES = {
  "ar/services/litigation-dispute-resolution.md": [
    ["(التحكيم)", "### التحكيم"],
    // Sentence truncated in the legacy page ("…المعقدة من").
    ["تسوية المنازعات التجارية المعقدة من", "تسوية المنازعات التجارية المعقدة."],
  ],
};

/**
 * Whole-line structural fixes: [exact line, replacement lines]. Used where a
 * heading was rendered as a list item or vice versa in the legacy markup.
 */
const LINE_FIXES = {
  'ar/services/arbitration.md': [
    ['قانون اتحادي رقم (6) لسنة 2018 بشأن التحكيم وتعديلاته بالمرسوم بقانون اتحادي رقم (15) لسنة 2023', ['- قانون اتحادي رقم (6) لسنة 2018 بشأن التحكيم وتعديلاته بالمرسوم بقانون اتحادي رقم (15) لسنة 2023']],
    ['## توفير بيئة قانونية تدعم التحكيم المحلي والدولي، بما يعكس أفضل الممارسات العالمية', ['- توفير بيئة قانونية تدعم التحكيم المحلي والدولي، بما يعكس أفضل الممارسات العالمية']],
    ['العمل وفق القوانين التجارية والمدنية المرتبطة بالعقود والنزاعات التي تخضع للتحكيم', ['- العمل وفق القوانين التجارية والمدنية المرتبطة بالعقود والنزاعات التي تخضع للتحكيم']],
    ['لماذا تختار مكتب جاسم الحمادي للتحكيم؟', ['## لماذا تختار مكتب جاسم الحمادي للتحكيم؟']],
    ['- خطوات التحكيم مع المكتب', ['', '## خطوات التحكيم مع المكتب', '']],
  ],
  'ar/services/banking-cases.md': [
    ['قوانين ولوائح مصرف الإمارات العربية المتحدة المركزي المتعلقة بالقروض، التمويل، وحماية حقوق العملاء', ['- قوانين ولوائح مصرف الإمارات العربية المتحدة المركزي المتعلقة بالقروض، التمويل، وحماية حقوق العملاء']],
    ['اللوائح التنظيمية الخاصة بالبطاقات الائتمانية، الالتزامات المالية، والتحصيل القضائي', ['- اللوائح التنظيمية الخاصة بالبطاقات الائتمانية، الالتزامات المالية، والتحصيل القضائي']],
    ['- لماذا تختار مكتبنا للقضايا المصرفية', ['', '## لماذا تختار مكتبنا للقضايا المصرفية؟', '']],
  ],
};
const LF = String.fromCharCode(10);

function write(rel, frontmatter, body) {
  body = fixStructure(body);
  for (const [from, to] of SOURCE_FIXES[rel] || []) body = body.replace(from, to);
  if (LINE_FIXES[rel]) {
    const fixes = new Map(LINE_FIXES[rel]);
    body = body
      .split(LF)
      .flatMap((l) => fixes.get(l) ?? [l])
      .join(LF);
  }
  const file = path.join(OUT, rel);
  if (fs.existsSync(file) && !FORCE) {
    console.log('skip (exists):', rel);
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const fm = Object.entries(frontmatter)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join('\n');
  fs.writeFileSync(file, `---\n${fm}\n---\n\n${body}`);
  console.log('wrote', rel);
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------
const servicesRegistry = JSON.parse(fs.readFileSync(path.join(OUT, 'services.json'), 'utf8'));

// Detect paragraphs that repeat across many service pages (firm boilerplate).
const paraCounts = new Map();
const servicePages = new Map();
for (const s of servicesRegistry) {
  const { root } = loadPage(`services/service-${s.id}.html`);
  const desc = root.querySelector('.service-desc');
  const paras = desc ? mainParagraphs(desc) : [];
  servicePages.set(s.id, { root, paras, desc });
  new Set(paras).forEach((p) => paraCounts.set(p, (paraCounts.get(p) || 0) + 1));
}
const boilerplate = [...paraCounts].filter(([p, n]) => n >= 3 && p.length > 120).map(([p]) => p);
fs.writeFileSync(
  path.join(ROOT, 'scripts', 'extract-legacy.boilerplate.txt'),
  boilerplate.join('\n\n') + '\n',
);
console.log(`boilerplate paragraphs removed from service pages: ${boilerplate.length}`);

for (const s of servicesRegistry) {
  const { desc, paras } = servicePages.get(s.id);
  const hasStructure = desc && desc.querySelector('h2 ~ h2, h3, ul, .faq-item');
  const body = hasStructure
    ? structuredToMarkdown(desc)
    : structureParagraphs(paras.filter((p) => !boilerplate.includes(p)));
  write(`ar/services/${s.slug}.md`, { title: s.title.ar, legacy: `services/service-${s.id}.html` }, body);
}

// ---------------------------------------------------------------------------
// Standalone pages (structured or paragraph-only)
// ---------------------------------------------------------------------------
const PAGES = [
  ['about.html', 'pages/about.md'],
  ['contact.html', 'pages/contact.md'],
  ['legal-drafting.html', 'pages/legal-drafting.md'],
  ['trademark.html', 'pages/trademark.md'],
  ['trademark-monitoring.html', 'pages/trademark-monitoring.md'],
  ['global-partners.html', 'pages/global-partners.md'],
  ['internal-training.html', 'pages/internal-training.md'],
  ['terms.html', 'pages/terms.md'],
  ['private-notary.html', 'pages/private-notary.md'],
  ['notary.html', 'pages/attestation-services.md'],
  ['articles.html', 'articles/criminal-and-civil-claims.md'],
  ['article1.html', 'articles/influencer-legal-risks-uae.md'],
  ['media-center.html', 'news/bank-loan-default-uae.md'],
  ['news1.html', 'news/service-and-usage-charges-dubai.md'],
  ['news2.html', 'news/artificial-intelligence-legal-framework-uae.md'],
  ['news3.html', 'news/judicial-notifications-uae.md'],
];
for (const [src, dest] of PAGES) {
  const { root, title } = loadPage(src);
  const area = root.querySelector('.service-content-area .container') || root.querySelector('.service-desc');
  const desc = root.querySelector('.service-desc') || area;
  const h1 = clean(root.querySelector('.service-header h1')?.text || title);
  const structured = desc.querySelector('h2 ~ h2, h3, ul, .faq-item');
  const body = structured ? structuredToMarkdown(desc) : structureParagraphs(mainParagraphs(desc));
  write(`ar/${dest}`, { title: h1, legacy: src }, body);
}
