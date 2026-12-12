# PR #8 独立二審査の最終照合

担当 finalize-20261212-1237-5d1f837e-2bca-4d97-b502-73c8a214e96f。起点main a6dc8f53c23707074152a8ecd65887334d41cee4、候補HEAD be8a13914c31f932ebf649917a5b07a08331ba0a、blob 19916c9188ef08d8612c86bbb367dee4fa8ae7d5。先着競合なし。

独立数理 https://github.com/yuta-ara/toukei/pull/8#issuecomment-7643304294 と教材 https://github.com/yuta-ara/toukei/pull/8#issuecomment-7643469382 を照合。UTF-8・キー順・空白なしJSONのSHA-256を独立JS実計算、abc既知値一致。10/10一致。数学30、教材基準と総合90以上を確認。最終担当は生成者、両審査担当と別。9件のみ正式合格（概念7、計算2）。本番181問、準1級概念86/500、計算22/300で枠内。

旧記録 data/reviews/review-20261212-1018-pr8-largest.json (blob 7ade47dce38d49e329b1be270cdd4a391eac044d) のうち9件の未完了のみのhold原文を data/archive/review-history/pr8-hold-5d1f837e.json に完全保存。残186件のオブジェクトは変更なし。新記録 data/reviews/review-finalize-20261212-1237-5d1f837e-2bca-4d97-b502-73c8a214e96f.json。

- 0181 | 888283a8f82ede147ede282b47cf55664ede7c29ec853df5372d5f15d83b8152 | 91 | approved
- 0182 | 1105eab27259e5f2feb6eec59035aace9d542ff03c9ce9543c95299f33718823 | 93 | hold維持
- 0190 | 1eecc09fbce3286a695e86668c425d5621be79a02f7c253e54a54860e663faa8 | 95 | approved
- 0191 | a1d7f1724f3a6800ccef51673ef037721204751bc6ce74f438cef7677b07247e | 92 | approved
- 0192 | 3fac928704f37dadda0974483297497f35510958698c01787217b205d5e26179 | 94 | approved
- 0194 | dc5155a871cc3cb68e8f4377796fefa5b31bfc44a833ea4eac0e3a2023f81402 | 93 | approved
- 0195 | fe18effaed83e48fb718b08a454bbaadbe32cf183ea604cffcf972b600b1c8f6 | 90 | approved
- 0198 | 958ecc7dc1f06de325ff8d414a24f425f1df93ac28bb99c4a84c3c11bb0f579b | 95 | approved
- 0199 | 2d1338f187992dc2bfeb89545d99a20eeb7750530744feb8b0b547f874d2c8b9 | 97 | approved
- 0200 | 5f34ce016668facb9c42f949209114f84bdfbe7b4d8dd40ebd2b6787336a23da | 94 | approved

保留理由: 発症率が0の場合、対照群発症率0ならリスク比・オッズ比が未定義。『非常に小さい』だけでは正の確率を明示せず、比の相対的近似条件が不足。旧holdを維持し正の発症率を明示した新ハッシュで再審査を推奨。

候補本文・本番は変更しない。Python lint/dry-run・MathJax実表示は未実施。CIは証跡PRで別確認。正式承認は統合とは別。全候補の意味比較と公式範囲は独立教材証跡を再利用し本担当で全ペア再実施していない。
