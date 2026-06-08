# クレーム判定レポート

**claim id**: C20260608-001
**判定日**: 2026-06-08
**判定者**: Claude (opus-4-8) + seiji
**判定**: **仕様検討漏れ (revise)**

## 1. 三項照合

### 1.1 期待 (Expected)
時間入力画面が (1) 重ならず読める (2)(3) 自然な時刻選択 UI (4) 送信中は入力ブロックで二重登録しない。

### 1.2 既存仕様 (Spec)
- `time-entry/001_SPEC.md §UC1`: 「開始/終了/経過の **3 項目**、15分単位、最後の 2 つから自動算出」とあるが、**時間入力 UI の実装方式（native/custom picker）・モバイルレイアウト・送信中ガードは未規定**。
- O59（`_shared/ui` の useSubmitGuard + BlockingOverlay、mutation 送信の二重押下ガード）は perspectives に存在するが **2026-06-08 追加**で、time-budget（2026-05-29 実装）は retrofit 未。
- → SPEC に「期待に該当する規定なし」。

### 1.3 現実 (Actual)
- `src/features/time-entry/EntryForm.tsx:101` `<fieldset className="grid grid-cols-3 gap-2">` に native `<input type="time" step={900}>`（開始 L104 / 終了 L114）+ 経過 input/span（L122-147）→ 狭幅で重なり/見切れ。
- 時刻選択は native `<input type="time">` の OS picker = 「設定」ボタン・ラベルは**ブラウザ/OS 由来でアプリ側から制御不可**（grep: コード内に custom「設定」ボタンなし）。
- `EntryForm.tsx:162` 送信ボタンは `disabled={submitting || !!invalid}` のみ。ref ロック + BlockingOverlay なし（O59 未適用）。mutation サイト: SupportButton / EntryForm / HomePage。`_shared/ui` primitive 不在。

### 1.4 照合結果
期待 ≠ SPEC（SPEC に時間入力 UI・送信ガードの規定なし）、現実 = 実装上の選択（native picker + disabled-only）。**「実装は壊れているが SPEC 通り」ではなく「SPEC が UI/UX を詰めておらず、選んだ実装方式が不十分」** → 仕様検討漏れ (revise)。
- #1（重なり）は単体では layout バグ的だが、#2/#3 は native picker 起因でラベル/見切れを**CSS では直せず custom picker への置換（設計判断）が必要**、#4 は O59 retrofit（_shared/ui 設計）。3/4 が設計変更を要するため全体を revise に寄せる（灰色ケース: 主因 = 時間入力 UI/UX 設計の不足）。

## 2. 判定根拠
1. native `<input type="time">` の「設定」ボタンはアプリ側で relabel/再レイアウト不可 → #2/#3 の本質的解決は **custom 15分 time picker への置換**（= 設計/仕様変更、bug の局所修正では不可）。
2. 元 SPEC が時間入力 UI 方式・モバイルレイアウト・送信中ガードを規定していない → 「現実 ≠ SPEC」のバグではなく「SPEC 未規定の UX ギャップ」= 仕様検討漏れ。
3. #4 は O59（require perspective、_shared/ui primitive）の retrofit。disabled-only は O59 が「ref ロックが防御主体、disabled だけでは破れる」と明記 → 設計に基づく改修 = revise。
4. 4 点とも UI/UX の作り込み（custom picker の見た目・ラベル、overlay の体験 O45 連動）を伴い**視覚/創作判断 + 視覚レビュー**が必要 → fix の局所パッチでなく revise（→ 設計 → spec-review → tdd → 視覚レビュー）が適切。

## 3. 推奨分岐先
- **コマンド**: `/flow:revise time-entry C20260608-001`
- **scope**:
  - **time-entry**: 時間入力 UI を rework — **custom 15分 time picker**（開始/終了/経過、15分グリッド、ラベルは「決定/完了」等自然な語、O38 準拠）+ **モバイル responsive レイアウト**（重なり/見切れ解消、狭幅で縦積み等）。
  - **O59 適用（#4）**: `_shared/ui` に `useSubmitGuard`（ref 同期ロック + pending）+ `<BlockingOverlay>`（pointer 遮断 + aria-busy、O45 進捗連動）+ `Button loading` の primitive を新設し、**EntryForm 記録する / SupportButton 支援する / HomePage 活動追加**が adopt。`onSubmit` を `void|Promise<void>` に拡張し完了まで await。サーバ冪等性（cost_log の tip:event_id 等）を最終防衛線に併用。
- **優先度**: medium（公開済の主要操作画面、二重登録リスク）。
- **設計判断ポイント**（revise で詰める）: custom picker の UI（ホイール/グリッド/ドロップダウン）、確定ボタン文言、_shared/ui を新規 cross-cutting として切るか time-entry 内に留めるか（O59 は _shared/ui 推奨）。

## 4. 関連
- クレーム原文: `./000_CLAIM_REPORT.md`
- O59 SoT: `~/.claude/flow-data/perspectives.md` O59_submit_double_click_guard_primitive
- 連動観点: O45（待ち時間を進捗で覆う）/ O34（視覚検証）/ O38（コピー）/ O55（実装完全性）
- 分岐先: `../revise_C20260608-001_20260608_*/`（Step 6 で作成）
