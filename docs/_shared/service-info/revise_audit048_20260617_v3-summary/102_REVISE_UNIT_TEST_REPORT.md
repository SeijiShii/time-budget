# 単体テストレポート: _shared/service-info (revise audit048)

## 実施日時
2026-06-17 16:12 (JST)

## テスト実行環境
- Vitest 2.1.9 / @electric-sql/pglite / node env

## テスト結果
| # | テストケース | ファイル | 結果 | 備考 |
|---|------------|---------|------|------|
| U3 | 固定フィールド schemaVersion=3 | collect.test.ts | ✅ | 2→3 追従 |
| U17-U19 | summary 非空 + O38 技術用語なし | collect.test.ts | ✅ | 3 観点 |
| U5 | 200 + ServiceInfo schemaVersion=3 | route.test.ts | ✅ | 追従 |
| U1,U2,U4,U12-U16 | 既存 (metrics/PII/集計) | collect.test.ts | ✅ | リグレッション維持 |
| U6-U11 | 既存 (auth/cache/method) | route.test.ts | ✅ | 維持 |

## 追加テストケース
| # | 対象 | テストケース | 追加理由 |
|---|------|------------|---------|
| U17-U19 | collectServiceInfo | summary 非空 + 技術用語なし | v3 契約 + O38 |

## サマリー
| 項目 | 値 |
|------|-----|
| 計画テスト数 | 3 修正 + 3 追加 |
| service-info スイート | 17 件 |
| 全スイート | 121 件 |
| 成功 | 121 |
| 失敗 | 0 |
| 成功率 | 100% |
