# AI_LOG セッション D20260617_002 — /flow:revise legal audit001

**実行日時**: 2026-06-17 (+09:00)
**コマンド**: /flow:revise legal audit001 (--auto、/flow:auto drift シューティング #1)
**対象機能+issue**: legal / audit001 (self-service-deletion)
**実行者**: Claude (opus-4-8) + seiji
**状態**: 完了
**含まれる decision**: D20260617-002 〜 D20260617-006
**依存**: D20260529_008 (feature legal SPEC) / D20260617-001 (AUDIT_20260617_1545 §3.1 Critical)

## 主要決定サマリ
| decision | 要約 | type |
|---|---|---|
| D20260617-002 | 改修要望 = AUDIT Critical (O12×O22 履行不能な窓口削除の是正) | auto-recommended |
| D20260617-003 | Read スコープ = legal/pages, api/_lib/runtime, activityService, schema, Footer | auto-recommended |
| D20260617-004 | 後方互換=互換維持 / リリース=一括 / ロールバック=code revert (DDL なし) | auto-recommended |
| D20260617-005 | 削除機構 = owner-scoped purge (time_entries→activities, txn) + DELETE /api/account + AccountPage + プラポリ整合 | auto-recommended |
| D20260617-006 | 論点-001 削除後 guest id = 新規発番 (推奨 A) | auto-recommended |

## 生成・更新アーティファクト
- docs/legal/revise_audit001_20260617_self-service-deletion/{README,INDEX,001_REVISE_SPEC,002_REVISE_PLAN,003_REVISE_UNIT_TEST,004_REVISE_E2E_TEST}.md
- docs/legal/INDEX.md (サブフォルダ行追加)
- docs/INDEX.md (legal 改修件数 +1)

## 学習・改善
- audit closer の path 表記 (`_shared/legal`) と実フォルダ (`docs/legal/`) の差異を補正して target=legal を確定。

## Decisions

```yaml
- id: D20260617-002
  timestamp: 2026-06-17T15:55:00+09:00
  command: /flow:revise
  phase: Step 1.2 改修要望取得
  question: 改修要望の確定
  chosen: AUDIT_20260617_1545 §3.1 Critical (O12×O22) — ゲスト/匿名 PJ で履行不能な窓口削除の約束を、アプリ内セルフサービス削除 + プラポリ整合で是正
  chosen_type: auto-recommended
  depends_on: [D20260617-001]
  context: |
    audit 検出 (検出のみ、dispatch なし) を /flow:auto drift シューティングが拾い revise へ。
    closer の path `_shared/legal` は実フォルダ docs/legal/ に補正。
- id: D20260617-003
  timestamp: 2026-06-17T15:56:00+09:00
  command: /flow:revise
  phase: Step 2.2 Read スコープ
  question: Read スコープの確定
  chosen: src/features/legal/pages.tsx, api/_lib/runtime.ts, src/features/activity/activityService.ts, db/schema.ts + 0000_init.sql, src/components/Footer.tsx
  chosen_type: auto-recommended
  context: owner 解決 (requireUserId) + データモデル (activities/time_entries owner-scoped, FK cascade) + プラポリ文言 + 導線を把握するための最小スコープ。
- id: D20260617-004
  timestamp: 2026-06-17T15:57:00+09:00
  command: /flow:revise
  phase: Step 3.1 改修固有 5 項目
  question: 後方互換 / リリース / テスト扱い / ロールバック
  chosen: 互換維持 (全て新規追加) / 一括リリース (フラグ不要) / 既存テスト維持 + 追加 / code revert (DDL 変更なしで完全復帰)
  chosen_type: auto-recommended
  context: 既存挙動を一切変えず追加のみ。破壊的 DELETE はユーザー本人の明示操作時のみ発火。
- id: D20260617-005
  timestamp: 2026-06-17T15:58:00+09:00
  command: /flow:revise
  phase: Step 3 設計中核
  question: 削除機構の設計
  chosen: purgeOwnerData(db,userId) = DELETE time_entries WHERE user_id → DELETE activities WHERE user_id (1 txn, 件数返却); DELETE /api/account (requireUserId); AccountPage (/settings, 二段確認); PrivacyPage 削除節整合
  chosen_type: auto-recommended
  depends_on: [D20260529_008]
  context: owner-scope を WHERE user_id で厳格化 (SEC-001 同原則)。cost_log は PII 非含で対象外。
- id: D20260617-006
  timestamp: 2026-06-17T15:59:00+09:00
  command: /flow:revise
  phase: Step 3 論点-001
  question: 削除後のローカル guest id 扱い
  chosen: 新規発番 (完全リセット、推奨 A)
  chosen_type: auto-recommended
  context: 「全データ削除 = まっさらに戻す」メンタルモデル。サインイン済は Clerk owner 維持で無関係。実装時に確定。
```
