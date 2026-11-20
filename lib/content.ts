import fs from 'node:fs';
import path from 'node:path';
import servicesJson from '@/content/services.json';
import postsJson from '@/content/posts.json';
import pagesJson from '@/content/pages.json';
import teamJson from '@/content/team.json';
import type { Locale } from './i18n';
import { type Block, deriveDescription, parseMarkdown } from './markdown';

export type ServiceCategory = 'business' | 'disputes' | 'individuals' | 'criminal' | 'documents';
export const categoryOrder: ServiceCategory[] = ['business', 'disputes', 'individuals', 'criminal', 'documents'];

export interface Service {
  id: number;
  slug: string;
  category: ServiceCategory;
  title: Record<Locale, string>;
  legacyImage: string | null;
}
export interface Post {
  slug: string;
  kind: 'article' | 'news';
  image: string;
  related: string[];
  legacy: string;
}
export interface ContentPage {
  slug: string;
  image: string;
  widget?: 'attestation';
  related: string[];
  legacy: string;
}
export interface TeamMember {
  id: string;
  name: Record<Locale, string>;
  role: Record<Locale, string>;
  image: string | null;
}

export const services = servicesJson as Service[];
export const posts = postsJson as Post[];
export const contentPages = pagesJson as ContentPage[];
export const team = teamJson as TeamMember[];

export interface Doc {
  title: string;
  description: string;
  blocks: Block[];
  /** Set in frontmatter when a page still needs legal/editorial review. */
  review?: string;
}

const CONTENT_DIR = path.join(process.cwd(), 'content');
const cache = new Map<string, Doc>();

export function loadDoc(locale: Locale, collection: string, slug: string): Doc {
  const key = `${locale}/${collection}/${slug}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const file = path.join(CONTENT_DIR, locale, collection, `${slug}.md`);
  if (!fs.existsSync(file)) {
    throw new Error(`Missing content file: content/${key}.md`);
  }
  const { frontmatter, blocks } = parseMarkdown(fs.readFileSync(file, 'utf8'));
  if (!frontmatter.title) throw new Error(`Missing title in content/${key}.md`);
  const doc: Doc = {
    title: frontmatter.title,
    description: frontmatter.description || deriveDescription(blocks),
    blocks,
    review: frontmatter.review,
  };
  cache.set(key, doc);
  return doc;
}

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const getPost = (slug: string, kind?: Post['kind']) =>
  posts.find((p) => p.slug === slug && (!kind || p.kind === kind));
export const getContentPage = (slug: string) => contentPages.find((p) => p.slug === slug);

export function servicesByCategory(): { category: ServiceCategory; items: Service[] }[] {
  return categoryOrder.map((category) => ({
    category,
    items: services.filter((s) => s.category === category),
  }));
}

/** Pick related services: same category, nearest by legacy order, excluding the current one. */
export function relatedServices(service: Service, count = 3): Service[] {
  return services
    .filter((s) => s.category === service.category && s.slug !== service.slug)
    .sort((a, b) => Math.abs(a.id - service.id) - Math.abs(b.id - service.id))
    .slice(0, count);
}

export const featuredServiceSlugs = [
  'corporate-business-law',
  'real-estate-law',
  'criminal-cases',
  'family-personal-status',
  'labour-employment-law',
  'debt-collection',
] as const;
