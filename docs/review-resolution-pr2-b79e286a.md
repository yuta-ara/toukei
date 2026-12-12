# PR #2 最終照合（finalize-20261212-1227-b79e286a-58d2-4d24-99c7-9aee2d564be1）

起点 main 3b7c6c9b817f19f4cc8f1064d91e71841aba3cc4 / 候補HEAD 4c51b8896d9a84ec0ac57726cff7c441b70d05fd / blob 78722df3cf39bff8af862ad7f8ad48a580cea0e7。先着CLAIM #7643418778、後発解放 #7643425476。生成者と別コンテキスト。数理・教材担当の独立証跡を照合したもので、自ら数理/教材の二役を実施したものではない。

- 数理: https://github.com/yuta-ara/toukei/pull/2#issuecomment-7643322622
- 教材: https://github.com/yuta-ara/toukei/pull/2#issuecomment-7643387196
- 旧原本: https://github.com/yuta-ara/toukei/blob/4c51b8896d9a84ec0ac57726cff7c441b70d05fd/data/reviews/review-20261212-pr2-7f41-audit.json (blob 6837cabe8935cfcf5f6a11ddc65d808b358f0aa3)
- 履歴: data/archive/review-history/pr2-hold-b79e286a.json（旧hold6レコードの全項目を原文の値のまま保存）。残172レコードは内容不変。候補本文は変更しない。
- 新正式判定: data/reviews/review-20261212-pr2-final-b79e286a.json。6件は数学30点、残4項目の下限を満たし総合90以上。2級概念3、計算3。main 173件（2級概念53/公式0/計算20、準1級78/0/22）の不足枠内。候補8問のハッシュ実計算は既知abcベクトルで検証後、旧記録・両証跡と8/8一致。現行本番に同ID・正規化文一致なし、関連問題も照合。教材担当の全候補関連語抽出比較を再利用した（当方による全候補再取得・全ペア比較は未実施）。main横断レビュー検索は結果なし、統合前に有効レビュー集合を再検査すること。

|ID末尾|SHA-256|合計|判定|
|---|---|---:|---|
|0061|52903007f93856e6a58a9a1fd25f71958fd5aa1a0fd8f6a701f2ad848dad8c1a|95|approved（証跡PR内）|
|0065|aab50b47fc4dd2e048a8a43b252b9218947eb04b233c598252bad97d7473eae6|94|approved（証跡PR内）|
|0074|0497efabd99154a52e275018fcbab041527e7c8d4a8cfbf6c355dfe240221c47|95|approved（証跡PR内）|
|0075|ed8c6d6bd26db4681d7215179ca03f5bcd6803d0b97241e12146e31b0805b249|95|approved（証跡PR内）|
|0076|09892d1825bc00a5ac9bb0d31f59f03eff5aedc8d72a661f90d220e2ebe13675|94|approved（証跡PR内）|
|0078|908d6736dd3fb3f04a762e9fc533c4d4c219b8d03df761dec52168c9b7a0848e|94|approved（証跡PR内）|

## 承認しない2件（旧hold維持）
- 0063: ab759f389af866b61cabba1aed1ed45948db12e59e4106fafbc51fc35a06f650。本番STAT-0116と標準偏差・推定量の標準誤差の区別という評価目的が同じ。傾きへ対象を変えただけでは学習価値の独立性が不足。代表選定または別目的の改稿を要す。
- 0068: 6d7ebce6210c210c5b1e279650e9b9e0cd325a46fec93dc0c038c1b642dd24ed。切片付きOLS、全平方和正の条件が本文・解説に明示されず、決定係数の解釈の前提を学べない。説明変動と予測性能も区別し、修正候補は新ハッシュで再審査。旧holdは履歴へ移さない。

## 未実施・引継ぎ
本番変更なし。Python lint/CI/MathJax実描画は未実施。LaTeX静的目視は8問、0075/0076/0078の区切り・括弧と式を確認。正式判定はこの証跡PRのCI・競合確認後に有効化。統合担当は最新mainで有効レビューの矛盾、意味重複、枠、CIを再確認し、MathJax残をIssue #13へ記録してから別統合PRへ。新規数理・教材工程実施0、本番追加0。
