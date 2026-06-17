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
- 現在フェーズ: Phase 4 公開準備 → 初回デプロイ完了(test モード) + audit drift 全是正
- 公開 URL: https://time-budget-two.vercel.app (production, test モード, 実課金なし) / ドメイン名は time-budget.givers.work に確定 (DNS 紐付けは未)
- 検証済: 本番スモーク green(O51 / O22 guest / Neon 往復)、全 124 unit green + tsc clean
- 最終更新セッション: D20260617_006/007 (/flow:auto audit drift シューティング)
- 完了フェーズ: [Phase 1,1.5,2,3 + 初回 deploy(test) + AUDIT_20260617 の Critical/High/Medium 全 closed]
- 本セッション成果 (Phase 4 公開準備の no-key Class A 完了):
  - O12×O22 アプリ内セルフサービス全データ削除 (/settings + DELETE /api/account) 実装 + プラポリ整合
  - O48 service-info v3 summary 追従 / O62 Footer showcase back-link / O31 ふりかえりシェア導線
  - 論点-001/002 を §7 へ移動 / 新規攻撃面 secure L1 = 0 findings
- 残 (Class C/B, user 必要 = Release gate P4.7):
  1. ドメイン DNS 紐付け: time-budget.givers.work を Vercel に設定 (§3.2, Clerk production は本番ドメイン要 CF-005)
  2. live 化: Stripe live + Clerk production + 実課金疎通 (B-4)
  3. release-pre full audit (最新 HEAD で 1 回) → デプロイ (Class B)
  4. promote は 2026-06-08 に告知文生成済 (docs/marketing/)、告知 URL 確定後に投稿
- 次の推奨: /flow:release で live 化 (release-pre full audit + 実キー FILL + 実機確認 + デプロイを内包)
<!-- AUTO-GENERATED:END scenario-cursor -->

## 6. 変更履歴

- 2026-05-29: /flow:concept で初回生成
