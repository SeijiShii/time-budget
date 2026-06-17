# 実装レポート: _shared/service-info (revise audit048 — 契約 v3 summary 追従)

## 実装日時
2026-06-17 16:12 (JST)

## モード
revise

## 関連ドキュメント
- 001_REVISE_SPEC.md / 002_REVISE_PLAN.md / 003_REVISE_UNIT_TEST.md
- 監査根拠: ../../AUDIT_20260617_1545.md §3.2 (High, O48)
- AI_LOG: ../../AI_LOG/D20260617_004_revise__shared_service-info_audit048.md

## 変更一覧

### Phase 1: summary 追従 (single phase)
- `src/features/service-info/collect.ts`:
  - `ServiceInfo.schemaVersion` リテラルを `2` → `3`、`summary: string` フィールド追加。
  - `SERVICE_SUMMARY` ビルド定数追加 (concept §1 主要 UC, O38 一般向け ~120字)。
  - `collectServiceInfo` 返り値に `schemaVersion:3` + `summary`。
- `src/features/service-info/collect.test.ts`: U3 の `schemaVersion).toBe(3)`、U17-U19 (summary 非空 + 技術用語なし O38) を追加。
- `src/features/service-info/route.test.ts`: U5 の `schemaVersion).toBe(3)` 追従。

## 実装計画からの差分
| 項目 | 内容 |
|------|------|
| 計画にない追加変更 | なし |
| 計画から省略した変更 | なし |
| 想定外の問題と対処 | なし (service-info 17 tests green、全 121 green、tsc 0) |

## PR Description
### タイトル
_shared/service-info: 契約 v3 summary 追従 (AUDIT High O48 drift 是正)

### 概要
service-hub の showcase 一覧で使う短文紹介 `summary` を producer に追加し、`schemaVersion` を 3 に更新。iconUrl/secret/path は v2 で追従済、欠落していた summary のみ補完。

### 変更内容
- `ServiceInfo` に `summary` + `schemaVersion:3`、`SERVICE_SUMMARY` 定数
- 既存テスト 2 箇所の schemaVersion 追従 + summary 検証 3 観点

### テスト
- service-info 17 green (summary 3 観点追加)、全スイート 121 green、tsc 0 エラー
