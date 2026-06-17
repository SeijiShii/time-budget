# 実装レポート: legal (revise audit001 — アプリ内セルフサービス全データ削除)

## 実装日時
2026-06-17 16:05 (JST)

## モード
revise

## 関連ドキュメント
- [001_REVISE_SPEC.md] - 変更仕様書
- [002_REVISE_PLAN.md] - 変更計画書
- [003_REVISE_UNIT_TEST.md] - 単体テスト計画
- [AI_LOG セッション](../../AI_LOG/D20260617_002_revise_legal_audit001.md) + [tdd セッション](../../AI_LOG/D20260617_003_tdd_legal_revise_audit001.md)
- 監査根拠: ../../AUDIT_20260617_1545.md §3.1 (Critical, O12×O22)

## 注意事項
本レポートのファイルパスは実装日時時点のもの。

## 変更一覧

### Phase 1: サービス層 (owner-scoped 一括削除)
- 新規 `src/features/account/accountService.ts`: `purgeOwnerData(db, userId)` = `db.transaction` 内で `DELETE time_entries WHERE user_id` → `DELETE activities WHERE user_id`、件数 `{deletedEntries, deletedActivities}` を返却。べき等・原子的・owner-scope 厳格 (SEC-001 同原則)。
- 新規 `src/features/account/accountService.test.ts` (5 ケース、pglite 実 DB)。

### Phase 2: API 層 (DELETE /api/account)
- 新規 `api/account/index.ts`: `allow(['DELETE'])` → `requireUserId` → `purgeOwnerData` → 200 件数。401/405/500 は runtime の `sendError`/`allow` で統一。
- `src/lib/api.ts`: `api.deleteAllData()` クライアントメソッド追加 (`x-guest-id`/Bearer は既存 `authHeaders` が付与)。
- 注: `api/**` ハンドラは vitest include 外 (repo 規約、`api/entries`/`api/activities` も同様)。削除ロジックは accountService.test が担保、glue は entries の実証済パターンと同型。

### Phase 3: UI 層 (設定画面 + 導線)
- 新規 `src/features/account/AccountPage.tsx`: `/settings`。危険操作セクション + 二段確認 (理解チェックボックス → `SubmitButton` (O59 二重押下ガード))。成功時 `clearGuestId()` で新規発番 (論点-001=A) → `onComplete` (既定 `window.location.assign('/')` で完全リロード)。失敗時 `role="alert"`。
- 新規 `src/features/account/AccountPage.test.tsx` (4 ケース、testing-library)。
- `src/App.tsx`: `/settings` ルート追加。
- `src/components/Footer.tsx`: 「設定」リンク追加 (全画面到達 O55)。

### Phase 4: 法務文言整合
- `src/features/legal/pages.tsx` PrivacyPage「開示・訂正・削除」節: アプリ内セルフ削除 (設定→全データ削除) + ゲストは運営側で特定不能の正直な明記へ書き換え。サインイン済の開示・訂正のみ問い合わせ。

## 実装計画からの差分

| 項目 | 内容 |
|------|------|
| 計画にない追加変更 | なし |
| 計画から省略した変更 | 003 の U7 (txn ロールバック擬似失敗) は fault-injection が必要で省略。原子性は `db.transaction` ラップで担保、U1/U2/U8/U9 で挙動を網羅。`api/account` 単体テストは vitest include 外のため不採用 (repo 規約準拠、accountService で論理担保) |
| 想定外の問題と対処 | なし (tsc 0 エラー、全 119 テスト green) |

## PR Description

### タイトル
legal: アプリ内セルフサービス全データ削除 + プラポリ整合 (AUDIT Critical 是正)

### 概要
ゲスト/匿名利用で履行不能だった「窓口削除」の約束を、ユーザー自身がアプリ内で全データを削除できるセルフサービス導線へ置換し、プラポリを実態に整合させた (O12×O22, 個情法/GDPR)。

### 変更内容
- `purgeOwnerData` (owner-scoped txn 一括削除) + `DELETE /api/account`
- `/settings` 設定画面 (二段確認削除) + Footer「設定」導線
- PrivacyPage 削除節をセルフサービス + ゲスト特定不能の明記へ

### テスト
- 単体: accountService 5 + AccountPage 4 = 9 追加、全 119 green (100%)
- tsc 型チェック 0 エラー
