# 実装レポート: time-entry 時間入力UI改善 + O59 (REVISE)

## 実装日時
2026-06-08 13:15 (JST)

## モード
revise

## 関連ドキュメント
- 001_REVISE_SPEC.md / 002_REVISE_PLAN.md / 003_REVISE_UNIT_TEST.md / 004_REVISE_E2E_TEST.md
- 起点: ../claim_C20260608-001_20260608_time-input-ui/001_TRIAGE.md
- AI_LOG: ../../AI_LOG/D20260608_009_revise_time-entry_C20260608-001.md

## 変更一覧

### Phase 1: O59 primitive（src/components/ui/）
- `useSubmitGuard.ts`: ref 同期ロック + pending。`run(fn)` で2回目以降を即無視、完了まで await、例外は catch+log（fire-and-forget 安全）。
- `BlockingOverlay.tsx`: pending 中に overlay（pointer 遮断 + `aria-busy` + スピナー/文言、O45）。
- `SubmitButton.tsx`: onClick 型の二重押下ガード内蔵ボタン（form 外 mutation 用）。

### Phase 2: TimeSelect（src/features/time-entry/TimeSelect.tsx）
- 時(0-23) + 分(00/15/30/45) の 2 select。値 "HH:MM"|""。native `<input type="time">` を置換し OS picker の「設定」ボタン見切れ/不自然ラベル/重なりを解消、15分粒度を構造保証。

### Phase 3: EntryForm 統合
- 開始/終了を TimeSelect 化、`grid-cols-1 sm:grid-cols-3`（狭幅縦積みで重なり解消）。
- 記録するを useSubmitGuard + BlockingOverlay で O59 化（disabled = submitting||pending||invalid）。

### Phase 4: support / home 適用
- SupportButton（支援する）/ HomePage（追加）を SubmitButton 化。エラー表示は各 onSubmit の try/catch。

## 実装計画からの差分
| 項目 | 内容 |
|------|------|
| 計画にない追加変更 | useSubmitGuard.run を例外 catch+log 化（fire-and-forget の unhandled rejection 回避）。SupportButton の useMutation を mutateAsync + onSubmit 内 try/catch に整理 |
| 計画から省略 | なし |
| 想定外の問題と対処 | SubmitButton/EntryForm の O59 テストは「処理中(in-flight)の2連打」で検証（即解決 promise + awaited click は逐次2回 = 正常）。slow promise でガードを検証 |

## PR Description
### タイトル
time-entry: 時間入力UI改善（custom TimeSelect + responsive）+ O59 二重押下ガード

### 概要
やったこと入力画面の時間入力 UI の重なり/見切れ/native picker「設定」問題を custom TimeSelect + responsive で解消し、保存等の送信を O59 二重押下ガード（ref ロック + BlockingOverlay）で保護。DB 変更なし。

### 変更内容
- O59 primitive（useSubmitGuard / BlockingOverlay / SubmitButton）新設
- TimeSelect（時+15分 select）で native time picker 置換
- EntryForm responsive + O59、SupportButton/HomePage が O59 adopt

### テスト
- 単体 +19件（useSubmitGuard 3 / SubmitButton 3 / TimeSelect 5 / EntryForm 更新5+O59 1 等）。全 110 green（22 files）、tsc clean。
