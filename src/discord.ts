import { Article, DiscordEmbed } from './types';

/**
 * 記事をDiscord Embed に変換
 */
function createEmbed(article: Article): DiscordEmbed {
  return {
    title: article.title,
    url: article.url,
    description: article.summary || 'No summary available',
    color: getColorByScore(article.relevanceScore || 0),
    fields: [
      {
        name: 'Relevance Score',
        value: `${article.relevanceScore}/10`,
        inline: true,
      },
      {
        name: 'Source',
        value: article.source,
        inline: true,
      },
      {
        name: 'Reason',
        value: article.relevanceReason || 'N/A',
        inline: false,
      },
    ],
    timestamp: article.date.toISOString(),
    footer: {
      text: 'Daily Article Summary',
    },
  };
}

/**
 * スコアに応じた色を取得
 */
function getColorByScore(score: number): number {
  if (score >= 9) return 0x00ff00; // 緑
  if (score >= 7) return 0x0099ff; // 青
  if (score >= 6) return 0xffcc00; // 黄
  return 0xcccccc; // グレー
}

/**
 * Discord Webhook 経由で記事を通知
 */
export async function notifyArticles(articles: Article[]): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn('DISCORD_WEBHOOK_URL is not set');
    return;
  }

  if (articles.length === 0) {
    console.log('No articles to notify');
    return;
  }

  try {
    const embeds = articles.map(article => createEmbed(article));

    const payload = {
      embeds: embeds,
      content: `📰 毎朝の記事要約 - ${articles.length} 件の関連記事を検出しました`,
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Discord webhook returned ${response.status}`);
    }

    console.log(`Successfully notified ${articles.length} articles to Discord`);
  } catch (error) {
    console.error('Error notifying Discord:', error);
  }
}
