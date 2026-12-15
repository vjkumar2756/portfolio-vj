import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';

export type WritingEntry = CollectionEntry<'writing'>;

export function getArticleDate(article: WritingEntry): Date | undefined {
  return article.data.publishedAt ?? article.data.pubDate;
}

export function getArticleUpdatedDate(article: WritingEntry): Date | undefined {
  return article.data.updatedAt ?? article.data.updatedDate;
}

export function getArticleExcerpt(article: WritingEntry): string {
  return article.data.excerpt ?? article.data.description ?? '';
}

export function getArticleCover(article: WritingEntry): string | undefined {
  return article.data.coverImage ?? article.data.cover;
}

export function getReadingTime(body?: string): string {
  if (!body) return '1 min read';
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ')
    .trim();
  const words = text ? text.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}

export async function getPublishedArticles(): Promise<WritingEntry[]> {
  const entries = await getCollection('writing', ({ data }) => !data.draft);
  return entries.sort((a, b) => {
    const aFeatured = a.data.featured ? 1 : 0;
    const bFeatured = b.data.featured ? 1 : 0;
    if (aFeatured !== bFeatured) return bFeatured - aFeatured;
    const aTime = getArticleDate(a)?.getTime() ?? 0;
    const bTime = getArticleDate(b)?.getTime() ?? 0;
    return bTime - aTime;
  });
}

export async function getPreviewArticles(): Promise<WritingEntry[]> {
  if (import.meta.env.DEV) {
    return getCollection('writing');
  }
  return getPublishedArticles();
}

export async function hasPublishedArticles(): Promise<boolean> {
  const articles = await getPublishedArticles();
  return articles.length > 0;
}

export function getRelatedArticles(
  current: WritingEntry,
  allArticles: WritingEntry[],
  limit = 3,
): WritingEntry[] {
  const currentTags = new Set(current.data.tags.map((t) => t.toLowerCase()));
  return allArticles
    .filter((entry) => entry.id !== current.id && !entry.data.draft)
    .map((entry) => {
      let score = 0;
      if (entry.data.category.toLowerCase() === current.data.category.toLowerCase()) {
        score += 2;
      }
      for (const tag of entry.data.tags) {
        if (currentTags.has(tag.toLowerCase())) {
          score += 1;
        }
      }
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      const aTime = getArticleDate(a.entry)?.getTime() ?? 0;
      const bTime = getArticleDate(b.entry)?.getTime() ?? 0;
      return b.score - a.score || bTime - aTime;
    })
    .slice(0, limit)
    .map((item) => item.entry);
}

export function getCoverSources(cover?: string): { webp?: string; fallback?: string } {
  if (!cover) return {};
  if (cover.endsWith('.png') || cover.endsWith('.jpg') || cover.endsWith('.jpeg')) {
    const base = cover.replace(/\.(png|jpe?g)$/i, '');
    const webp = `${base}.webp`;
    const webpPath = join(process.cwd(), 'public', webp.replace(/^\/+/, ''));
    return existsSync(webpPath) ? { webp, fallback: cover } : { fallback: cover };
  }
  return { fallback: cover };
}
