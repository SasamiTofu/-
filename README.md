# トレセン・ワールド AI版 v0.8（Render公開用）

スマホのブラウザから遊ぶためのNode.js/Express版です。

## Render設定
- Source: GitHub repository
- Language: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Root Directory: 空欄
- Instance: Free（試験プレイ向け）

Environment Variables:
- `OPENAI_API_KEY`: 自分のOpenAI APIキー（秘密にしてください）
- `OPENAI_MODEL`: 任意。省略時は `gpt-4.1-mini`

## GitHubへ置く時の注意
ZIPファイルそのものをリポジトリに置くのではなく、ZIPを解凍し、中身のファイルと `public` フォルダをリポジトリの一番上（ルート）へアップロードしてください。
ルートに `package.json` と `server.js` が並び、`public` フォルダの中に `index.html` と `characters.json` がある構成です。

## 注意
- API利用料金はChatGPTの月額契約とは別です。
- Render無料インスタンスは停止・再起動することがあり、サーバー内の `world-save.json` が永続保存される保証はありません。大切な長期セーブには外部DB対応が必要です。
- キャラクター設定データは試作・要約版で、全キャラの公式設定を網羅したものではありません。
