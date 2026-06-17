# legal 単体テスト計画 (アプリ内セルフサービス全データ削除 + プラポリ整合)

> **入力**: `./001_REVISE_SPEC.md`, `./002_REVISE_PLAN.md`, 既存テスト (activityService.test, timeEntryService.test, ownership.test)
> **最終更新**: 2026-06-17

---

## 1. 追加テストケース

### 1.1 正常系
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| U1 | `purgeOwnerData` | owner A に activities 2 + entries 3 | `{deletedActivities:2, deletedEntries:3}`、A の全行が消える |
| U2 | `purgeOwnerData` (べき等) | 既に空の owner A | `{0,0}`、エラーなし |
| U3 | `DELETE /api/account` (ゲスト) | `x-guest-id: guest_x` | 200 + 件数、guest_x のデータのみ削除 |
| U4 | `DELETE /api/account` (Clerk) | 有効 Bearer token | 200 + 件数、sub owner のデータ削除 |

### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待振る舞い |
|---|---|---|---|
| U5 | `DELETE /api/account` | identity なし (token/guest 双方なし) | 401 `auth_required` |
| U6 | `/api/account` | `GET` 等 | 405 `method_not_allowed` |
| U7 | `purgeOwnerData` (txn) | entries DELETE 後に activities DELETE が失敗 (擬似) | ロールバックで entries も残存 (原子性) |

### 1.3 境界値・分離
| ID | 対象 | 境界 | 期待振る舞い |
|---|---|---|---|
| U8 | `purgeOwnerData` (owner 分離) | owner A と owner B が混在、A を purge | **B の activities/entries は残存** (SEC-001 owner-scope) |
| U9 | cascade 整合 | activities 削除で時系列 entries が残らない | entries 0 (明示 DELETE + FK cascade 双方で取りこぼしなし) |

## 2. 修正テストケース

| ID | 対象 | 修正前 | 修正後 | 理由 |
|---|---|---|---|---|
| (なし) | 既存 activity/entry テストは挙動不変 | - | - | 追加のみ |

## 3. 削除テストケース

| ID | 対象 | 削除理由 |
|---|---|---|
| (なし) | | |

## 4. リグレッション強化

- 既存 `ownership.test` (requireOwner = 他人/不在 NotFoundError) を維持。`purgeOwnerData` も同じ owner-scope 原則で U8 を追加。
- 削除後に `createActivity` / `createEntry` が正常動作 (再記録可能) を確認。

## 5. Mock 方針差分

| 対象 | 前回 | 今回 | 理由 |
|---|---|---|---|
| DB | pglite 実 DB (no-key) | 同上 (`purgeOwnerData` も pglite で実検証) | 一括削除/分離は実 DB で検証する価値が高い |

## 6. カバレッジ目標

| 種別 | 目標 | 根拠 |
|---|---|---|
| 行 | 80% | 既存継承 |
| 分岐 | 70% | owner 分岐 (Clerk/guest) + エラー分岐 |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 | /flow:revise |
