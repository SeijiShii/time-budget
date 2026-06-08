# time-entry 単体テスト計画（時間入力 UI 改善 + 送信ガード）

> **入力**: `./001_REVISE_SPEC.md`, `./002_REVISE_PLAN.md`, 既存 EntryForm.test.tsx
> **最終更新**: 2026-06-08

---

## 1. 追加テストケース

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| U-G1 | useSubmitGuard | run(fn) を**同期2連打** | fn は **1回だけ**実行（ref ロック）、pending true→false |
| U-G2 | useSubmitGuard | run(asyncFn) 完了 | 完了まで pending=true、解決後 false |
| U-G3 | useSubmitGuard | run(fn) が reject | pending が false に戻る（ロック解除、再試行可） |
| U-O1 | BlockingOverlay | pending=true | overlay 表示 + `aria-busy=true` + pointer 遮断（pointer-events:none 配下） |
| U-O2 | BlockingOverlay | pending=false | overlay 非表示、操作可能 |
| U-T1 | TimeSelect | 時=9, 分=30 選択 | onChange("09:30") |
| U-T2 | TimeSelect | value="14:15" | 時=14・分=15 が選択状態 |
| U-T3 | TimeSelect | 分 options | 00/15/30/45 のみ（15分粒度保証） |
| U-S1 | SubmitButton | 押下 | useSubmitGuard.run 経由で onSubmit 実行 + 実行中 disabled + overlay |

### 1.2 異常系
| ID | 対象 | 条件 | 期待 |
|---|---|---|---|
| U-T4 | TimeSelect | value="" | 時/分とも未選択（プレースホルダ） |
| U-E1 | EntryForm | 終了<開始 | 既存どおり「終了は開始より後に」+ 送信不可 |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| U-T5 | TimeSelect | 23:45 / 00:00 | 端の時刻も選択可 |

## 2. 修正テストケース
| ID | 対象 | 修正前 | 修正後 | 理由 |
|---|---|---|---|---|
| M-1 | EntryForm.test | native time input を value 変更 | TimeSelect の時/分 select を操作 | UI 置換 |
| M-2 | EntryForm.test 送信 | click で即 onSubmit | useSubmitGuard 経由（async await） | O59 |

## 3. 削除テストケース
なし（native input 専用アサーションは M-1 で置換）。

## 4. リグレッション強化
- 既存: 提案ムード prefill / duration 自動算出 / 15分丸め / 終了<開始 エラー は維持して再確認。
- 追加: 2連打で entry が1件だけ作成される（O59、mutation 回数 spy）。

## 5. Mock 方針差分
| 対象 | 前回 | 今回 | 理由 |
|---|---|---|---|
| onSubmit | 同期 spy | async spy + 呼び出し回数検証 | O59 多重起動防止の検証 |

## 6. カバレッジ目標
| 種別 | 目標 | 根拠 |
|---|---|---|
| 行 | 80% | 既存継承 |
| 分岐 | 70% | 既存継承（ロック分岐を必ず通す） |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成 | /flow:revise |
