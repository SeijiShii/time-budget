# 改修: アプリ内セルフサービス全データ削除 + プラポリ整合

- **issue / slug**: audit001 / self-service-deletion
- **実施日**: 2026-06-17
- **対象機能**: ../README.md (legal)
- **基準 SPEC**: ../001_legal_SPEC.md
- **改修要望**: AUDIT_20260617_1545 §3.1 [AUDIT-perspective-001] (Critical, O12×O22)。ゲスト/匿名 PJ でプラポリが「削除をご希望の場合はお問い合わせください」(窓口削除) と明記するが、ゲストは localStorage device-id のみで運営側が本人を特定できず**窓口削除の約束が履行不能** (個情法/GDPR リスク)。是正として (a) アプリ内セルフサービス削除導線を実装し、(b) プラポリを「ゲスト利用時は運営側で個人を特定できないため削除はアプリ内で行う」旨に整合させる。
- **状態**: 設計中

## このフォルダに置くドキュメント

- `001_REVISE_SPEC.md` — 変更仕様書 (変更前 vs 変更後)
- `002_REVISE_PLAN.md` — 変更計画書
- `003_REVISE_UNIT_TEST.md` — 単体テスト計画
- `004_REVISE_E2E_TEST.md` — E2E テスト計画
- `101_REVISE_IMPL_REPORT.md` — 実装レポート (`/flow:tdd legal audit001`、後続)

## 関連

- 監査根拠: ../../AUDIT_20260617_1545.md §3.1
- 観点 SoT: O12 (プラポリ) × O22 (ゲスト/匿名認証)
- データ層: db/schema.ts (activities / time_entries, owner-scoped), api/_lib/runtime.ts (requireUserId)
