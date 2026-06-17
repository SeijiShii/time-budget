# _shared/auth 変更計画書 (サインイン/アップグレード UI、Google 連携)

> **入力**: 001_REVISE_SPEC.md, AuthBridge.tsx / App.tsx / AccountPage.tsx / main.tsx, claim TRIAGE
> **最終更新**: 2026-06-17

## 1. 既存ファイル変更一覧
| ファイル | 変更内容 | リスク | 関連 SPEC § |
|---|---|---|---|
| `src/App.tsx` | TopNav に `<SignedOut><SignInButton mode="modal">` + `<SignedIn><UserButton>` を追加 | 低 | §7.2 |
| `src/features/account/AccountPage.tsx` | 冒頭に「アカウント」節 (signed-out=サインイン導線+同期説明 / signed-in=UserButton + email) | 低 | §7.2 |
| `src/features/auth/AuthBridge.tsx` | 変更なし (既存 linkGuest フックを維持)。※必要なら UserButton の afterSignOut で guest reset 検討 | 低 | §7.3 |

## 2. 新規ファイル一覧
| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| `src/features/auth/AuthControls.tsx` (任意) | サインイン/UserButton + 同期説明をまとめた再利用コンポーネント (TopNav と AccountPage で共用) | @clerk/clerk-react | ~40 |

## 3. 削除ファイル一覧
| (なし) | | |

## 4. マイグレーション要否
- DB: ❌ / データ変換: ❌ / 設定: ✅ **Clerk dashboard で Google social connection 有効化** (コード外、release §3.1)

## 5. 実装 Phase 分割
### Phase 1: AuthControls コンポーネント
- `<SignedOut>` + `<SignInButton mode="modal">` + 同期説明 / `<SignedIn>` + `<UserButton>`。clerkKey 無しでも安全 (Clerk コンポーネントは Provider 配下で null)。
- テスト: ClerkProvider をモックして signed-out/signed-in の描画分岐を検証 (or Clerk の `__unstable` testing、最小は描画スモーク)。

### Phase 2: TopNav + AccountPage 配線
- App.tsx TopNav 右端に AuthControls (compact)。AccountPage にアカウント節 (full)。
- テスト: App ルーティングのスモーク (既存維持) + AccountPage にアカウント節が出る。

## 6. 依存関係順序
```
AuthControls (Phase1) → TopNav/AccountPage 配線 (Phase2)
Clerk dashboard Google 有効化 (release、コード非依存・並行)
```

## 7. ロールアウト計画
| ステップ | 内容 | 期日 | 検証 |
|---|---|---|---|
| 1 | UI 実装 (tdd green) | - | unit |
| 2 | Clerk dashboard で Google 有効化 (dev=共有OAuth即時 / 本番=custom OAuth) | release | release §3.1 |
| 3 | デプロイ → 実機で Google サインイン 1 周 (aged guest でも、CF-20260614-001) | release | post-deploy smoke |

## 8. リスク・注意点
- **本番 Google は custom OAuth 設定完了まで動かない** (client_id 空エラー)。UI だけ先に出るので「ボタンはあるが押すと失敗」を避けるため、Clerk dashboard 設定とデプロイをセットで (release §3.1)。
- Clerk テストはコンポーネントモックが要る (ClerkProvider 依存)。最小スモークに留め、実動作は release の実機確認で担保。

## 9. 完了の定義 (DoD)
- [ ] AuthControls が signed-out=サインインボタン / signed-in=UserButton を描画
- [ ] TopNav + AccountPage に配線
- [ ] 既存テスト維持 (AccountPage 削除フロー等)
- [ ] Clerk dashboard で Google 有効化 (release)
- [ ] 本番実機で Google サインイン → linkGuest 引き継ぎ 1 周 (release)

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 | /flow:revise |
