# 修正実装レポート: neon-http transaction 非対応バグ (C20260617-001)

## 実装日時
2026-06-17 17:12 (JST)

## 関連
- 001_ROOT_CAUSE.md
- AI_LOG: ../../AI_LOG/D20260617_010_fix__shared_auth_C20260617-001.md

## 変更一覧
| ファイル | 変更 |
|---|---|
| `src/features/account/accountService.ts` | `purgeOwnerData`: `db.transaction(...)` 撤廃 → 逐次 `delete timeEntries` → `delete activities` (owner-scoped)。⚠️ コメントで neon-http 非対応を明記 |
| `db/queries/linkGuest.ts` | `linkGuest`: `db.transaction(...)` 撤廃 → 逐次 `update activities` → `update timeEntries` (owner-scoped) |
| `src/features/account/accountService.test.ts` | `beforeEach` で `db.transaction` を throw 化 (neon-http パリティ回帰ガード) |
| `db/queries/linkGuest.test.ts` | 同上 |

## 検証
- 影響テスト (account 5 + linkGuest 4) green — **transaction を throw させた状態で**通過 = transaction 非依存を証明。
- 全スイート 124 green、tsc 0 エラー。
- post-deploy: 本番再デプロイ後に `/settings` 削除フロー実機確認 (D20260617_010 で記録)。

## 原子性の担保 (transaction なし)
- purge: `time_entries` を先に削除 → `activities` 削除 (FK cascade も併用)。中断時は再実行べき等で完了。owner-scope (WHERE user_id) で他人に非影響。
- linkGuest: `activities` を先に付け替え → `timeEntries`。中断時は再実行で残りが移る (べき等)。

## 横展開メモ (flow 候補)
- 「pglite テスト green だが本番 neon-http で db.transaction が throw」= test/prod ドライバ乖離。perspectives / fix 知見として一般化候補 (neon-http 採用 PJ は transaction 禁止 or neon-serverless/Pool を使う)。
