# _shared/auth E2E テスト計画 (サインイン/アップグレード UI)

> **入力**: 001_REVISE_SPEC.md, concept §1.1
> **最終更新**: 2026-06-17

## 1. 変更 UC シナリオ
| シナリオ ID | 前提 | 操作ステップ | 期待結果 |
|---|---|---|---|
| E1 | ゲストで記録あり | TopNav「サインイン」→ Clerk modal → Google でサインイン | サインイン完了、TopNav が UserButton に切替、記録が引き継がれて表示 (linkGuest) |
| E2 | サインイン済 | UserButton → サインアウト | ゲスト状態に戻る (afterSignOutUrl=/) |
| E3 | aged guest session (CF-20260614-001) | しばらく放置したゲストで Google 連携 | 403 reverification で無反応にならない (連携が通る or 適切に再認証) |

> ⚠️ E1/E3 は **本番 (Clerk production + Google custom OAuth 設定済)** でのみ実走可能。ローカル/preview は dev instance (Clerk 共有 OAuth)。実 social sign-in は release §3.4 #4 + #4.5 の実機スモークで担保 (guest token スモークは Clerk 非経由で見逃す)。

## 2. リグレッションシナリオ
| UC | シナリオ ID | 確認観点 |
|---|---|---|
| ゲスト記録 | R1 | サインインしなくても従来通り記録/閲覧できる (progressive、強制サインインなし) |
| 全データ削除 | R2 | AccountPage の削除フローがアカウント節追加後も動作 |

## 3. 移行検証シナリオ
| シナリオ ID | 移行前 | 移行後 |
|---|---|---|
| M1 | ゲストで activities/entries あり | サインイン後、同データが Clerk sub owner に付け替わり表示される (linkGuest) |

## 4. 環境要件差分
| 項目 | 前回 | 今回 | 理由 |
|---|---|---|---|
| Clerk provider | 未設定 | Google 有効化 (本番 custom OAuth) | social sign-in |

## 5. 期待 KPI
| 指標 | 目標 |
|---|---|
| Google サインイン → データ引き継ぎ成功 | 100% (本番実機) |

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 | /flow:revise |
