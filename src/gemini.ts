import { GoogleGenerativeAI } from '@google/generative-ai';
import { Article, EvaluationResult } from './types';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

/**
 * レート制限を考慮した待機
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Gemini APIを使用して記事を評価
 */
export async function evaluateArticle(article: Article): Promise<EvaluationResult | null> {
  try {
    const prompt = `
以下の記事のタイトルとURLが与えられます。
記事について、以下を JSON形式で評価してください：

1. 「summary」: 記事内容の3〜5行の日本語要約（内容が不明な場合はタイトルから推測）
2. 「relevanceScore」: ネットワーク、KG(ナレッジグラフ)、教育、EduKG(教育ナレッジグラフ)分野との関連度（1〜10の整数）
3. 「reason」: 関連度評価の理由（1〜2文の日本語）

記事:
タイトル: ${article.title}
URL: ${article.url}

JSON形式で以下の構造で返してください:
{
  "summary": "...",
  "relevanceScore": 0,
  "reason": "..."
}
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // JSON を抽出
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn('Failed to extract JSON from response');
      return null;
    }

    const evaluation: EvaluationResult = JSON.parse(jsonMatch[0]);
    return evaluation;
  } catch (error) {
    console.error('Error evaluating article:', error);
    return null;
  }
}

/**
 * 複数の記事を評価（レート制限対応）
 */
export async function evaluateArticles(
  articles: Article[],
  threshold: number = 6
): Promise<Article[]> {
  const evaluatedArticles: Article[] = [];

  for (const article of articles) {
    const evaluation = await evaluateArticle(article);
    
    if (evaluation) {
      article.summary = evaluation.summary;
      article.relevanceScore = evaluation.relevanceScore;
      article.relevanceReason = evaluation.reason;

      if (evaluation.relevanceScore >= threshold) {
        evaluatedArticles.push(article);
      }
    }

    // レート制限（15 RPM）を考慮した待機
    await sleep(5000); // 5秒待機
  }

  return evaluatedArticles;
}
