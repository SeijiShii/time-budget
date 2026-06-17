# 単体テストレポート: legal (revise audit001)

## 実施日時
2026-06-17 16:05 (JST)

## 関連ドキュメント
- [003_REVISE_UNIT_TEST.md] - 単体テスト計画

## テスト実行環境
- TypeScript / Node (vitest environment: node + jsdom)
- Vitest 2.1.9 / @electric-sql/pglite (実 DB) / @testing-library/react

## テスト結果

| # | テストケース | テストファイル | 結果 | 備考 |
|---|------------|-------------|------|------|
| U1 | owner の全 activities/entries 削除 + 件数返却 | accountService.test.ts | ✅ | {6 entries, 2 activities} |
| U2 | 空 owner にべき等 (2 回実行安全) | accountService.test.ts | ✅ | {0,0} |
| U8 | 他 owner のデータ非削除 (SEC-001) | accountService.test.ts | ✅ | B のデータ残存 |
| U9 | 削除後 entries 取りこぼしなし (cascade 整合) | accountService.test.ts | ✅ | 0 件 |
| - | 削除後も再記録できる (利用継続可) | accountService.test.ts | ✅ | |
| - | 削除ボタンは理解チェック前は無効 | AccountPage.test.tsx | ✅ | |
| - | 理解チェック後に有効化 | AccountPage.test.tsx | ✅ | |
| - | 削除実行 → API + clearGuestId + onComplete | AccountPage.test.tsx | ✅ | |
| - | 失敗時 alert 表示 + onComplete 非呼び出し | AccountPage.test.tsx | ✅ | |

## 追加テストケース
追加テストケースなし (計画 003 のケースをそのまま実装。U3-U6 の API endpoint テストは api/ が vitest include 外のため不採用、U7 txn ロールバックは fault-injection 要のため省略 — いずれも 101 §計画差分に記載)。

## サマリー

| 項目 | 値 |
|------|-----|
| 計画テスト数 | 9件 (本改修分) |
| 追加テスト数 | 0件 |
| 合計 (本改修) | 9件 |
| 全スイート | 119件 |
| 成功 | 119件 |
| 失敗 | 0件 |
| 成功率 | 100% |
