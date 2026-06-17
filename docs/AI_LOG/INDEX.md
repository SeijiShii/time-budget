# AI_LOG インデックス — 時間の家計簿

**最終更新**: 2026-05-29 18:45
**総セッション数**: 18
**総 decision 数**: 54

> このフォルダは AI 主導の自走 / 後追いトレースを目的とする詳細ログ。
> セッションごとに 1 ファイル、append-only、過去ファイルは削除・編集禁止。
> 人間向けサマリは `../concept.md` §7 決定事項ログ を参照。

<!-- auto-generated-start -->

## セッション一覧(新しい順)

| ファイル | 実行日 | コマンド | 対象 | decision 範囲 | 状態 |
|---|---|---|---|---|---|
| [D20260617_001_audit_full.md](./D20260617_001_audit_full.md) | 2026-06-17 | /flow:audit --scope=full | 監査 (C1/H2/M2) | D20260617-001 | 完了 |
| [D20260529_018_wording.md](./D20260529_018_wording.md) | 2026-05-29 | /flow:wording | UI copy | D20260529-053〜054 | 完了 |
| [D20260529_017_claim_live-feedback.md](./D20260529_017_claim_live-feedback.md) | 2026-05-29 | /flow:claim | C20260529-001 | D20260529-049〜052 | 完了 |
| [D20260529_016_release.md](./D20260529_016_release.md) | 2026-05-29 | /flow:release | deploy(test) | D20260529-045〜048 | 完了 |
| [D20260529_015_tdd_impl_e2e.md](./D20260529_015_tdd_impl_e2e.md) | 2026-05-29 | /flow:tdd+e2e+design+secure | impl | D20260529-040〜044 | 完了 |
| [D20260529_014_tdd_foundations.md](./D20260529_014_tdd_foundations.md) | 2026-05-29 | /flow:tdd | foundations | D20260529-036〜039 | 進行中 |
| [D20260529_013_spec-review_product.md](./D20260529_013_spec-review_product.md) | 2026-05-29 | /flow:spec-review | product | D20260529-031〜035 | 完了 |
| [D20260529_012_feature_review.md](./D20260529_012_feature_review.md) | 2026-05-29 | /flow:feature | review | D20260529-029〜030 | 完了 |
| [D20260529_011_feature_support.md](./D20260529_011_feature_support.md) | 2026-05-29 | /flow:feature | support | D20260529-028 | 完了 |
| [D20260529_010_feature_time-entry.md](./D20260529_010_feature_time-entry.md) | 2026-05-29 | /flow:feature | time-entry | D20260529-027 | 完了 |
| [D20260529_009_feature_activity.md](./D20260529_009_feature_activity.md) | 2026-05-29 | /flow:feature | activity | D20260529-026 | 完了 |
| [D20260529_008_feature_legal.md](./D20260529_008_feature_legal.md) | 2026-05-29 | /flow:feature | legal | D20260529-024〜025 | 完了 |
| [D20260529_007_feature__shared_auth.md](./D20260529_007_feature__shared_auth.md) | 2026-05-29 | /flow:feature | _shared/auth | D20260529-023 | 完了 |
| [D20260529_006_feature__shared_types.md](./D20260529_006_feature__shared_types.md) | 2026-05-29 | /flow:feature | _shared/types | D20260529-022 | 完了 |
| [D20260529_005_feature__shared_db.md](./D20260529_005_feature__shared_db.md) | 2026-05-29 | /flow:feature | _shared/db | D20260529-020〜021 | 完了 |
| [D20260529_004_design_system.md](./D20260529_004_design_system.md) | 2026-05-29 | /flow:design | system | D20260529-018〜019 | 完了 |
| [D20260529_003_estimate_whole.md](./D20260529_003_estimate_whole.md) | 2026-05-29 | /flow:estimate | whole | D20260529-017 | 完了 |
| [D20260529_002_secure_concept.md](./D20260529_002_secure_concept.md) | 2026-05-29 | /flow:secure | concept | D20260529-010〜016 | 完了 |
| [D20260529_001_concept_initial.md](./D20260529_001_concept_initial.md) | 2026-05-29 | /flow:concept | initial | D20260529-001〜009 | 完了 |

## decision_id 索引(grep 用、新しい順)

| ID | command | phase | chosen (短縮) | type | ファイル |
|---|---|---|---|---|---|
| D20260529-009 | /flow:concept | Git | time-badget repo | explicit-choice | D20260529_001_concept_initial.md |
| D20260529-008 | /flow:concept | 論点抽出 | (open) ムード平均 | open | D20260529_001_concept_initial.md |
| D20260529-007 | /flow:concept | Q12.12 | 遊び心・元気・カラフル | explicit-choice | D20260529_001_concept_initial.md |
| D20260529-006 | /flow:concept | Q12.6 | Vercel Web Analytics | auto-recommended | D20260529_001_concept_initial.md |
| D20260529-005 | /flow:concept | Q12.5 | AI 使わない | auto-recommended | D20260529_001_concept_initial.md |
| D20260529-004 | /flow:concept | 収益 | tip-jar | auto-recommended | D20260529_001_concept_initial.md |
| D20260529-003 | /flow:concept | Q12.7 | Clerk 段階認証 | auto-recommended | D20260529_001_concept_initial.md |
| D20260529-002 | /flow:concept | Q10-11 | Vite+React スタック | auto-recommended | D20260529_001_concept_initial.md |
| D20260529-001 | /flow:concept | Q1 | 時間の家計簿 | auto-recommended | D20260529_001_concept_initial.md |

## Open 論点(chosen_type=open、全期間横断)

| ID | 論点タイトル | 採番セッション | 関連 decision |
|---|---|---|---|
| [論点-006] | SEC-004 秘密情報(VITE_)Medium | D20260529_002 | D20260529-014 |
| [論点-007] | SEC-005 レート制限/webhook Medium | D20260529_002 | D20260529-015 |

| [論点-008] | 特商法 事業者情報の確定(legal) | D20260529_008 | D20260529-025 |

## Superseded chain(旧 Open → 新解決)

| 旧 ID | 新 ID | 解決日 | 解決セッション |
|---|---|---|---|
| D20260529-008 ([論点-001]) | D20260529-021 | 2026-05-29 | D20260529_005 |

<!-- auto-generated-end -->

<!-- user-edit-start -->
<!-- user-edit-end -->
