# _shared/service-info 単体テスト計画 (契約 v3 summary 追従)

> **入力**: `./001_REVISE_SPEC.md`, `./002_REVISE_PLAN.md`, 既存 collect.test / route.test
> **最終更新**: 2026-06-17

## 1. 追加テストケース
### 1.1 正常系
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| U17 | collectServiceInfo | 任意 db | `schemaVersion === 3` |
| U18 | collectServiceInfo | 任意 db | `summary` が非空文字列 (length > 10) |
| U19 | collectServiceInfo | 任意 db | `summary` に技術用語 (schemaVersion/API/DB/SQL/JSON 等) を含まない (O38) |

## 2. 修正テストケース
| ID | 対象 | 修正前 | 修正後 | 理由 |
|---|---|---|---|---|
| U3 (collect.test) | 固定フィールド | `schemaVersion).toBe(2)` | `toBe(3)` | v3 追従 |
| U5 (route.test) | 200 + ServiceInfo | `schemaVersion).toBe(2)` | `toBe(3)` | v3 追従 |

## 3. 削除テストケース
| ID | 対象 | 削除理由 |
|---|---|---|
| (なし) | | |

## 4. リグレッション強化
- 既存 U16 (PII=user_id 非含) を維持。summary は固定文で PII 非含を確認。
- metrics[] 件数・キーが不変であることを既存 U1 で担保。

## 5. Mock 方針差分
| 対象 | 前回 | 今回 | 理由 |
|---|---|---|---|
| DB | pglite 実 DB | 同上 | 変更なし |

## 6. カバレッジ目標
| 種別 | 目標 | 根拠 |
|---|---|---|
| 行 | 80% | 既存継承 |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 | /flow:revise |
