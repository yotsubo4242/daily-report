import 'dotenv/config';
import { fetchAllArticles } from './rss';
import { evaluateArticles } from './gemini';
import { notifyArticles } from './discord';

/**
 * RSSフィードの設定
 */
const RSS_FEEDS = [
  // 論文・プレプリント
  'http://export.arxiv.org/rss/cs.NI', // Networking and Internet Architecture
  
  // 技術記事・ブログ
  'https://zenn.dev/topics/network/feed',
  'https://zenn.dev/topics/iot/feed',
  'https://qiita.com/tags/network/feed',
  'https://qiita.com/tags/iot/feed',
];

/**
 * メイン処理
 */
async function main(): Promise<void> {
  console.log('🚀 Daily Article Summary Started');
  console.log(`Fetching articles from ${RSS_FEEDS.length} feeds...`);

  try {
    // ステップ 1: RSSフィードから記事を取得
    const articles = await fetchAllArticles(RSS_FEEDS);
    console.log(`✅ Fetched ${articles.length} articles`);

    if (articles.length === 0) {
      console.log('No articles found');
      return;
    }

    // ステップ 2: Gemini APIで記事を評価
    const threshold = parseInt(process.env.RELEVANCE_THRESHOLD || '6', 10);
    console.log(`Evaluating articles with threshold: ${threshold}...`);
    const relevantArticles = await evaluateArticles(articles, threshold);
    console.log(`✅ Found ${relevantArticles.length} relevant articles`);

    // ステップ 3: Discordに通知
    await notifyArticles(relevantArticles);
    console.log('✅ Process completed successfully');
  } catch (error) {
    console.error('❌ Error in main process:', error);
    process.exit(1);
  }
}

// アプリケーション実行
main();
