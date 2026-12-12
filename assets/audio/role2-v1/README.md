# 音源パッケージ v1 — 担当2
作業ID role2-20261212-7f6a / 起点 684de4c762b614c51fe697ed34bf7dcaebd94d45
対象は assets/audio/role2-v1/ のみ。既存本番・index.html・engine.js・問題データ変更なし。
- catalog.json: BGM 10曲（学習4、集中4、達成1、結果1）、SE 10種。曲は8小節、ループ可能。SEは1秒未満。
- synth.js: オリジナル音列をPCM合成。Web Audio再生、ユーザー操作起動、初期消音、BGM/SE音量分離、非表示時停止。外部素材なし。
- preview.html: 単独試聴。正誤SEは現在の一問一答に正誤判定がないため将来の自己評価用。答え表示だけで正解を鳴らさない。
- verify.cjs: Nodeで波形検査・原本WAV出力。node assets/audio/role2-v1/verify.cjs ./audio-master で20音源を出力。24kHz mono PCM16。
- アプリ連携例: catalog.jsonをfetchし、synth.js読み込み後に ToukeiAudio.create(catalog)。ユーザー操作で setEnabled(true) と unlock()、play("reveal") / play("next") / play("morning-mean")。画面離脱でstop/dispose。UI担当が統合。
- 音量初期値 BGM 22%、SE 35%。実機音量・音質・画面連携・CIは別途確認。Drive保管状況はPRコメントで追記する。
