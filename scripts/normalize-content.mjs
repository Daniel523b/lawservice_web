#!/usr/bin/env node
/**
 * Idempotent clean-up of content Markdown (both languages):
 *  - "Label: description" lines (as paragraphs, bullets or mis-detected
 *    headings) become "- **Label:** description" list items;
 *  - consecutive list items separated only by blank lines are merged into one list.
 * FAQ blocks (:::faq … :::) and frontmatter are left untouched.
 *
 * Usage: node scripts/normalize-content.mjs [files…]   (default: all of content/)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', 'content');
const NL = String.fromCharCode(10);
const LABEL = /^(?:- |## |### )?(?!\*\*)([^:：*\n]{2,60}?)\s*[:：]\s+(\S.*)$/u;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : [];
  });
}

export function normalize(src) {
  const lines = src.split(NL);
  const out = [];
  let inFm = false;
  let fmDone = false;
  let inFaq = false;
  let afterLeadIn = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && line === '---') {
      inFm = true;
      out.push(line);
      continue;
    }
    if (inFm) {
      out.push(line);
      if (line === '---') {
        inFm = false;
        fmDone = true;
      }
      continue;
    }
    if (line.trim() === ':::faq') inFaq = true;
    if (inFaq) {
      out.push(line);
      if (line.trim() === ':::') inFaq = false;
      continue;
    }
    // After a lead-in paragraph ending with ":", short sentence paragraphs are list items.
    const trimmed = line.trim();
    const isHeadingLine = /^#{2,3} /.test(trimmed);
    if (trimmed === '') {
      out.push(line);
      continue;
    }
    // afterLeadIn: false | 'pending' (just saw a lead-in) | true (lead-in followed by paragraphs).
    const isListItem = trimmed.startsWith('- ') || /^[0-9]+[.)] /.test(trimmed);
    if (afterLeadIn === 'pending') afterLeadIn = isListItem ? false : true;
    if (isHeadingLine) afterLeadIn = false;
    else if (/[:：]$/.test(trimmed) && !trimmed.startsWith('- ')) {
      afterLeadIn = 'pending';
      out.push(line);
      continue;
    } else if (afterLeadIn === true && !isListItem) {
      const concluding = /^(و|يتيح|تعكس|هذه|هذا|هدفنا|This |These |Our aim|In short)/u.test(trimmed);
      if (trimmed.length < 220 && !concluding) {
        out.push('- ' + trimmed.replace(/[.]$/, ''));
        continue;
      }
      afterLeadIn = false;
    }
    const m = line.match(LABEL);
    // Only treat as a label when the label is short relative to the text and has no sentence punctuation.
    const isHeading = isHeadingLine;
    const leadIn = m && /(?:^|[ ])(إلى|الى|من|في|مثل|التالية|التالي|يلي|تشمل|منها|ومنها|including|include|such as|follows|following)[ ]*$/iu.test(m[1].trim());
    if (m && !leadIn && !/^(The|We|Our|This|It|In|If) /.test(m[1].trim()) && !/[.،,؟?!"“”«»]/.test(m[1]) && m[1].trim().split(/ +/).length <= 8 && m[2].length >= 12 && !isHeading) {
      out.push(`- **${m[1].trim()}:** ${m[2].trim()}`);
      continue;
    }
    out.push(line);
  }
  // Merge list items separated by blank lines.
  const merged = [];
  for (let i = 0; i < out.length; i++) {
    if (out[i] === '' && merged.length && merged[merged.length - 1].startsWith('- ')) {
      let j = i;
      while (j < out.length && out[j] === '') j++;
      if (j < out.length && out[j].startsWith('- ')) {
        i = j - 1;
        continue;
      }
    }
    merged.push(out[i]);
  }
  void fmDone;
  return merged.join(NL);
}

const files = process.argv.slice(2).length ? process.argv.slice(2) : [...walk(path.join(ROOT, 'ar')), ...walk(path.join(ROOT, 'en'))];
let changed = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const next = normalize(src);
  if (next !== src) {
    fs.writeFileSync(f, next);
    changed++;
  }
}
console.log(`normalize-content: ${changed} of ${files.length} files changed`);
