# _shared/service-info E2E テスト計画 (契約 v3 summary 追従)

> **入力**: `./001_REVISE_SPEC.md`, 既存 `../004__shared_service-info_E2E_TEST.md`
> **最終更新**: 2026-06-17

## 1. 変更 UC シナリオ
| シナリオ ID | 前提 | 操作ステップ | 期待結果 |
|---|---|---|---|
| E1 | 共有シークレット設定済 | `GET /api/hub/service-info` を正しい secret で叩く | 200、body に `schemaVersion:3` + 非空 `summary` を含む |

## 2. リグレッションシナリオ (既存 UC、重要度高)
| UC | シナリオ ID | 確認観点 |
|---|---|---|
| service-info auth | R1 | secret 不一致/欠落で 401 (既存挙動維持) |
| service-info PII | R2 | レスポンスに user_id を含まない (summary 追加後も維持) |

## 3. 移行検証シナリオ
- なし (DDL 変更なし)。

## 4. 環境要件差分
| 項目 | 前回 | 今回 | 理由 |
|---|---|---|---|
| (なし) | | | |

## 5. 期待 KPI
| 指標 | 目標 |
|---|---|
| hub が summary を pull して showcase 表示 | 100% |

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 | /flow:revise |
