# PR #6 旧hold解消と8問の抽出統合

担当 finalize-20261212-1226-58a7bf2c-97b0-4d1e-89da-672ec88d7914 / integrate-20261212-1229-58a7bf2c-97b0-4d1e-89da-672ec88d7914（生成者・独立数理・教材担当とは別）。main 3b7c6c9b817f19f4cc8f1064d91e71841aba3cc4。候補 d3c3f014aef9d335b426c43aa2163152f0692fc6、blob 2f5a084bc085051717cc0ba265d5e0e6c9d08842。

- 原本 https://github.com/yuta-ara/toukei/blob/d3c3f014aef9d335b426c43aa2163152f0692fc6/data/staging/batch-20261212-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca.json 。旧記録全体 https://github.com/yuta-ara/toukei/blob/ffb77c1e081485b872c78ba40c8001043979d5e0/data/reviews/review-20261212-1018-pr6-7c32d198.json 。8件の未完了のみを理由とするholdを原文オブジェクトのまま data/archive/review-history/review-pr6-resolved-58a7bf2c-97b0-4d1e-89da-672ec88d7914.json に保存、候補ブランチの残192件不変確認済み。mainには旧有効記録ファイル無し。0161はSTAT-0091と重複するため旧hold維持・統合対象外。
- 独立数学 https://github.com/yuta-ara/toukei/pull/6#issuecomment-7643283860 、独立教材 https://github.com/yuta-ara/toukei/pull/6#issuecomment-7643369203 、正式照合 https://github.com/yuta-ara/toukei/pull/16 （CI run 48925356490 成功・マージ済み）。
- SHA256 8件の実計算一致・採点閾値・12キー・静的LaTeX（対象に区切りなし）確認。今回同一blobを再取得し、承認記録と履歴のID/hash一致、最新mainとのID・正規化問題文重複、枠を再確認。本番173→181問（準1級概念78→86）。既存173問の本文を保持。Python dry-run本体未実行（同等JS検査）、統合PR CI成功必須。MathJax実表示・公開確認未実施、Issue #13に残す。

対象ID:
- STAT-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca-0162
- STAT-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca-0164
- STAT-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca-0165
- STAT-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca-0171
- STAT-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca-0172
- STAT-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca-0173
- STAT-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca-0175
- STAT-a5d12f7b-3e48-4c9a-9d62-71f04e8b53ca-0178
