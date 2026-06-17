# legal 変更計画書 (アプリ内セルフサービス全データ削除 + プラポリ整合)

> **入力**: `./001_REVISE_SPEC.md`, `../../concept.md`, Step 2 で読んだ実装 (api/_lib/runtime.ts, activityService.ts, schema.ts, Footer.tsx, legal/pages.tsx)
> **最終更新**: 2026-06-17

---

## 1. 既存ファイル変更一覧

| ファイル | 変更内容 (概要) | リスク | 関連 SPEC § |
|---|---|---|---|
| `src/features/legal/pages.tsx` | PrivacyPage「開示・訂正・削除」節を、アプリ内セルフサービス削除 + ゲスト特定不能の正直な明記へ書き換え | 低 (静的文言) | §2.1, §7.x |
| `src/components/Footer.tsx` | 「設定」リンクを追加 (全画面到達 O55) | 低 | §2.2 |
| `src/App.tsx` (or router 定義) | `/settings` ルートを追加 | 低 | §2.2 |
| `db/schema.ts` 等 | 変更なし (DDL なし) | - | §2.3 |

## 2. 新規ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/features/account/accountService.ts` | `purgeOwnerData(db, userId)` = owner-scoped 一括削除 (txn, 件数返却) | drizzle, schema | ~35 |
| `api/account/index.ts` | `DELETE` ハンドラ: requireUserId → purgeOwnerData → 200 件数 | _lib/runtime, accountService | ~25 |
| `src/features/account/AccountPage.tsx` | 設定画面 (危険操作: 全データ削除ボタン + 二段確認 + API 呼び出し + 完了遷移) | useEntries/useActivities の invalidate, guest reset, design-system | ~90 |
| `src/features/account/useDeleteAllData.ts` (任意) | 削除 mutation フック (ローディング/エラー/成功) | fetch wrapper | ~30 |

## 3. 削除ファイル一覧

| ファイル | 削除理由 | 代替 |
|---|---|---|
| (なし) | | |

## 4. マイグレーション要否

- DB スキーマ変更: ❌ (実行時 DELETE のみ、DDL なし)
- 既存データ変換: ❌
- 設定ファイル変更: ❌
- ストレージパス変更: ❌

## 5. 実装 Phase 分割 (`/flow:tdd legal audit001` で実装)

### Phase 1 (RED→GREEN→IMPROVE): サービス層
- 対象: `accountService.purgeOwnerData`
- ゴール: pglite 実 DB で「自分の entries/activities のみ削除、他 owner 残存」を検証 (SEC-001 同原則)。べき等性 (2 回目 0 件)。

### Phase 2: API 層
- 対象: `api/account/index.ts` (DELETE)
- ゴール: requireUserId 経由で owner 解決 → purge。401 (no identity) / 405 (GET 等)。

### Phase 3: UI 層
- 対象: `AccountPage` + `/settings` route + Footer 「設定」リンク
- ゴール: 二段確認 → DELETE 呼び出し → 成功トースト + ホーム遷移 + guest id リセット (論点-001 = 新規発番)。

### Phase 4: 法務文言
- 対象: `legal/pages.tsx` PrivacyPage 削除節
- ゴール: セルフサービス削除 + ゲスト特定不能の明記。i18n カタログ整合 (JA)。

## 6. 依存関係順序

```
accountService (Phase1) -> api/account (Phase2) -> AccountPage/route/Footer (Phase3)
legal/pages.tsx (Phase4, 独立)
```

## 7. ロールアウト計画

| ステップ | 内容 | 期日 | 検証方法 |
|---|---|---|---|
| 1 | 実装 (TDD 全 Phase green) | release 前 | unit + E2E |
| 2 | 本番デプロイ | release 時 | 本番スモーク (削除 → 空状態) |

## 8. リスク・注意点

- **誤削除防止**: 二段確認必須。確認なしで DELETE を発火しない。
- **owner-scope 厳守**: `WHERE user_id` を必ず付与。テストで他 owner 残存を検証 (SEC-001)。
- **トランザクション**: time_entries → activities を 1 txn で。途中失敗時はロールバック。

## 9. 完了の定義 (DoD)

- [ ] `purgeOwnerData` が owner-scoped 削除 + べき等 + 他 owner 非影響 (unit green)
- [ ] `DELETE /api/account` が 200/401/405 を返す
- [ ] AccountPage で二段確認 → 削除 → 完了遷移 + guest reset
- [ ] PrivacyPage がセルフサービス削除 + ゲスト特定不能を明記
- [ ] Footer/全画面から `/settings` 到達 (O55)
- [ ] E2E: 記録あり → 全データ削除 → ホームが空 (リグレッション: 削除後も再記録可能)

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 | /flow:revise |
