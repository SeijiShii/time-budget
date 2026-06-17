# legal 変更仕様書 (アプリ内セルフサービス全データ削除 + プラポリ整合)

> **改修種別**: 機能拡張 (法務整合 + データ削除導線)
> **issue / slug**: audit001 / self-service-deletion
> **基準 SPEC**: `../001_legal_SPEC.md`
> **最終更新**: 2026-06-17
> **タグ**: feature, auth-required (owner-scoped), stateful (破壊的データ操作)

---

## 1. 変更概要

ゲスト/匿名利用 (localStorage device-id) では運営側がユーザー本人を特定できず、プラポリの「削除をご希望の場合はお問い合わせください」(窓口削除) は**履行不能**。本改修は (a) ユーザー自身がアプリ内で自分の全データ (activities + time_entries) を削除できる**セルフサービス削除導線**を新設し、(b) プラポリの「開示・訂正・削除」節を「ゲスト利用時は運営側で個人を特定できないため、削除はアプリ内のセルフサービスで行う」旨へ整合させる。個情法/GDPR の「履行可能な削除手段の提供」を満たす。

## 2. 変更前 vs 変更後

### 2.1 UC 変更
| UC ID | 変更前 | 変更後 | 理由 |
|---|---|---|---|
| UC3 (新規) | なし | ユーザーが設定画面から「全データを削除」を実行 → 確認 → 自分の activities/time_entries を全削除 | 履行可能な削除手段 (O12×O22) |
| プラポリ削除節 | 「削除をご希望の場合はお問い合わせください」 | 「アプリ内 (設定 → 全データ削除) でいつでもご自身で削除できます。ゲスト利用時は運営側で個人を特定できないため、削除はアプリ内のセルフサービスで行います」 | 履行不能な約束の是正 |

### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| `DELETE /api/account` | なし | 認証 owner (Clerk sub or `x-guest-id`) の全 time_entries + activities を削除。200 `{ deletedEntries, deletedActivities }` | 互換 (新規エンドポイント) |
| ルート `/settings` | なし | 設定画面 (危険操作: 全データ削除) | 互換 (新規ルート) |
| Footer / 導線 | legal 3 リンクのみ | 「設定」リンクを追加 (全画面から到達、O55) | 互換 (追加) |

### 2.3 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| activities / time_entries | スキーマ変更なし。実行時に owner-scoped DELETE を行うのみ (`time_entries.activity_id → activities.id ON DELETE CASCADE` 既存)。time_entries を先に明示 DELETE → activities を DELETE で取りこぼしなし | 不要 (DDL 変更なし) |

### 2.4 バリデーション・エラー変更
| 対象 | 変更前 | 変更後 |
|---|---|---|
| 削除実行 | なし | owner 未解決時 401 (`requireUserId` の AuthRequiredError)。確認ステップ (二段確認 or 文言タイプ確認) を経ないと実行不可 (UI 側) |

## 3. 影響範囲

| 対象 | 影響度 | 説明 |
|---|---|---|
| 機能 legal | 高 | プラポリ文言の整合 (直接対象) |
| 横断 _shared/db (activities/time_entries) | 高 | owner-scoped 一括削除サービスを追加 |
| 機能 account (新規) | 高 | 設定画面 + 削除導線を新設 |
| api/account (新規) | 高 | DELETE エンドポイント |
| auth (ownership) | 中 | `requireUserId` を再利用 (変更なし) |
| guest (localStorage) | 中 | 削除成功後にローカル guest id を任意リセット (新規データは新 guest id で開始) |

## 4. 後方互換性

- **互換維持**: ✅ (既存挙動は不変。全て新規追加)
- 非互換変更なし。既存ユーザーへの影響なし (削除はユーザー本人の明示操作時のみ発火)。

## 5. ロールバック方針

- **コード revert で戻せる**: ✅ (新規ファイル + プラポリ文言。revert で完全に元へ戻る)
- **DB マイグレーションのロールバック**: 無 (DDL 変更なし)
- 注: 実行時 DELETE はユーザー本人の意図的操作であり、運用ロールバック対象ではない (本人が消したデータの復元は提供しない = 仕様。プラポリ/規約にデータ保全非保証を既記載)。

## 6. リリース戦略

- **方式**: 一括 (フィーチャーフラグ不要、追加機能で既存影響なし)
- ロールアウト: 通常デプロイ。release 前 full audit の Critical 解消項目として優先。

## 7. 詳細仕様 (新仕様)

### 7.1 詳細 UC (新仕様)

#### UC3: 全データ削除 (セルフサービス)
- トリガー: 設定画面 (`/settings`) の「全データを削除」ボタン。
- 前提: owner 解決可能 (ゲスト or サインイン済)。
- 処理:
  1. 確認ダイアログ表示 (「この操作は取り消せません。すべての活動と記録が削除されます」)。誤操作防止に二段確認 (チェック or 確認入力)。
  2. 確定で `DELETE /api/account` を呼ぶ。
  3. 成功 → トースト「すべてのデータを削除しました」+ ホームへ遷移。ローカル guest id はリセットし、以後は新しい空の状態で開始。
- 出力: 削除件数 (内部)、ユーザーには完了メッセージ。

### 7.2 入出力 (新仕様)
- `DELETE /api/account`:
  - 認証: `requireUserId(req)` (Clerk sub or `x-guest-id`)。
  - 副作用: `purgeOwnerData(db, userId)` = `DELETE FROM time_entries WHERE user_id=$1` → `DELETE FROM activities WHERE user_id=$1` (1 トランザクション)。
  - レスポンス: 200 `{ deletedEntries: number, deletedActivities: number }`。
  - エラー: 401 (owner 未解決) / 405 (method) / 500。

### 7.3 データモデル (新仕様)
- 変更なし。`purgeOwnerData` は owner-scoped DELETE のみ。cost_log (内部コスト計測、PII 非含) は対象外。

### 7.4 バリデーション・エラー (新仕様)
- UI: 確認ステップ未通過では DELETE を呼ばない。
- API: owner 必須。owner-scope を必ず `WHERE user_id` で限定 (他人のデータを消さない、SEC-001 と同原則)。

### 7.5 機能固有 NFR + 既存連携 (新仕様)
- べき等: 二度実行しても安全 (2 回目は 0 件削除)。
- O12×O22: プラポリの削除手段が「アプリ内で履行可能」になることが本改修の DoD 中核。
- 依存: _shared/db (drizzle), _shared/auth (requireUserId), design-system (確認ダイアログ/危険操作のトーン)。

## 8. タグ別追加項目
- **auth-required**: owner-scope を `WHERE user_id` で厳格化。ゲスト/サインインの双方で本人データのみ削除。
- **stateful (破壊的)**: 確認ステップ必須。削除はトランザクションで原子的。

## 9. 未決事項

### [論点-001] 削除後のローカル guest id 扱い
- **影響範囲**: src/features/auth/guest.ts, UC3 ステップ 3
- **詰めるべき問い**: 削除後に同一 guest id を維持するか、新規発番するか。
- **候補案**: (A) 新規発番 (完全リセット感、推奨) / (B) 同一維持 (空データで継続)。
- **推奨**: **(A) 新規発番**。「全データ削除 = まっさらに戻す」のメンタルモデルに合致。サインイン済ユーザーは Clerk owner 維持 (guest id 無関係)。
- **判断期限**: 実装 (tdd) 時に確定。
- **担当**: 本人 (auto-pick で A を採用、Drift あれば遡及)。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 (AUDIT Critical 是正) | /flow:revise |
