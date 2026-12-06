/**
 * SEO articles live in content/articles as  YYYY-MM-DD-web-address.md :
 *
 *   ---
 *   title: How to choose a PG near Q-City
 *   description: One or two sentences shown in Google results (about 150 letters).
 *   image: web-address.jpg        # optional cover picture in content/articles/images/
 *   ---
 *   The article text in markdown…
 *
 * The date and the web address come from the file name. Shared by the build and the admin.
 */
import YAML from 'yaml';

export interface ArticleFront {
  title: string;
  description: string;
  image?: string;
}

export const ARTICLE_NAME = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;

export function parseArticleFile(name: string): { date: string; slug: string } | null {
  const m = ARTICLE_NAME.exec(name);
  if (!m || Number.isNaN(Date.parse(m[1]))) return null;
  return { date: m[1], slug: m[2] };
}

export function splitFrontMatter(text: string): { front: Record<string, unknown>; body: string } {
  const m = /^﻿?---\s*\n([\s\S]*?)\n---\s*(?:\n|$)([\s\S]*)$/.exec(text.replace(/\r\n/g, '\n'));
  if (!m) return { front: {}, body: text };
  let front: Record<string, unknown> = {};
  try {
    front = (YAML.parse(m[1]) ?? {}) as Record<string, unknown>;
  } catch {
    front = {};
  }
  return { front, body: m[2] };
}

export function buildArticleFile(f: ArticleFront, body: string): string {
  const front: Record<string, string> = { title: f.title.trim(), description: f.description.trim() };
  if (f.image) front.image = f.image;
  return `---\n${YAML.stringify(front, { lineWidth: 0 }).trimEnd()}\n---\n\n${body.replace(/\r\n/g, '\n').trim()}\n`;
}

/** "How to Choose a PG near Q-City!" → "how-to-choose-a-pg-near-q-city" */
export function slugFromTitle(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .reduce((acc, w) => (acc.length + w.length + 1 <= 60 ? (acc ? acc + '-' : '') + w : acc), '');
}
