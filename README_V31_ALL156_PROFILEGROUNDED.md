# v31 全156キャラ 個別演技設計

## 作業内容
v30の既存156プロフィールそれぞれに、キャラ固有の人物核・既存口調・一人称/トレーナー呼称・既存の関係性/感情傾向を基にしたAI演技用の項目を追加した。各人物のプロフィール本文は各キャラの既存データを維持し、個別の役割演技ガードレールを付与。

## 重要な調査状態
これは**全156人のゲームイベント・全ボイス直接調査完了版ではない**。各人のプロフィール情報を使った演技設計を一括で整えた実作業版。未照合の原作描写を確認済みと偽らず、各人物のdossier内に研究状態と資料入口を明記した。

## 4系統の調査入口
- ゲーム本編/育成シナリオ・キャラストーリー: ゲーム本体の各育成シナリオ・ストーリー。資料が直接取得できない場合は攻略記録でイベント名/分岐/結果を確認し、本文未確認と区別。
- 個別イベント/ホーム会話/ボイス/掛け合い: Umastan (https://umastan.com/)、Umapyoi (https://library.umapyoi.net/)、イベント・呼称Wiki (https://umamusume.wikiru.jp/)。
- 公式アニメ/プロフィール/コミック: Cygames公式キャラ一覧 (https://umamusume.jp/character/) および公式アニメ/コミック各公式ページ。
- 有志イベント記録/攻略資料: GameWith、Game8、ウマ娘攻略Wiki、呼称一覧等。非公式資料は一次資料と分けて扱う。

## 具体的に調査確認できた例：スペシャルウィーク
公式プロフィールは北海道生まれ、素直で明るい頑張り屋、実母と育ての母に誓った「日本一のウマ娘になる」という夢を明記。イベント索引資料には個別育成イベント・勝負服・レース後/敗北/休息/自主トレ等の分類が掲載されている。呼称一覧は「私」「トレーナーさん」、スズカを「スズカさん」等の相手別呼称と出典イベントを記録している。
- 公式プロフィール: https://umamusume.jp/character/specialweek
- イベント一覧: https://askz.sakura.ne.jp/column/game/uma_musume/list/special_week.html
- 育成イベント記録: https://gamewith.jp/uma-musume/article/show/260293 / https://game8.jp/umamusume/376672
- 呼称一覧: https://umamusume.wikiru.jp/?SandBox%2F呼称一覧=
- 一人称/トレーナー呼称一覧: https://lightning-web.com/archives/3865.htm

## ファイル
- research/character_dossiers_all.json: 156人分。既存設定に加え dossier_v31 を追加。
- research/special_week_dossier.md: スペシャルウィークの個別調査メモ。
- public/character_profiles.json: アプリ既存設定
- public/characters.json: キャラクター状態

## これから必要な原作照合
各キャラの育成シナリオ・キャラストーリーの要点、個別イベント本文、ホーム会話/季節/誕生日/勝敗ボイス、他キャラとの掛け合いをキャラ別に記録し、dossier_v31のprofile-derived interpretationをゲーム描写由来の確定/高確度記述に置き換える。全ボイスを直接確認できない時は確認範囲を個別に残す。
