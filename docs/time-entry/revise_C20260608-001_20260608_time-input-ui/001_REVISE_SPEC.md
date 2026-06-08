# time-entry 変更仕様書（時間入力 UI 改善 + 送信ガード）

> **改修種別**: 機能変更（UI/UX）
> **issue / slug**: C20260608-001 / time-input-ui
> **基準 SPEC**: `../../001_time-entry_SPEC.md`
> **起点クレーム**: `../claim_C20260608-001_20260608_time-input-ui/001_TRIAGE.md`
> **最終更新**: 2026-06-08
> **タグ**: feature, auth-required

---

## 1. 変更概要
やったこと入力画面の時間入力 UI が (1) 重なり/見切れ (2)(3) native time picker の「設定」ボタン見切れ・不自然ラベル、を抱える。さらに (4) 送信中の二重押下ガード（O59）が未適用。これらを (1-3) **native `<input type="time">` を custom な時間選択 UI に置換 + responsive レイアウト**、(4) **`_shared/ui` に O59 primitive（useSubmitGuard + BlockingOverlay）を新設し全 mutation サイトが adopt** で解消する。DB 変更なし。

## 2. 変更前 vs 変更後

### 2.1 UC 変更
| UC ID | 変更前 | 変更後 | 理由 |
|---|---|---|---|
| UC1（時間入力） | native `<input type="time" step=900>` × 開始/終了 を `grid-cols-3` | custom 時刻選択（時 select 0-23 + 分 select 00/15/30/45）、狭幅で縦積み | native picker の「設定」ボタン制御不可 + 15分粒度を UI で強制 + 重なり解消 |
| UC1（送信） | `disabled={submitting}` のみ | 1回目押下で ref ロック + BlockingOverlay で入力遮断、完了まで await（O59） | disabled だけでは速い2連打を通し二重登録（O59） |

### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| EntryForm 内部の時刻 state | `"HH:MM"` 文字列（native input） | `"HH:MM"` 文字列（時+分 select から合成）— **API 契約は不変** | 互換（保存形式 startedAt/endedAt/durationMin は同一） |
| 送信ボタン | `onClick`/form submit | useSubmitGuard 経由（onSubmit は `void\|Promise<void>`） | 互換（外形は同じボタン） |

### 2.3 データモデル変更
なし（time_entries 不変、マイグレーション不要）。

### 2.4 バリデーション・エラー変更
変更なし（終了>開始 / 15分倍数 / duration>0 は既存維持）。custom select は 15分粒度を構造的に保証（分は 00/15/30/45 のみ）。

## 3. 影響範囲
| 対象 | 影響度 | 説明 |
|---|---|---|
| time-entry（EntryForm） | 高 | 時刻入力 UI 置換 + 送信ガード |
| _shared/ui（新設） | 高 | O59 primitive（useSubmitGuard / BlockingOverlay / Button loading） |
| support（SupportButton） | 中 | O59 adopt（支援する） |
| home（HomePage） | 中 | O59 adopt（活動追加 + entry 送信） |

## 4. 後方互換性
- **互換維持**: ✅（保存データ形式・API 契約とも不変、UI 内部実装のみ変更）。
- 非互換変更なし → MIGRATION 不要。

## 5. ロールバック方針
- **コード revert で戻せる**: ✅（UI コンポーネント + _shared/ui 追加のみ、DB 変更なし）。
- フィーチャーフラグ不要（視覚レビュー green 後にデプロイ、問題時は revert + 再デプロイ）。

## 6. リリース戦略
- 方式: 一括（UI 改修、視覚レビュー green → 通常デプロイ）。
- 公開済アプリのため、tdd → /flow:design --review-only（視覚 + 実機）→ 再デプロイの順。

## 7. 詳細仕様（新仕様）

### 7.1 詳細 UC（新仕様）
- **UC1 時刻入力**: 開始・終了それぞれ「時（0-23）」「分（00/15/30/45）」の 2 select。未選択（空）も可（duration 直接入力フォールバック維持）。開始・終了が揃えば duration 自動算出（既存ロジック `resolveDuration`/`roundTo15` 不変）。
- **レイアウト**: 開始/終了/経過は広幅で横並び可だが、**狭幅（モバイル）では縦積み**にして重なり/見切れを解消（`grid-cols-1 sm:grid-cols-3` 等）。各フィールドに十分な幅。
- **送信（O59）**: 記録するボタン押下 → 即 ref ロック（同期）→ `<BlockingOverlay>` で全体の pointer 遮断 + `aria-busy` + 進捗表示（O45）→ async 完了まで待ち → 解除。2回目以降の押下は ref ロックで無視。

### 7.2 入出力（新仕様）
API 契約不変（§2.2）。EntryFormValues 不変。

### 7.3 データモデル（新仕様）
不変。

### 7.4 バリデーション・エラー（新仕様）
不変（§2.4）。

### 7.5 機能固有 NFR + 既存連携（新仕様）
- O59: ref ロックが防御主体（setState 非同期で速い2連打が state チェックを両方通過しうる）。サーバ冪等性（cost_log の tip:event_id 等）を最終防衛線に併用。
- O45: 待ち時間はブランド進捗で覆う（BlockingOverlay にスピナー/文言）。
- O38: ボタン/ラベル文言は技術用語なし・自然語（確定ラベルは「決定」等、native「設定」を排除）。

## 8. タグ別追加項目
- auth-required: 変更なし（owner スコープ既存）。

## 9. 未決事項

### [論点-001] custom 時刻選択 UI の見た目
- **影響範囲**: EntryForm の時刻入力
- **詰めるべき問い**: 時+分 の 2 select（最小・確実）か、custom popover（ホイール/グリッド、リッチ）か。
- **候補案**: 案A=時(select)+分(select 00/15/30/45)（シンプル・モバイル堅牢・native picker 問題を完全回避）/ 案B=custom popover（リッチだが実装/視覚レビュー負荷大）。
- **推奨**: 案A（15分粒度を構造保証 + 重なり/見切れ/「設定」問題を一掃 + 実装軽量）。視覚レビュー（/flow:design）で最終調整。
- **判断期限**: tdd 着手前（spec-review で確定）。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成（claim C20260608-001 起点） | /flow:revise |
