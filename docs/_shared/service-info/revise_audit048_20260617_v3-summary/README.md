# 改修: service-info 契約 v3 `summary` 追従

- **issue / slug**: audit048 / v3-summary
- **実施日**: 2026-06-17
- **対象機能**: ../README.md (_shared/service-info)
- **基準 SPEC**: ../001__shared_service-info_SPEC.md
- **改修要望**: AUDIT_20260617_1545 §3.2 [AUDIT-perspective-003] (High, O48 契約 drift)。producer が v3 `summary` フィールド未追従。`ServiceInfo` 型 + `collectServiceInfo` 返り値に `summary` を追加し、`schemaVersion` を 2→3 に更新。showcase (givers.work) のサービス一覧で短文紹介に使われる自己申告コピー (~120字, O38 一般向け)。iconUrl/secret/path は v2 で追従済。
- **状態**: 設計中

## このフォルダに置くドキュメント
- `001_REVISE_SPEC.md` / `002_REVISE_PLAN.md` / `003_REVISE_UNIT_TEST.md` / `004_REVISE_E2E_TEST.md`
- `101_REVISE_IMPL_REPORT.md` (後続 /flow:tdd)

## 関連
- 監査根拠: ../../AUDIT_20260617_1545.md §3.2
- 観点 SoT: O48 (service-info producer 契約, v3 summary = CF-20260610-004)
