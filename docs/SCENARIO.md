# 時間の家計簿 開発シナリオ

**最終更新**: 2026-05-29 13:30
**生成元**: /flow:concept (初回) / /flow:scenario (更新)
**シナリオ種別**: 新規 MVP 立ち上げ(public-facing、tip-jar 収益)

> 本ファイルは AI が「次に何をすべきか」を判断する際の参照ドキュメント。
> `/flow:auto` および引数空起動された各 flow コマンドが本ファイルを Read する。
> §5 現在地カーソルは flow コマンドが auto-generated 範囲で書き換える。

---

## 1. ゴール

「やったこと × ムード × 時間」を記録し、活動別に時間総計とムード平均で振り返れる MVP を公開する。完全無料 + tip-jar(作者支援)。

## 2. 進行フェーズ

1. **Phase 1: 概念設計** — concept.md + SCENARIO.md 確定
2. **Phase 1.5: デザインシステム** — concept(遊び心・元気・カラフル)からデザイン SoT 生成 + 基盤適用。`/flow:design`
3. **Phase 2: 機能設計** — concept §1.3 優先度順に SPEC + PLAN + UNIT_TEST + E2E_TEST 生成
4. **Phase 3: 実装** — TDD で各機能を実装。画面実装後に視覚デザインレビュー(Design gate)+ Wording gate
5. **Phase 4: 公開準備** — audit + secure(deps) + 法務書類 + release(キー FILL + 実機確認 + デプロイ)
6. **Phase 5: 公開後運用** — promote(告知)→ claim / fix / revise の循環

## 3. 各フェーズで使う flow コマンド + 完了ゲート

### Phase 1: 概念設計
- 主コマンド: `/flow:concept`(完了)
- セキュア: `/flow:secure --phase=design --scope=concept`
- 見積(1 回目): `/flow:estimate`
- 完了ゲート: concept.md 全節埋まる / secure Critical/High 解決 / `docs/estimates/initial_*.md` 生成

### Phase 1.5: デザインシステム
- 主コマンド: `/flow:design`
- 完了ゲート: `docs/design/design-system.md` 生成 + トークン適用

### Phase 2: 機能設計
- 主コマンド: `/flow:feature <target>`(優先度順: _shared/db → _shared/types → _shared/auth → legal → activity → time-entry → support → review)
- セキュア(各機能): `/flow:secure --phase=design --scope=feature_<target>`
- 見積(2 回目、最初の 1 feature 完了直後): `/flow:estimate`
- 完了ゲート: 全機能の 001〜004 生成 / Critical/High 解決

### Phase 3: 実装
- 主コマンド: `/flow:tdd`(連続実装)→ `/flow:e2e`
- 完了ゲート: 全機能 101/102 + E2E 103 green / Design gate + Wording gate 通過

### Phase 4: 公開準備
- `/flow:audit --scope=full` → `/flow:secure` → `/flow:release`(キー FILL + 実機 + デプロイ)
- 完了ゲート: 本番デプロイ + 本番キー production-spec(Stripe live 等)

### Phase 5: 公開後運用
- `/flow:promote`(告知 URL 確定後)→ claim / fix / revise 循環

## 4. 分岐ルール

| イベント | 切替先 | 戻り先 |
|---|---|---|
| Critical/High SEC finding | `/flow:revise` or `/flow:fix` | 元 Phase |
| クレーム受領 | `/flow:claim` | 判定先 |
| 設計 drift(audit) | `/flow:revise` | 元 Phase |

## 5. 現在地カーソル

<!-- AUTO-GENERATED:BEGIN scenario-cursor -->
- 現在フェーズ: Phase 3 実装 完了 → Phase 4 公開準備へ
- 実装済 (75 unit/integration + 6 E2E green / vite build green / design 視覚レビュー PASS):
  全機能 service 層 + UI (home記録フロー/review/legal/mood) + API handlers + Clerk/guest/Stripe 配線 + CI/dependabot/vercel.json
- 監査: SECURITY_DEPS(dev/build のみ、Critical/High runtime 露出なし、dependabot 追従)
- 最終更新セッション: D20260529_015_tdd_impl_e2e
- 完了フェーズ: [Phase 1, 1.5, 2, 3 実装+E2E+デザインレビュー]
- 次の推奨: P4.45 Wording (UI コピー校正、Class C 人間) → P4.7 Release (実キー Clerk/Neon/Stripe = Class C + デプロイ = Class B)
- 残 Class C/B: wording / release(実キー+デプロイ)/ promote(告知、公開後)
<!-- AUTO-GENERATED:END scenario-cursor -->

## 6. 変更履歴

- 2026-05-29: /flow:concept で初回生成
