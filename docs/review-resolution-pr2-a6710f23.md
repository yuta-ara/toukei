# PR #2 の未完了 hold 22件の正式解決

担当 qa-20261212-a6710f23-0c8d-4a37-9ba2-0618dd6e9a4f（教材・最終照合、生成者ではない）。対象候補 blob 78722df3cf39bff8af862ad7f8ad48a580cea0e7、起点 e50ceee2045c3fffa133ce0c6c9e51c552fd717a、main c4f4fbf1edd38c44a880ecb45a1d1b724d98bd21。

- 旧記録 data/reviews/review-20261212-pr2-7f41-audit.json から、未完了のみを理由とする hold 22件を原文の各JSONオブジェクトを保持したまま data/archive/review-history/pr2-hold-a6710f23.json に移動。元ファイルの残り178件は変更なし。旧ファイル全体は e50ceee2045c3fffa133ce0c6c9e51c552fd717a の履歴にも保存。
- 数理独立証跡 https://github.com/yuta-ara/toukei/pull/2#issuecomment-7642693272 および https://github.com/yuta-ara/toukei/pull/2#issuecomment-7642707972 。教材独立証跡 https://github.com/yuta-ara/toukei/pull/2#issuecomment-7643306428 。同一ID/ハッシュ照合済み。正式判定 data/reviews/review-20261212-pr2-final-a6710f23.json に11承認・11不合格。旧hold以外は変更しない。
- 新規候補・本番問題集の本文変更なし。承認は数理30点・合計90点以上・他項目80%以上・致命的不備なしを確認。候補PR全体のマージ承認ではない。データのみの変更、MathJax実描画は未実施。対象は静的検査済み。
- 統合担当はこの証跡整理PRの最新HEAD CIを確認し、承認11件だけを最新mainの枠・重複・ハッシュ再照合後に別統合PRへ抽出すること。旧holdの履歴と新記録を保持すること。

## main統合
候補原本 https://github.com/yuta-ara/toukei/blob/4c51b8896d9a84ec0ac57726cff7c441b70d05fd/data/staging/batch-20261212-7f41c9d2-62ac-4bb8-ae76-31d5e908b42f.json 。証跡整理PR #14 はCI成功 https://github.com/yuta-ara/toukei/actions/runs/48924755510 後にマージ済み。main c4f4fbf1edd38c44a880ecb45a1d1b724d98bd21 から承認11件だけ抽出。JS SHA-256のabc/空文字既知値テスト成功・11件の実計算値照合・既存レビュー競合0・ID/正規化問題文重複0・12キー/列挙値/LaTeX区切り・級形式枠を検査。既存本番162件のオブジェクトを変更せず追加。Python dry-run本体は未実行、統合PR CIで本番check/テストを検証する。UI変更なし、MathJax実表示未実施は管理Issue #13で追跡。
