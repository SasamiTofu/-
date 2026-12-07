# v30 全キャラ設定一括作業パック

156人分の既存プロフィール/口調/呼称/反応項目を一つの調査用 dossier JSON にまとめ、既存のゲームファイルと同梱しました。

## 注意
これは156人の深掘り調査完了版ではありません。既存データを移行し、個別の調査対象と参照先を各キャラに付けた作業用パックです。個別イベント全文・全ホーム会話・全ボイスを読破したと偽る記述はしていません。

## 資料入口
- 公式キャラポータル: https://umamusume.jp/character/
- Umastan: https://umastan.com/ (キャラ別プロフィール、育成イベント一覧、ボイス項目)
- Umapyoi DB: https://library.umapyoi.net/ (JP版データ/API案内。情報は公式/ファン調査混在とサイト自身が説明)
- Uma Musume Hub: https://mihonostudios.com/ (ゲームデータ・キャラ/イベントDB。非公式)

## ファイル
- `research/character_dossiers_all.json`: 全156人の既存項目をキャラ別に整理したデータ
- `research/special_week_dossier.md`: 既存スペシャルウィーク調査メモ
- `public/character_profiles.json`: アプリで読み込む既存キャラ設定
- `public/characters.json`: ゲーム内キャラ状態

次の作業は、このdossierにイベント名/場面根拠/呼称・ボイスの観測を個別に追記し、確認できた根拠からAI演技ルールへ反映することです。
