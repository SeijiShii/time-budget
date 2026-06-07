# 単体テストレポート: _shared/service-info

## 実施日時
2026-06-08 09:00 (JST)

## 関連ドキュメント
- [003__shared_service-info_UNIT_TEST.md] - 単体テスト項目 (計画)

## テスト実行環境
- ランタイム: Node (vitest environment=node)
- テストフレームワーク: Vitest 2.1.9
- DB: PGlite (埋め込み Postgres) + drizzle/pglite (既存 supportService/aggregateByActivity 流儀)

## テスト結果

| # | テストケース | テストファイル | 結果 | 備考 |
|---|------------|-------------|------|------|
| U1 | 集計値が正しい (mau/活動/記録/24h/tip/収益) | collect.test.ts | ✅ | mau=2,act=2,entries=3,24h=1,tip=2,yen=200 |
| U2 | 空 DB で全 metric=0, status=ok | collect.test.ts | ✅ | |
| U3 | 固定フィールド (schemaVersion/service/iconUrl/version) | collect.test.ts | ✅ | schemaVersion=2 |
| U4 | generatedAt = 注入 now の ISO | collect.test.ts | ✅ | now 決定性 |
| U12 | 一部集計失敗 → 0 埋め + degraded | collect.test.ts | ✅ | DROP cost_log で再現 |
| U13 | mau 30日 window 境界 | collect.test.ts | ✅ | window 外は除外 |
| U14 | entries_24h 24h 境界 / total 全件 | collect.test.ts | ✅ | |
| U15 | tip 集計 = stripe & tip:* のみ | collect.test.ts | ✅ | 非 tip を除外 |
| U16 | レスポンスに PII (user_id) 非含 | collect.test.ts | ✅ | JSON に user_id 不在 |
| U5 | secret 一致+GET+正パス → 200+ServiceInfo | route.test.ts | ✅ | |
| U6 | TTL 内キャッシュ (同一参照) / reset で再生成 | route.test.ts | ✅ | now 注入 |
| U7 | Authorization 欠落 → 401 | route.test.ts | ✅ | |
| U8 | secret 不一致 → 401 | route.test.ts | ✅ | |
| U9 | expectedSecret 未設定 → 401 (fail-safe) | route.test.ts | ✅ | 設定漏れで全公開しない |
| U10 | method=POST → null | route.test.ts | ✅ | 次分岐委譲 |
| U11 | path 不一致 → null | route.test.ts | ✅ | |

## 追加テストケース
追加テストケースなし (計画 U1-U16 を網羅実装、U6 はキャッシュを参照同一性で検証)。

## サマリー

| 項目 | 値 |
|------|-----|
| 計画テスト数 | 16件 |
| 追加テスト数 | 0件 |
| 合計 | 16件 |
| 成功 | 16件 |
| 失敗 | 0件 |
| 成功率 | 100% |
| 全スイート回帰 | 91件 全 green (17 ファイル) |
| 型チェック | tsc --noEmit clean |
