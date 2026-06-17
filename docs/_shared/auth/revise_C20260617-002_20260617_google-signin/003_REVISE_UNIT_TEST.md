# _shared/auth 単体テスト計画 (サインイン/アップグレード UI)

> **入力**: 001_REVISE_SPEC.md, 002_REVISE_PLAN.md, 既存 AccountPage.test.tsx
> **最終更新**: 2026-06-17

## 1. 追加テストケース
### 1.1 正常系
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| U1 | AuthControls | Clerk signed-out モック | 「サインイン」ボタン + 同期説明文が描画される |
| U2 | AuthControls | Clerk signed-in モック | UserButton (アバター) が描画され、サインインボタンは出ない |
| U3 | AuthControls | clerkKey 無し (ClerkProvider 不在) | 何も描画しない or 安全に degrade (例外を投げない) |

> 実装メモ: `@clerk/clerk-react` の `SignedIn`/`SignedOut`/`SignInButton`/`UserButton` を `vi.mock` し、signed 状態に応じて children/null を返すスタブで描画分岐を検証 (Clerk 実 SDK の挙動はモック)。

## 2. 修正テストケース
| ID | 対象 | 修正前 | 修正後 | 理由 |
|---|---|---|---|---|
| (なし) | AccountPage 既存テストは維持 | - | - | アカウント節は追加のみ、削除フローのテストに非干渉 |

## 3. 削除テストケース
| (なし) | | |

## 4. リグレッション強化
- AccountPage の削除フロー (U1-U4) が維持されること (アカウント節追加で壊れない)。
- App ルーティングのスモーク (既存) が維持されること。

## 5. Mock 方針差分
| 対象 | 前回 | 今回 | 理由 |
|---|---|---|---|
| Clerk SDK | 未使用 (testing-library) | `vi.mock('@clerk/clerk-react')` で signed 状態スタブ | ClerkProvider 依存を切り離して描画分岐を検証 |

## 6. カバレッジ目標
| 種別 | 目標 | 根拠 |
|---|---|---|
| 行 | 80% | 既存継承 (UI 分岐中心、実 OAuth は release 実機担保) |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 | /flow:revise |
