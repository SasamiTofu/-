# トレセン・ワールド v0.11 リビルド版

## Renderへのアップロード
1. ZIPを展開
2. GitHubリポジトリ内の古いファイルを整理して、このZIPのファイルをルートへ配置
3. `public` フォルダ内の `index.html` と `server.js`、`package.json`、`README.md` を含める
4. GitHubにCommit
5. Renderの自動デプロイ完了後、サイトを Ctrl+F5 で更新

## Render設定
- Build Command: `npm install`
- Start Command: `npm start`
- Environment: `OPENAI_API_KEY` を設定
- 任意: `OPENAI_MODEL`（既定は `gpt-4.1-mini`）

## 注意
- `world-save.json` はサーバー上に自動作成されます。Render無料環境では再起動・再デプロイで消える場合があります。長期保存には外部DBが必要です。
- キャラ名鑑は初期サンプル10人です。完全な公式キャスト網羅ではありません。
- NPCの日常イベントは簡易自動生成、会話や場面描写はOpenAI APIを使います。
- AI API利用料が発生します。キーはGitHubへ絶対にアップロードしないでください。
