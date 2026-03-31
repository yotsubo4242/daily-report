/**
 * 共通の Article インターフェース
 */
export interface Article {
  title: string;
  url: string;
  summary?: string;
  date: Date;
  source: string;
  relevanceScore?: number;
  relevanceReason?: string;
}

/**
 * LLM の評価結果
 */
export interface EvaluationResult {
  summary: string;
  relevanceScore: number;
  reason: string;
}

/**
 * Discord Embed 用のデータ構造
 */
export interface DiscordEmbed {
  title: string;
  url: string;
  description: string;
  color: number;
  fields: Array<{
    name: string;
    value: string;
    inline: boolean;
  }>;
  timestamp: string;
  footer: {
    text: string;
  };
}
