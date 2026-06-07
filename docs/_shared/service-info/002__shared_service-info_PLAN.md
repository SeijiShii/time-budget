# _shared/service-info 実装計画書

> **入力**: `./001__shared_service-info_SPEC.md`, `../../concept.md` §1.4 / §4.3, perspectives O48 / O49
> **最終更新**: 2026-06-08

---

## 1. 実装対象ファイル一覧

| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/features/service-info/collect.ts` | `collectServiceInfo(db)` — 集計クエリ → `ServiceInfo`。型定義（`Metric` / `ServiceInfo`）も export。injectable db。 | db/schema, drizzle | ~90 |
| `src/features/service-info/route.ts` | `handleHubServiceInfo(opts)` — path/method 確認 + Bearer 認証 + モジュールキャッシュ + collect 呼び出し。`__resetServiceInfoCache()` をテスト用に export。**戻り値はローカル最小型 `{ status: number; body: unknown } \| null`**（naze-bako の `@/server/route-api` ApiResult は time-budget に存在しないため import しない）。 | collect | ~55 |
| `api/hub/service-info.ts` | Vercel Function entrypoint。既存 `allow(req,res,['GET'])` で method、`route.ts` を呼び status/body を res に流す。`requireUserId` は使わない（HUB 認証は env secret 比較）。 | route, _lib/runtime(getDb, allow), @vercel/node | ~25 |
| `.env.example` | `HUB_SERVICE_INFO_SECRET=` 追記（実値は書かない） | — | +2 |

> 既存 `api/_lib/runtime.ts` の `getDb()` を再利用。`requireUserId` は使わない（HUB 認証はユーザー ctx 非依存）。

## 2. 実装 Phase 分割（/flow:tdd 連携）

### Phase 1 (RED→GREEN→IMPROVE): collect 集計ロジック
- 対象: `src/features/service-info/collect.ts` + `collect.test.ts`
- テスト対象: mau / total_activities / total_entries / entries_24h / tip_count / tip_total_yen の各集計が正しい。空 DB で全 0、status='ok'。schemaVersion=2 / service='time-budget' / iconUrl / generatedAt 固定（now 注入）。
- ゴール: in-memory/mock db or 実 db フィクスチャで集計値が期待どおり。

### Phase 2 (RED→GREEN→IMPROVE): route 認証 + キャッシュ
- 対象: `src/features/service-info/route.ts` + `route.test.ts`
- テスト対象: 秘密一致=200+body、不一致/欠落/env未設定=401、GET以外/別path=null、キャッシュ TTL 内は collect を再呼び出ししない（now 注入）。
- ゴール: fail-safe 401 + キャッシュ動作。

### Phase 3: Vercel entrypoint 配線
- 対象: `api/hub/service-info.ts`
- テスト対象: handler が route を呼びステータス/JSON を流す（VercelRequest/Response mock）。
- ゴール: 配線 smoke。`.env.example` に key 追記。

## 3. 依存関係順序

```mermaid
graph TD
  DB[_shared/db schema] --> COL[collect.ts]
  COL --> RT[route.ts]
  RT --> API[api/hub/service-info.ts]
  ENV[.env.example HUB_SERVICE_INFO_SECRET] --> API
```

## 4. 既存ファイルへの影響

| ファイル | 変更内容 | リスク |
|---|---|---|
| `.env.example` | `HUB_SERVICE_INFO_SECRET` 追記 | 低 |
| Vercel 関数数 | 9 → 10（Hobby 上限 12, O49） | 低（上限内、要監視: 残り 2 枠） |
| `vercel.json` / build config | 新 api ファイルは自動検出（既存 file-per-endpoint と同様、設定変更不要の見込み — tdd で確認） | 低 |

## 5. 横断フォルダへの追加・変更

| 横断フォルダ | 追加・変更内容 |
|---|---|
| `_shared/service-info` | 新規作成（本設計） |
| `_shared/db` | 変更なし（参照のみ） |

## 6. リスク・注意点
- **O49 関数上限**: 10/12。今後 endpoint を増やす場合は catch-all 統合を検討（本機能では不要）。
- **秘密の取り扱い**: `HUB_SERVICE_INFO_SECRET` は server env のみ。レスポンス/ログに出さない。release で Vercel env（production）へ設定（Class C）。
- **CF-20260607-002 consumer 追従**: `tip_total_yen` / `mau` は service-hub repo 側で型拡張 + 表示実装 + services 登録が必要。本実装完了時に follow-up 起票（AI_LOG §並行情報）。
- **キャッシュと db 捕捉**: キャッシュは値のみ保持し db インスタンスを閉じ込めない（prod の per-request db で stale 化しないため、naze-bako 流儀）。

## 7. 完了の定義（Definition of Done）
- [ ] Phase 1-3 完了、collect/route/entrypoint 実装
- [ ] 単体カバレッジ 行80%/分岐70%
- [ ] E2E（HTTP 統合）: 401/200/PII非含/schema 妥当性 green
- [ ] `.env.example` 更新
- [ ] レビュー（/flow:spec-review）通過
- [ ] service-hub consumer 追従 follow-up 起票済

## 8. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成 | /flow:feature |
