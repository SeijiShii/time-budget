# 改修: サインイン/アップグレード UI 実装 (Google 連携)

- **issue / slug**: C20260617-002 / google-signin
- **実施日**: 2026-06-17
- **対象機能**: ../README.md (_shared/auth)
- **基準 SPEC**: ../001__shared_auth_SPEC.md
- **起点クレーム**: ../claim_C20260617-002_20260617_google-signin/001_TRIAGE.md (decision D20260617-027)
- **改修要望**: progressive auth のサインイン/アップグレード UI が未実装 (SignIn 系 0 件)。concept §1.1 + auth SPEC §12 が約束する「クラウド同期/複数端末/支援時のサインイン誘導 + ゲスト→アカウント連携」を Clerk の UI コンポーネントで実装し、Google を social provider にする。
- **状態**: 設計中

## ドキュメント
- 001_REVISE_SPEC.md / 002_REVISE_PLAN.md / 003_REVISE_UNIT_TEST.md / 004_REVISE_E2E_TEST.md
- 101_REVISE_IMPL_REPORT.md (後続 /flow:tdd)

## 関連
- 同領域 fix: ../fix_C20260617-001_20260617_neon-http-transaction/ (linkGuest 逐次クエリ化)
- 本番 Google OAuth 設定: /flow:release §3.1 social OAuth (Class C/B)
