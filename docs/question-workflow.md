# 問題バンク運用ガイド

新規作業の目標・役割・追加品質ゲートは [マネージャー指示書 v3.3](manager-policy.md) を正本とする。

## 移行時点
本番359問、別ファイルの候補279問（重複排除前）。本番の既存内容は暫定保護し、新規・変更問題はレビュー必須とする。並行生成を妨げないよう既存候補ファイルは移動しない。data/questions-*.json もレビュー対象。候補を複数フォルダに複製しても件数を二重計上しない。

## スキーマとレビュー
問題は既存のJSON配列形式。grade は「2級」「準1級」、type は concept/formula/calculation、difficulty は basic/standard/advanced。
variant は direct/inverse/definition/interpretation/comparison/definition_or_comparison/application/error_identification/translation 等を使用し、追加するなら意味を明記する。
category/subcategory は現行分類や textbook/topics.json に合わせ、新規分類は理由を記録する。

レビュー担当は全候補と既存問題を横断し、独立解答、定義・条件・反例、計算の再現、出題範囲、意味的重複、解説、LaTeX表示を確認する。
配点：数学30、明確性15、解説20、範囲・難易度15、学習価値・独自性20。90点以上かつ致命的不備なしで合格。新規審査ではさらに数学満点・他項目80%以上・第二品質確認を必須とする（運用ゲート。現行CIは従来の記録検証を維持）。誤答、曖昧な正解、意味的重複、必須項目欠落、未検証は合格不可。

ハッシュの計算：
```sh
python scripts/question_bank.py hashes data/staging/batch-EXAMPLE.json
```
data/reviews/review-<UUID>.json は以下のような配列。合格判定を生成担当が自作してはならない。記録は実際に実行した審査に限る。
```json
[
  {
    "id": "STAT-EXAMPLE-0001",
    "question_sha256": "<hashesコマンドの64桁の値>",
    "source": "data/staging/batch-EXAMPLE.json",
    "generator": "generation-session-id",
    "reviewer": "independent-review-session-id",
    "verdict": "approved",
    "scores": {"mathematics": 30, "clarity": 15, "explanation": 19, "scope": 15, "learning": 18},
    "blockers": [],
    "reason": "独立解答と前提・重複・説明を確認した根拠",
    "revision_plan": "不要"
  }
]
```
verdict は approved/rejected/hold。修正した場合は新しいハッシュで別記録を作る。同一ハッシュで相反する判定がある場合は合格扱いしない。根拠が空の合格記録は無効。ハッシュはキー順を正規化したJSON全体から算出する。レビュー記録は審査実施の証跡であり、AIの独立性・数学的妥当性を機械的に証明するものではない。

## 統合
共通実行プロンプトで包括委任された担当または個別統合指示を受けた単一担当が、最新mainを起点に候補ファイルを指定する。
```sh
python scripts/question_bank.py lint data/staging/batch-EXAMPLE.json
python scripts/question_bank.py integrate data/staging/batch-EXAMPLE.json
python scripts/question_bank.py integrate data/staging/batch-EXAMPLE.json --apply
python scripts/question_bank.py check
```
integrateはデフォルトでdry-run。未承認・不正・重複は追加対象外とし理由を表示する。既存の完全一致IDはスキップし、同じIDの異なる内容は追加しない。既存本番の修正は別の監査PRで新ハッシュの合格記録を要求する。既存ID削除は不可。両独立審査と最終承認が揃うまでは本番に適用しない。
CIは本番検証とユニットテストを実行する。GitHubの必須チェック設定は別途必要であり、CIだけでは直接pushを禁止できない。GitHub Pagesがmain公開なら、候補JSONはURLから取得できる可能性があるため秘密情報は入れない。

## 既存359問の監査による隔離（2026-12-12）
ユーザーの明示指示に基づき、移行時点の既存問題だけを例外として審査不合格・保留の原文を `data/archive/retired-*.json` へ隔離できる。IDと内容を完全に保存し、同一SHA-256の独立した不合格/保留記録（理由・致命的項目・修正案）を必須とする。新規・既存の合格済み問題の削除やIDの再利用を許可しない。本番・隔離両方への掲載は禁止。監査により本番から除外されるため本番総数は減る。復帰は別途明示指示と再レビュー・規約に従った変更が必要。

## v3.2 並行実行
管理Issue #13と候補PRのコメントで、役割・blob SHA・問題IDの10〜20問単位を宣言する。衝突範囲だけ解放し別範囲へ。途中の数理/教材審査は `data/review-progress/` または個別根拠付きPRコメントに保存し、正式 `data/reviews/` の承認とは分ける。既存holdの解消・履歴の保存はマネージャー指示書第9節に従う。独立二役・点数基準・CI成功は維持。ローカルPythonは任意で、同等検査とGitHub Actionsを活用。データのみの変更はLaTeX静的検査を必須とし、MathJax実表示未実施をIssue #13に記録して後追い可能。UI・描画コードの変更は実表示必須。ユーザーの共通実行プロンプトは通常作業を包括委任するため、工程間の追加確認は不要。

5スレッドの初期配置は概念生成1、公式暗記生成1、独立数理審査1、独立教材監査1、正式承認・本番統合1。審査待ち・承認待ちの増加時は生成担当を別問題の不足審査へ転換し、滞留が解消したら生成へ戻す。統合は常に単一担当、同一問題の独立二役兼任・自己承認は禁止。 各級の目標は概念600・公式300・計算100。一問一答を主軸とし、原則1問1知識・回答目安10〜30秒。概念は定義・直感・条件・比較・誤解・手法選択、公式は値代入なしの式再生と記号・適用条件の理解を重視。計算は重要論点の短い代表問題に絞り、長い計算は別途過去問演習で補う。既存問題と候補の意味的重複は生成前に排除し、既存承認・独立二審査・90点基準を維持する。20問は保存単位で、1応答の上限ではない。二工程が揃えば生成者以外の審査担当も正式照合可能。未完了の巨大候補PRを丸ごと待たず、合格分だけの統合PRを作成し最新HEADのCI成功後にマージする。ユーザーへの途中確認は不要。

## v3.3 実行単位（旧処理単位より優先）
1指示につき原則100問の担当工程を処理し、20問×5で途中保存する。100問は上限ではなく、完了後も余力があれば次へ進む。承認済みの小範囲は即統合可能。2級概念・両級公式暗記の不足を重点とし、候補不足を確認して生成する。独立二審査・品質基準・単一統合・CIは不変。詳細は docs/manager-policy.md のv3.3節と docs/worker-prompt.md を参照。実行限界時は未完ID・理由と証跡を保存する。
