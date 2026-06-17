# _shared/service-info 変更計画書 (契約 v3 summary 追従)

> **入力**: `./001_REVISE_SPEC.md`, Step 2 で読んだ collect.ts / route.ts / 既存テスト
> **最終更新**: 2026-06-17

## 1. 既存ファイル変更一覧
| ファイル | 変更内容 | リスク | 関連 SPEC § |
|---|---|---|---|
| `src/features/service-info/collect.ts` | `ServiceInfo.schemaVersion: 3`、`summary: string` 追加、`SERVICE_SUMMARY` 定数追加、返り値に summary + schemaVersion=3 | 低 | §7.1-7.2 |
| `src/features/service-info/collect.test.ts` | U3 の `schemaVersion).toBe(2)` → `3`、summary 検証 (非空/技術用語なし) を追加 | 低 | §7.1 |
| `src/features/service-info/route.test.ts` | U5 の `schemaVersion).toBe(2)` → `3` | 低 | §2.1 |

## 2. 新規ファイル一覧
| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| (なし) | | | |

## 3. 削除ファイル一覧
| ファイル | 削除理由 | 代替 |
|---|---|---|
| (なし) | | |

## 4. マイグレーション要否
- DB スキーマ変更: ❌ / 既存データ変換: ❌ / 設定変更: ❌ / ストレージ: ❌ (summary はビルド定数)

## 5. 実装 Phase 分割
### Phase 1 (RED→GREEN→IMPROVE): summary 追従
- 対象: collect.ts 型 + 定数 + 返り値、テスト 2 ファイルの schemaVersion 修正 + summary 検証追加
- ゴール: `collectServiceInfo` が `schemaVersion:3` + 非空 `summary` を返す。既存 metrics/PII テスト維持。

## 6. 依存関係順序
- 単一 Phase (collect → テスト追従)。route は collect 返り値を透過するため自動追従。

## 7. ロールアウト計画
| ステップ | 内容 | 期日 | 検証 |
|---|---|---|---|
| 1 | 実装 + テスト green | release 前 | unit |
| 2 | デプロイ | release 時 | hub が summary を pull 確認 |

## 8. リスク・注意点
- schemaVersion を 2→3 にするとリテラル型を参照する既存アサーションが落ちる → テスト 2 箇所を同時修正 (本計画 §1)。

## 9. 完了の定義 (DoD)
- [ ] `ServiceInfo.summary` + `schemaVersion:3` 実装
- [ ] summary が O38 一般向け (技術用語なし)・非空
- [ ] 既存 service-info テスト全 green (schemaVersion 追従)
- [ ] PII 非含・metrics 不変を維持

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 | /flow:revise |
