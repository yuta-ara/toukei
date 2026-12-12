# toukei — 統計学学習サイト

## 目的
統計検定2級・準1級の合格。統計学を日本語として理解し、数式との双方向翻訳を習得する。
目標はレビュー合格済みの本番問題2,000問（2級・準1級各1,000問、各級の概念600・公式暗記300・計算100）。難問より基礎・標準を優先する。

## データと開発方針
- `data/questions.json`：アプリが読む唯一の本番問題集。生成担当による直接編集は禁止。
- `data/staging/batch-<日時>-<UUID>.json`：スレッドごとの未審査問題。既存の `data/questions-*.json` も未審査候補として扱う。
- `data/reviews/`：独立レビュー記録（問題内容のSHA-256と評価）。
- `data/approved/`、`data/rejected/`、`data/archive/`：必要に応じて候補の合格・不合格・統合済み原本を保存。判定の正本はレビュー記録。
- `textbook/topics.json`、`textbook/GUIDELINES.md`：教科書の目次・執筆方針。
- `AGENTS.md`：全AI共通の作業規約。詳細は [マネージャー指示書 v3.2](docs/manager-policy.md) と [運用ガイド](docs/question-workflow.md)。

生成 → 独立数理レビュー・独立教材監査（並行可能）→ 正式照合・枠確認 → 単一の統合担当による本番反映。共通実行プロンプトで通常作業が包括委任された場合、工程間の追加確認は不要。レビューは10〜20問の小範囲で独立二役を並行し、競合時は別範囲へ移る。管理台帳は [Issue #13](https://github.com/yuta-ara/toukei/issues/13)。品質ゲートと本番統合の単一担当は維持する。5スレッドの初期配置は概念生成1、公式暗記生成1、独立数理審査1、独立教材監査1、正式承認・本番統合1。審査待ち・承認待ちの増加時は生成担当を別問題の不足審査へ転換し、滞留が解消したら生成へ戻す。統合は常に単一担当、同一問題の独立二役兼任・自己承認は禁止。10〜20問は保存単位であって1回の作業上限ではない。データのみの変更は静的LaTeX検査・CI成功を必須とし実表示は記録付きで後追い可。生成担当は固有のファイルとブランチで原則200問ずつ作業する。未審査ファイルだけのPRは本番データ変更とは区別する。

## 問題仕様
一問一答を主軸とし、原則1問1知識・回答目安10〜30秒。概念は定義・直感・条件・比較・誤解・手法選択、公式は値代入なしの式再生と記号・適用条件の理解を重視。計算は重要論点の短い代表問題に絞り、長い計算は別途過去問演習で補う。既存問題と候補の意味的重複は生成前に排除し、既存承認・独立二審査・90点基準を維持する。
回答は短く、解説は定義・理由・具体例・前提・誤解を丁寧に説明する。LaTeXはインライン区切りを使い、JSONで正しくエスケープする。
必須キー：id, grade, category, subcategory, type (concept/formula/calculation), question, answer, explanation, tags (文字列配列), family_id, variant, difficulty (basic/standard/advanced)。
同じ論点でも定義・解釈・比較・適用条件など学習目的の異なる問題は許容する。単なる言い換えや数値変更による水増しは禁止する。

## 検証・統合
Python 3.10以上、標準ライブラリのみ。
```sh
python -m unittest discover -s scripts -p 'test_*.py'
python scripts/question_bank.py check
python scripts/question_bank.py lint data/staging/batch-EXAMPLE.json
python scripts/question_bank.py integrate data/staging/batch-EXAMPLE.json
# dry-runまたは同等検査後、包括委任済みの統合担当のみ：
python scripts/question_bank.py integrate data/staging/batch-EXAMPLE.json --apply
```
移行時点の既存359問は監査PR #10で審査済み。新規追加・内容変更には独立レビュー記録が必須。既存IDと履歴を保持する。過去の分類は再審査なしに変更しない。
CIは形式・重複・レビュー記録を検査するが、数学的正確性や意味的重複そのものを証明しない。教科書・概念問題・公式暗記問題・計算問題は独立したモードとして扱う。

## 既存359問の監査による隔離（2026-12-12）
ユーザーの明示指示に基づき、移行時点の既存問題だけを例外として審査不合格・保留の原文を `data/archive/retired-*.json` へ隔離できる。IDと内容を完全に保存し、同一SHA-256の独立した不合格/保留記録（理由・致命的項目・修正案）を必須とする。新規・既存の合格済み問題の削除やIDの再利用を許可しない。本番・隔離両方への掲載は禁止。監査により本番から除外されるため本番総数は減る。復帰は別途明示指示と再レビュー・規約に従った変更が必要。
