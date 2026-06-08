# 改修: 時間入力 UI 改善 + 送信ガード（O59）

- **issue / slug**: C20260608-001 / time-input-ui
- **実施日**: 2026-06-08
- **対象機能**: ../README.md（time-entry）+ _shared/ui（O59 新設）
- **基準 SPEC**: ../001_time-entry_SPEC.md
- **起点クレーム**: ../claim_C20260608-001_20260608_time-input-ui/001_TRIAGE.md
- **改修要望**: 開始/終了/経過の重なり・見切れ / native picker「設定」見切れ+ラベル不自然 / 保存等の送信中オーバーレイ未実装（O59）
- **状態**: 設計完了 → tdd 待ち

## ドキュメント
- `001_REVISE_SPEC.md` — custom 時刻選択（時+15分 select）+ responsive + O59 primitive
- `002_REVISE_PLAN.md` — TimeSelect / useSubmitGuard / BlockingOverlay / SubmitButton 新設 + 3 サイト adopt
- `003_REVISE_UNIT_TEST.md` / `004_REVISE_E2E_TEST.md`
- （MIGRATION 不要 = DB 変更なし）
