# プロダクトドキュメントマップ (時間の家計簿)

**最終更新**: 2026-05-29 13:30
**最新コマンド**: /flow:concept (D20260529_001)
**統計**: 機能フォルダ 5 / 横断フォルダ 3 / 改修 0 / バグ修正 0 / クレーム 0 / Open 論点 1

> AI 用エントリポイント。目的別に「どこから読むか」を示す。

<!-- auto-generated-start -->

## 0. AI 用クイックアクセス(目的別)

| 目的 | 最初に Read | 次に Read |
|---|---|---|
| プロダクト全体を理解する | `./concept.md` (§1, §1.3, §4.2) | `./INDEX.md` |
| 次に何をすべきか判断する | `./SCENARIO.md` (§5) | `./AI_LOG/INDEX.md` |
| 特定機能を理解する | `./<feature>/README.md` | `./<feature>/INDEX.md` |
| 設計判断の経緯を辿る | `./AI_LOG/INDEX.md` | 該当セッションファイル |
| 未決論点を見る | `./concept.md §8` | `./AI_LOG/INDEX.md` Open 論点 |
| 実装前準備を確認する | `./PREREQUISITES.md` | — |

## 1. プロダクト全体
- 概念設計 (SoT): [./concept.md](./concept.md) — 一行: やったこと×ムードで時間を振り返る / 現フェーズ: MVP
- プロジェクト INDEX: [./INDEX.md](./INDEX.md)
- 見積もり: [./estimates/](./estimates/)

## 2. 機能フォルダ
| 優先度 | 基盤 | フォルダ | 状態 | INDEX |
|---|---|---|---|---|
| 2 | ❌ | legal | 未着手 | [INDEX](./legal/INDEX.md) |
| 3 | ❌ | activity | 未着手 | [INDEX](./activity/INDEX.md) |
| 4 | ❌ | time-entry | 未着手 | [INDEX](./time-entry/INDEX.md) |
| 4 | ❌ | support | 未着手 | [INDEX](./support/INDEX.md) |
| 5 | ❌ | review | 未着手 | [INDEX](./review/INDEX.md) |

## 3. 横断フォルダ
| 優先度 | フォルダ | 状態 | INDEX |
|---|---|---|---|
| 1 | _shared/db | 未着手 | [INDEX](./_shared/db/INDEX.md) |
| 1 | _shared/types | 未着手 | [INDEX](./_shared/types/INDEX.md) |
| 2 | _shared/auth | 未着手 | [INDEX](./_shared/auth/INDEX.md) |

## 4. 設計判断の経緯
- AI_LOG インデックス: [./AI_LOG/INDEX.md](./AI_LOG/INDEX.md)
- Open 論点: 1 件(ムード平均の数値マッピング)

## 5. 観点・選好データ
- 観点 SoT: `~/.claude/flow-data/perspectives.md`
- 開発者選好: `~/.claude/flow-data/preferences.md`(学習元 6 PJ)

## 7. 依存・優先度グラフ
```
_shared/db (P1, 基盤)
_shared/types (P1, 基盤)
_shared/auth (P2, 基盤) ← db
legal (P2)
activity (P3) ← db, auth, types
time-entry (P4) ← activity, db, auth, types
support (P4) ← auth
review (P5) ← time-entry, activity
```
循環依存: なし

## 8. コマンド使い分けガイド
| やりたいこと | コマンド |
|---|---|
| 新規機能を設計 | `/flow:feature <feature>` |
| 既存機能を改修 | `/flow:revise <feature>` |
| バグ修正 | `/flow:fix <feature>` |
| 工数見積もり | `/flow:estimate` |
| 次の一手 | `/flow:auto` |

<!-- auto-generated-end -->

<!-- user-edit-start -->
<!-- user-edit-end -->
