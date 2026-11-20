/**
 * Minimal, safe Markdown subset used for page content.
 *
 * Supported blocks:  "## h2", "### h3", paragraphs, "- " / "1. " lists,
 *                    and ":::faq ... :::" blocks with "Q:" / "A:" lines.
 * Supported inline:  **bold**, [text](/internal-or-https-url)
 *
 * The output is a plain data structure rendered by <Prose>. Raw HTML is never
 * interpreted, so content cannot inject markup or scripts.
 */
export type Block =
  | { type: 'h2' | 'h3'; text: string; id: string }
  | { type: 'p'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'faq'; items: { q: string; a: string }[] };

export type Inline =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: Inline[] }
  | { type: 'link'; href: string; children: Inline[] };

export interface ParsedDoc {
  frontmatter: Record<string, string>;
  blocks: Block[];
}

export function parseFrontmatter(src: string): { data: Record<string, string>; body: string } {
  const text = src.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) return { data: {}, body: text };
  const end = text.indexOf('\n---', 4);
  if (end === -1) return { data: {}, body: text };
  const data: Record<string, string> = {};
  for (const line of text.slice(4, end).split('\n')) {
    const m = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!m) continue;
    const [, key, raw] = m;
    let value = raw!.trim();
    if (value.startsWith('"')) {
      try {
        value = JSON.parse(value) as string;
      } catch {
        throw new Error(`Invalid frontmatter value for "${key}": ${value}`);
      }
    }
    data[key!] = value;
  }
  return { data, body: text.slice(end + 4).replace(/^\n+/, '') };
}

export function slugifyHeading(text: string, used: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[*_`[\]()]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'section';
  let id = base;
  let n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

export function parseBlocks(body: string): Block[] {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  const ids = new Set<string>();
  let para: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const flushPara = () => {
    if (para.length) blocks.push({ type: 'p', text: para.join(' ').trim() });
    para = [];
  };
  const flushList = () => {
    if (list && list.items.length) blocks.push(list);
    list = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (line === ':::faq') {
      flushPara();
      flushList();
      const items: { q: string; a: string }[] = [];
      let q = '';
      for (i++; i < lines.length && lines[i]!.trim() !== ':::'; i++) {
        const l = lines[i]!.trim();
        if (l.startsWith('Q:')) q = l.slice(2).trim();
        else if (l.startsWith('A:') && q) {
          items.push({ q, a: l.slice(2).trim() });
          q = '';
        } else if (l && items.length && !q) {
          items[items.length - 1]!.a += ' ' + l;
        }
      }
      if (items.length) blocks.push({ type: 'faq', items });
      continue;
    }
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    const h = line.match(/^(#{2,3})\s+(.+)$/);
    if (h) {
      flushPara();
      flushList();
      const text = h[2]!.trim();
      blocks.push({ type: h[1] === '##' ? 'h2' : 'h3', text, id: slugifyHeading(text, ids) });
      continue;
    }
    const ul = line.match(/^[-•]\s+(.+)$/);
    const ol = line.match(/^\d+[.)]\s+(.+)$/);
    if (ul || ol) {
      flushPara();
      const type = ul ? 'ul' : 'ol';
      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list.items.push((ul ?? ol)![1]!.trim());
      continue;
    }
    flushList();
    para.push(line);
  }
  flushPara();
  flushList();
  return blocks;
}

export function parseMarkdown(src: string): ParsedDoc {
  const { data, body } = parseFrontmatter(src);
  return { frontmatter: data, blocks: parseBlocks(body) };
}

/** Only internal paths, in-page anchors, https, tel: and mailto: links are allowed. */
export function isSafeHref(href: string): boolean {
  return /^(\/(?!\/)|#|https:\/\/|tel:\+?\d|mailto:[^\s@]+@[^\s@]+$)/.test(href);
}

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) });
    if (m[1] !== undefined) {
      out.push({ type: 'strong', children: parseInline(m[1]) });
    } else {
      const href = m[3]!;
      if (isSafeHref(href)) out.push({ type: 'link', href, children: parseInline(m[2]!) });
      else out.push({ type: 'text', value: m[2]! });
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

export function stripInline(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

/** Build a ~155-character meta description from the first substantial paragraph. */
export function deriveDescription(blocks: Block[], max = 158): string {
  const p = blocks.find((b): b is { type: 'p'; text: string } => b.type === 'p' && b.text.length > 60);
  const fallback = blocks.find((b): b is { type: 'p'; text: string } => b.type === 'p');
  const text = stripInline((p ?? fallback)?.text ?? '').replace(/\s+/g, ' ').trim();
  return truncate(text, max);
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s،,.:;–-]+$/, '') + '…';
}
