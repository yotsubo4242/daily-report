# 毎朝の論文・記事自動要約&通知ツール

4月から本格的にスタートするネットワーク領域の研究活動に向け、関連する最新の論文や技術動向を毎朝自動で収集・要約・評価し、Discordに通知するシステムです。

## セットアップ

### 必要なツール
- Node.js 20+
- pnpm

### インストール手順

1. **依存関係のインストール**
   ```bash
   pnpm install
   ```

2. **環境変数の設定**
   ```bash
   cp .env.example .env
   ```
   
   `.env` ファイルを編集して、以下を設定します:
   - `GOOGLE_API_KEY`: Gemini APIのキー（[Google AI Studio](https://aistudio.google.com)から取得）
   - `DISCORD_WEBHOOK_URL`: Discord Webhookのエンドポイント
   - `RELEVANCE_THRESHOLD`: 関連度スコアの閾値（デフォルト: 6）

3. **ビルド**
   ```bash
   pnpm run build
   ```

## 実行

### ローカルでの実行
```bash
# 開発モード（ホットリロード対応）
pnpm run dev

# 本番モード
pnpm run start
```

### GitHub Actionsでの自動実行
毎日 09:00 JST に自動実行されます。以下のシークレットをリポジトリに設定してください:
- `GOOGLE_API_KEY`
- `DISCORD_WEBHOOK_URL`

## 動作フロー

1. **RSSフィード取得**: 複数のプラットフォーム（arXiv、Zenn、Qiitaなど）からRSSフィードを取得
2. **Gemini APIで評価**: 記事の要約と関連度スコア（1-10）を自動生成
3. **フィルタリング**: 関連度スコアが閾値以上の記事をフィルタリング
4. **Discord通知**: 関連記事をDiscordに自動投稿

## 対応フィード

### 論文・プレプリント
- arXiv: Networking and Internet Architecture

### 技術記事・ブログ
- Zenn: network, iot tags
- Qiita: network, iot tags

## 技術スタック

- **言語**: TypeScript
- **ランタイム**: Node.js
- **フレームワーク**: Hono
- **LLM**: Google AI Studio (Gemini 1.5 Flash)
- **RSSパーサー**: rss-parser
- **通知**: Discord Webhook
- **パッケージ管理**: pnpm

## APIレート制限

Google AI StudioのGemini APIは無料枠で15 RPM（1分あたり15リクエスト）の制限があります。
本アプリケーションは自動的に5秒間の待機処理を挟み、この制限を回避します。

## 構成

```
src/
├── index.ts      - メイン実行ファイル
├── types.ts      - TypeScript型定義
├── rss.ts        - RSS取得処理
├── gemini.ts     - Gemini API評価処理
└── discord.ts    - Discord通知処理
```

## 将来の拡張

- Cloudflare AI Gatewayの導入（キャッシング、コスト削減）
- より高度なモデル（Gemini Pro）への切り替え
- Webダッシュボード
- DBへの記事保存
