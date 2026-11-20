import { describe, expect, it } from 'vitest';
import { deriveDescription, isSafeHref, parseBlocks, parseInline, parseMarkdown, truncate } from '@/lib/markdown';

describe('parseBlocks', () => {
  it('parses headings, paragraphs, lists and FAQ blocks', () => {
    const blocks = parseBlocks(
      ['## Title', '', 'Para one', 'continues.', '', '- a', '- b', '', '1. x', '2. y', '', ':::faq', 'Q: Why?', 'A: Because.', ':::'].join('\n'),
    );
    expect(blocks.map((b) => b.type)).toEqual(['h2', 'p', 'ul', 'ol', 'faq']);
    expect(blocks[1]).toEqual({ type: 'p', text: 'Para one continues.' });
    expect(blocks[4]).toEqual({ type: 'faq', items: [{ q: 'Why?', a: 'Because.' }] });
  });

  it('creates unique heading ids, including for Arabic text', () => {
    const blocks = parseBlocks('## قانون العمل\n\n## قانون العمل\n');
    const ids = blocks.map((b) => ('id' in b ? b.id : ''));
    expect(ids[0]).toBe('قانون-العمل');
    expect(ids[1]).toBe('قانون-العمل-2');
  });

  it('never interprets raw HTML', () => {
    const blocks = parseBlocks('<script>alert(1)</script>');
    expect(blocks).toEqual([{ type: 'p', text: '<script>alert(1)</script>' }]);
  });
});

describe('frontmatter', () => {
  it('reads JSON-quoted values', () => {
    const doc = parseMarkdown('---\ntitle: "A: \\"quoted\\""\nlegacy: "x.html"\n---\n\nBody\n');
    expect(doc.frontmatter.title).toBe('A: "quoted"');
    expect(doc.blocks).toHaveLength(1);
  });
});

describe('inline parsing and link safety', () => {
  it('parses bold and links', () => {
    expect(parseInline('a **b** [c](/d/)')).toEqual([
      { type: 'text', value: 'a ' },
      { type: 'strong', children: [{ type: 'text', value: 'b' }] },
      { type: 'text', value: ' ' },
      { type: 'link', href: '/d/', children: [{ type: 'text', value: 'c' }] },
    ]);
  });

  it.each([
    ['/about/', true],
    ['https://example.com', true],
    ['tel:+971564668807', true],
    ['mailto:info@lawservice.ae', true],
    ['javascript:alert(1)', false],
    ['//evil.example', false],
    ['http://insecure.example', false],
    ['data:text/html,x', false],
  ])('isSafeHref(%s) = %s', (href, ok) => {
    expect(isSafeHref(href)).toBe(ok);
  });

  it('drops unsafe links to plain text', () => {
    expect(parseInline('[x](javascript:alert(1))')).toEqual([{ type: 'text', value: 'x' }, { type: 'text', value: ')' }]);
  });
});

describe('descriptions', () => {
  it('uses the first substantial paragraph and truncates on a word boundary', () => {
    const long = 'word '.repeat(60).trim() + '.';
    const d = deriveDescription(parseBlocks(`Short.\n\n${long}`));
    expect(d.length).toBeLessThanOrEqual(158);
    expect(d.endsWith('…')).toBe(true);
  });
  it('truncate leaves short strings alone', () => {
    expect(truncate('abc', 10)).toBe('abc');
  });
});
