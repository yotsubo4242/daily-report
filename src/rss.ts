import Parser from 'rss-parser';
import { Article } from './types';

const parser = new Parser();

/**
 * RSSフィードから記事を取得
 */
export async function fetchArticles(feedUrl: string): Promise<Article[]> {
  try {
    const feed = await parser.parseURL(feedUrl);
    const articles: Article[] = feed.items.map(item => ({
      title: item.title || 'No Title',
      url: item.link || '',
      date: item.pubDate ? new Date(item.pubDate) : new Date(),
      source: feed.title || 'Unknown Source',
    }));
    return articles;
  } catch (error) {
    console.error(`Failed to fetch from ${feedUrl}:`, error);
    return [];
  }
}

/**
 * 複数のフィードから記事を並列取得
 */
export async function fetchAllArticles(feedUrls: string[]): Promise<Article[]> {
  const allArticles: Article[] = [];
  
  for (const url of feedUrls) {
    const articles = await fetchArticles(url);
    allArticles.push(...articles);
  }
  
  return allArticles;
}
