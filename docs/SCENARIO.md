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
- 現在フェーズ: Phase 5 公開後運用 → 本番 live 稼働中 (audit drift 全是正、未デプロイ改修あり)
- 公開 URL: **https://time-budget.givers.work** (独自サブドメイン、Vercel CNAME 紐付け済 DNS 解決 OK)
- live 化判定 (§1.0 SoT): **live 化済** — `.env.production.local` (2026-06-08) に Clerk `sk_live_`/`pk_live_` + Stripe `sk_live_` + `whsec_` + DATABASE_URL + HUB secret 全設定済。Clerk production instance。**SCENARIO 旧記述「test モード/DNS 未」は stale だった (CF-20260528-011: 実 env が SoT)**
- 検証済: 全 124 unit green + tsc clean、release-pre full audit (AUDIT_20260617_1634) = Critical/High/Medium 0
- 最終更新セッション: D20260617_009 (/flow:release、live 状態訂正)
- 完了: [Phase 1-4 + live 化 + 独自ドメイン + AUDIT_20260617 の全 finding closed]
- 本セッション成果 (✅ 本番デプロイ済 2026-06-17、HEAD 800c631): O12×O22 セルフ削除 (/settings + DELETE /api/account) / O48 service-info v3 summary / O62 Footer back-link / O31 share / 論点-001/002 §7 移動 / secure L1 0 findings
- デプロイ検証: GET / =200 / GET /settings =200 / service-info =schemaVersion:3 + summary + status:ok (v3 契約本番稼働確認)
- promote: 2026-06-08 告知文生成済 (docs/marketing/)、告知 URL = time-budget.givers.work
- 本番バグ修正 (C20260617-001): neon-http が db.transaction 非対応 → purgeOwnerData/linkGuest を逐次クエリ化。本番再デプロイ + 実本番削除検証済 (DELETE /api/account → 200 {1,1}、GET 後 空)。linkGuest 同根 latent も解消
- 残 (任意・Class B 人手): Stripe webhook 疎通確認 (dashboard テストイベント、本セッション webhook 未変更=回帰リスク低)
- claim C20260617-002 (Google サインインなし): revise でサインイン/アップグレード UI 実装 (AuthControls + TopNav/設定 配線、128 green) → ✅ 本番デプロイ済 (2026-06-17)。Clerk production Google OAuth はユーザー設定済 (clerk.time-budget.givers.work 解決確認)
- 次の一手 (user 実ブラウザ検証): 本番でサインイン押下 → Clerk modal → Google → サインイン成功 + ゲストデータ引き継ぎ を 1 周確認 (aged guest session でも、CF-20260614-001)。agent は対話的 OAuth を踏めないため実ブラウザ検証は user 手番
<!-- AUTO-GENERATED:END scenario-cursor -->

## 6. 変更履歴

- 2026-05-29: /flow:concept で初回生成
