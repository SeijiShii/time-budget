# クレーム判定: 時間入力画面の UI 不具合 + 送信中ガード

- **claim id**: C20260608-001
- **実施日**: 2026-06-08
- **対象**: ../README.md（time-entry）+ O59 は _shared/ui 横断
- **基準 SPEC**: ../001_time-entry_SPEC.md §UC1
- **クレーム内容**: 開始/終了/経過 UI の重なり・見切れ / native picker「設定」ボタン見切れ + ラベル不自然 / 保存等の送信中オーバーレイ未実装（二重押下）
- **状態**: 判定完了 → revise へ分岐
- **判定結果**: 仕様検討漏れ (revise)
- **分岐先**: ../revise_C20260608-001_20260608_*/（Step 6 で作成）

## ドキュメント
- `000_CLAIM_REPORT.md` — クレーム整理（4 項目の期待/現実）
- `001_TRIAGE.md` — 三項照合 + revise 判定 + scope（custom 15分 picker + responsive layout + O59 _shared/ui retrofit）
