<!-- auto-generated-start -->
# 設計レビューレポート — _shared/service-info

**レビュー日**: 2026-06-08
**レビュー実施者**: Claude (opus-4-8) + seiji
**対象**: _shared/service-info（O48 v2 service-hub 連携エンドポイント）
**入力**: docs/_shared/service-info/001-004 + concept.md §6 + perspectives O48/O49
**観点ソース**: 組み込みチェックリスト + ~/.claude/flow-data/review-perspectives.md (P1..P40, P81/P83)
**モード**: auto-pick
**severity-threshold**: low

## 1. レビューサマリー

| 観点 | 評価 | 備考 |
|------|------|------|
| 仕様の明確性 | OK | 契約は O48 v2 で固定、レスポンス型・認証・エラー明確 |
| 既存パターンとの一貫性 | 要確認→是正 | route 戻り型を time-budget 流儀へ（R1）。テストは co-located `.test.ts`（既存と一致） |
| API 設計 | OK | `GET /api/hub/service-info`、Bearer、schemaVersion=2（契約準拠） |
| エラーハンドリング | OK | fail-safe 401（env 未設定含む）/ degraded 部分劣化 / 500 内部 |
| テストカバレッジ | OK | 003 正常/異常/境界（30日・24h・tip:* フィルタ・PII非含）網羅 |
| 影響範囲・副作用 | OK | 新規追加のみ。DB 書込なし。Vercel 関数 9→10（O49 上限12内、残2枠を注記） |
| API 流用・責務逸脱 | OK | collect=集計のみ / route=認証+cache / entrypoint=配線、責務分離 |
| 既存実装の再利用 | 要確認→是正 | `getDb()`/`allow()` 再利用。naze-bako の ApiResult は time-budget 不在（R1） |
| データ移行・互換性 | OK | スキーマ変更なし。HUB は v1/v2 両許容（producer は v2 露出） |
| 権限・認可 | OK | HUB 共通シークレット、ユーザー ctx 非依存、公開ヘルスと分離 |

## 2. 指摘事項 (severity 降順)

### [R1] route.ts 戻り型を time-budget 流儀に揃える (severity=Medium)
- **対象**: 002_PLAN（route.ts / api entrypoint）
- **現状**: 参照実装 naze-bako の `route.ts` は `@/server/route-api` の `ApiResult` を返す。
- **問題**: time-budget には `server/route-api` / `ApiResult` が**存在しない**（grep 確認）。参照実装を逐語移植すると未定義 import になる（P19: 「新規」前に既存確認）。
- **推奨**: route.ts は**ローカル最小型 `{ status: number; body: unknown } | null`** を返す。method 確認は既存 `api/_lib/runtime.ts` の `allow()` を entrypoint 側で再利用、認証は env secret 比較を route 内で実施。
- **種別**: 指摘事項（自動反映）
- **chosen**: ローカル最小型 + 既存 `allow()`/`getDb()` 再利用
- **反映先**: 002_PLAN ファイル一覧（route.ts / entrypoint 行を更新済）

### [R2] version は runtime で package.json を読まない (severity=Low)
- **対象**: 001_SPEC（ServiceInfo.version）
- **現状**: 「package.json version」と記載。
- **問題**: Vercel serverless 関数で package.json を runtime 読みするのはバンドル境界が曖昧（P14）。
- **推奨**: O48 上 `version` は optional。ビルド時定数で埋めるか省略する。
- **chosen**: optional 維持 + ビルド定数 or 省略
- **反映先**: 001_SPEC（`version?` 行に spec-review R2 コメント付与済）

### [R3] mau はゲスト ID も計数する点を明示 (severity=Info)
- **対象**: 001_SPEC §3.2 mau
- **現状**: 「直近30日に記録を持つ distinct user_id」。
- **問題**: user_id には `guest_*`（client 生成 device-id）も含む。
- **評価**: 「アクティブ（ゲスト含む）」として妥当。`linkGuest` がサインイン時に user_id を移行するため二重計数は基本起きない。仕様変更不要、Info として記録。
- **chosen**: 現状維持（ゲスト込み MAU）

## 3. コードベース調査結果

### 3.1 既存パターン
- `api/*` は **file-per-endpoint**（catch-all 不採用）。各 handler は `default async function handler(req,res)`、先頭で `allow()`、`try { getDb(); ... } catch (e) { sendError(res,e) }`。
- 認証ヘルパ `requireUserId(req)`（Clerk Bearer or `x-guest-id`）。**HUB 認証はこれと別系**（env secret 比較、ユーザー ctx 不要）。
- 集計クエリは `db/queries/*`（drizzle `sql<number>` count/sum、`aggregateByActivity` が参照例）。テストは co-located `.test.ts`。
- tip は `cost_log`（`provider='stripe'`, `metric='tip:<eventId>'`, count=1）に冪等記録。tip 専用テーブルは無い。

### 3.2 影響範囲分析
| 変更対象 | 既存呼び出し箇所 | 呼び出し元の前提 | 破壊リスク |
|---|---|---|---|
| `api/hub/service-info.ts`（新規） | なし（新規） | — | なし |
| `src/features/service-info/*`（新規） | なし | — | なし |
| `.env.example` | 追記のみ | — | なし |
| Vercel 関数数 | 9 → 10 | Hobby 上限 12 | 低（残 2 枠、O49 で注視） |

### 3.3 API 責務の評価
- collect（集計） / route（認証+cache） / entrypoint（配線）で責務分離。流用・逸脱なし。
- `cost_log` を収益集計に読むのは support の記録仕様（tip:*）と一致、責務整合。

## 4. 設計判断ログ

| # | 判断項目 | 結論 | chosen_type | 反映先 |
|---|---|---|---|---|
| D1 | route 戻り型 | ローカル最小型（ApiResult 非 import） | auto-recommended | 002_PLAN |
| D2 | version 取得 | optional + ビルド定数/省略 | auto-recommended | 001_SPEC |
| D3 | mau のゲスト計数 | 現状維持（ゲスト込み） | auto-recommended | （仕様変更なし） |

## 5. 次のステップ
- 反映済み 001/002 を確認
- `/flow:tdd _shared/service-info` で実装着手（Phase 1 collect → Phase 2 route → Phase 3 entrypoint）
- 実装完了時: service-hub repo へ consumer 追従 follow-up 起票（CF-20260607-002）
<!-- auto-generated-end -->
