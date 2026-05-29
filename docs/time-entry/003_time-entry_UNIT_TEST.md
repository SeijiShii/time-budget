# time-entry 単体テスト計画

> **入力**: ./001_time-entry_SPEC.md, ./002_time-entry_PLAN.md
> **最終更新**: 2026-05-29

## 1. テストケース一覧

### 1.1 正常系(timeCalc 中核)
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| N1 | timeCalc | started=9:00, ended=10:00 | duration=60 |
| N2 | timeCalc | started=9:00, duration=90 | ended=10:30 |
| N3 | timeCalc | ended=10:00, duration=45 | started=9:15 |
| N4 | timeCalc | duration のみ=30 | started/ended=null, duration=30 |
| N5 | POST | 有効 entry | 作成 |
| N6 | MoodSelector | 提案ムード=good | good が選択状態で初期表示 |

### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| E1 | timeCalc | ended < started | エラー(負 duration) |
| E2 | POST | duration=10(非15倍数) | 400 |
| E3 | PATCH/DELETE | 他人 entry | 404(SEC-001) |
| E4 | POST | mood 不正 | 400 |

### 1.3 境界値(15分丸め)
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| B1 | timeCalc 丸め | started=9:00, ended=9:50(50分) | duration=45(最寄り15) ※round 規則を実装と一致 |
| B2 | timeCalc 丸め | 9:00→9:53(53分) | duration=60 |
| B3 | duration | 15(最小) | OK |
| B4 | logged_date | 未来日 | 許可(warning) |

## 2. Mock 方針
| 対象 | 方針 |
|---|---|
| timeCalc | 純関数、mock 不要 |
| DB | dev ブランチ or pglite |
| auth | mock AuthProvider |
| 時刻(now) | 固定値注入(loggedDate デフォルト) |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 85%(timeCalc は 95%) | 分岐 | 80% |

## 4. 既存ユーティリティ依存
- _shared/types(Mood), _shared/auth(withOwner)。

## 5. テスト実行環境
- vitest。timeCalc を最優先で網羅。

## 6. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
