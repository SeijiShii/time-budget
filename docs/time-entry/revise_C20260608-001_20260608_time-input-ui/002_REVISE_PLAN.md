# time-entry 変更計画書（時間入力 UI 改善 + 送信ガード）

> **入力**: `./001_REVISE_SPEC.md`, `../../concept.md` §1.4, Step2 読み（EntryForm/SupportButton/HomePage/timeCalc）
> **最終更新**: 2026-06-08

---

## 1. 既存ファイル変更一覧
| ファイル | 変更内容 | リスク | 関連 § |
|---|---|---|---|
| `src/features/time-entry/EntryForm.tsx` | native `<input type="time">` → `<TimeSelect>`（時+分）に置換、レイアウトを `grid-cols-1 sm:grid-cols-3` へ、記録するボタンを `useSubmitGuard` + `<BlockingOverlay>` 経由に | 中（既存テスト調整要） | §7.1 |
| `src/features/support/SupportButton.tsx` | 支援するボタンを useSubmitGuard + BlockingOverlay 経由に | 低 | §3 |
| `src/features/home/HomePage.tsx` | 活動追加（handleAdd / createActivity）+ entry 送信を useSubmitGuard 経由に | 低 | §3 |

## 2. 新規ファイル一覧
| ファイル | 責務 | 依存 | LOC |
|---|---|---|---|
| `src/components/ui/useSubmitGuard.ts` | O59: ref 同期ロック + pending state。`run(fn)` で多重起動防止、完了まで await | — | ~40 |
| `src/components/ui/BlockingOverlay.tsx` | O59: pending 中に pointer 遮断 + `aria-busy` + 進捗（O45）。children 上にかぶせる | — | ~35 |
| `src/components/ui/SubmitButton.tsx` | O59: `Button loading` — useSubmitGuard 内蔵の送信ボタン（disabled + ローディング + overlay 連動） | useSubmitGuard, BlockingOverlay | ~45 |
| `src/features/time-entry/TimeSelect.tsx` | 時(0-23)+分(00/15/30/45) の 2 select で "HH:MM"\|"" を入出力。native time picker 置換 | — | ~50 |

> 配置: `_shared/ui` 相当を `src/components/ui/`（既存 `src/components/` に揃える）。concept §1.4 の横断 UI 配置に従う。

## 3. 削除ファイル一覧
なし（native input は EntryForm 内のインライン JSX 置換）。

## 4. マイグレーション要否
- DB スキーマ変更: ❌ / 既存データ変換: ❌ / 設定変更: ❌ / ストレージ: ❌ → **MIGRATION 不要**。

## 5. 実装 Phase 分割（/flow:tdd 連携）
### Phase 1: O59 primitive（_shared/ui）
- `useSubmitGuard` + `BlockingOverlay` + `SubmitButton` 実装 + 単体テスト（ref ロックで2連打が1回だけ実行、pending 遷移、完了で解除）。
### Phase 2: TimeSelect
- 時+分 select コンポーネント + テスト（"HH:MM" 入出力、空、15分粒度のみ、onChange）。
### Phase 3: EntryForm 統合
- native input → TimeSelect 置換、responsive レイアウト、記録するを SubmitButton 化。既存 EntryForm.test 調整。
### Phase 4: support / home 適用
- SupportButton / HomePage の mutation を SubmitButton/useSubmitGuard 経由に。

## 6. 依存関係順序
```mermaid
graph TD
  A[useSubmitGuard] --> B[BlockingOverlay]
  B --> C[SubmitButton]
  C --> E[EntryForm]
  D[TimeSelect] --> E
  C --> F[SupportButton]
  C --> G[HomePage]
```

## 7. ロールアウト計画
| ステップ | 内容 | 検証 |
|---|---|---|
| 1 | tdd 実装（Phase1-4） | 単体 green |
| 2 | /flow:design --review-only | 視覚レビュー（重なり/見切れ解消）+ 実機（O59 overlay 動作） |
| 3 | 再デプロイ（deploy-prod.sh） | post-deploy smoke |

## 8. リスク・注意点
- 既存 EntryForm.test.tsx が native time input 前提なら TimeSelect 用に修正。
- O59 の `onSubmit` を `void|Promise<void>` に広げ完了まで await（fire-and-forget をなくす）。
- BlockingOverlay は secure-context 非依存（純 DOM/CSS）。

## 9. 完了の定義（DoD）
- [ ] Phase1-4 完了、単体カバレッジ 80%/70%
- [ ] EntryForm 重なり/見切れ解消（responsive）
- [ ] native time picker 撤廃（「設定」ボタン/ラベル問題消滅）
- [ ] 全 mutation サイトが O59 ガード（2連打で1回のみ実行）
- [ ] /flow:design 視覚レビュー green + 実機確認
- [ ] 再デプロイ + smoke green

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成 | /flow:revise |
