# _shared/auth 変更仕様書 (サインイン/アップグレード UI 実装、Google 連携)

> **改修種別**: 機能拡張 (未実装だった progressive auth UI の実装)
> **issue / slug**: C20260617-002 / google-signin
> **基準 SPEC**: `../001__shared_auth_SPEC.md`
> **起点クレーム**: `../claim_C20260617-002_20260617_google-signin/001_TRIAGE.md`
> **最終更新**: 2026-06-17
> **タグ**: cross-cutting, auth-required, i18n (JA ハードコード)

## 1. 変更概要

concept §1.1 / auth SPEC §12 が約束する「クラウド同期・複数端末・支援時のサインイン誘導 + ゲスト→アカウント連携」の**サインイン/アップグレード UI が一切実装されていなかった** (SignIn 系 0 件、`isSignedIn` が永遠に false)。本改修で Clerk の UI コンポーネント (`<SignedIn>`/`<SignedOut>`/`<SignInButton>`/`<UserButton>`) を使い、サインイン導線 + サインイン後のアカウント表示 + 既存 `linkGuest` 連携への接続を実装する。social provider は **Google** (Clerk dashboard で有効化、本番は custom OAuth = release 依存)。

## 2. 変更前 vs 変更後

### 2.1 UC 変更
| UC ID | 変更前 | 変更後 | 理由 |
|---|---|---|---|
| UC-A (新規) | サインイン手段なし | ゲストが TopNav「サインイン」→ Clerk modal → Google でサインイン → `linkGuest` でゲストデータ引き継ぎ | progressive auth の実装 (SPEC §12) |
| UC-B (新規) | アカウント状態の表示なし | サインイン済は TopNav に `<UserButton>` (アバター/サインアウト)、設定にアカウント節 | 認証状態の可視化 |
| UC-C (誘導) | なし | サインイン導線近くに「サインインすると複数の端末で同期できます」(O38 一般向け) | クラウド同期価値の訴求 (SPEC §12) |

### 2.2 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| TopNav (App.tsx) | 記録/ふりかえり のみ | `<SignedOut>`→サインインボタン / `<SignedIn>`→`<UserButton>` を追加 | 互換 (追加) |
| AccountPage (/settings) | 全データ削除のみ | 冒頭に「アカウント」節 (サインイン状態 + サインイン/UserButton) | 互換 (追加) |
| Clerk dashboard | provider 未設定 | Google social connection 有効化 (dev は共有 OAuth、本番は custom OAuth) | 設定変更 (コード非依存) |

### 2.3 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| (なし) | サインイン時の owner 付け替えは既存 `linkGuest` (fix C20260617-001 で逐次クエリ化済) を再利用 | 不要 |

### 2.4 バリデーション・エラー変更
| 対象 | 変更前 | 変更後 |
|---|---|---|
| linkGuest 連携 | AuthBridge が `.catch(()=>{})` でサイレント握り潰し | 同左 (移行失敗は致命でない=次回サインインで再試行)。fix C20260617-001 で本番動作するよう修正済 |

## 3. 影響範囲
| 対象 | 影響度 | 説明 |
|---|---|---|
| _shared/auth (AuthBridge) | 中 | 既存の linkGuest フックは維持、UI コンポーネントを追加配線 |
| App.tsx (TopNav) | 高 | サインイン/UserButton 導線を追加 |
| account (AccountPage) | 中 | アカウント節を追加 |
| Clerk 設定 (本番) | 高 | Google custom OAuth (GCP + Clerk dashboard) = release Class C/B |

## 4. 後方互換性
- **互換維持**: ✅ (ゲスト利用は不変。サインインは追加機能)。
- 既存ゲストのデータはサインイン時 `linkGuest` でアカウントへ移行 (取りこぼしテスト済)。
- clerkKey 未設定環境 (AuthBridge が children をそのまま返す) では UI も出ない (Clerk コンポーネントは ClerkProvider 配下のみ) → degrade 安全。

## 5. ロールバック方針
- **コード revert で戻せる**: ✅ (UI 追加のみ、DDL なし)。
- Clerk dashboard の Google 有効化は dashboard 操作で戻せる。

## 6. リリース戦略
- **方式**: 一括 (UI コードは通常デプロイ)。
- **本番 Google OAuth は別途人手設定** (release §3.1): dev instance は Clerk 共有 OAuth で即動作、production instance は GCP Console で OAuth client 作成 + Clerk dashboard 登録 (CF-20260531-002)。**この設定完了まで本番 Google サインインは動かない** (UI は出るが押すと client_id 空エラー)。

## 7. 詳細仕様 (新仕様)

### 7.1 詳細 UC
- **UC-A サインイン**: `<SignedOut>` 内に `<SignInButton mode="modal">` (modal = ルート遷移なし、モバイル向き)。押下で Clerk modal、Google ボタンを含む。完了で `isSignedIn=true` → 既存 AuthBridge useEffect が `linkGuest` 発火 → `clearGuestId`。
- **UC-B アカウント表示**: `<SignedIn>` 内に `<UserButton afterSignOutUrl="/">` (アバター → サインアウト等)。
- **UC-C 誘導**: サインインボタン近傍に小さな説明文。

### 7.2 コンポーネント
- `App.tsx` TopNav 右端: `<SignedOut><SignInButton mode="modal"> 「サインイン」 </SignInButton></SignedOut>` + `<SignedIn><UserButton/></SignedIn>`。
- `AccountPage`: 「アカウント」節に同等 (signed-out=サインイン導線+同期説明 / signed-in=UserButton + メール表示)。
- いずれも `@clerk/clerk-react` v5 のコンポーネント。clerkKey 無し時は何も描画しない (degrade)。

### 7.3 NFR + 連携
- 既存 `requireUserId` (Clerk token or guest device-id) は不変。サインイン後は Clerk sub が owner。
- `linkGuest` 連携は AuthBridge 既存フローを維持 (fix C20260617-001 適用済)。
- i18n: 文言は JA ハードコード (既存方針)。

## 8. タグ別追加項目
- **auth-required**: サインイン状態で owner が guest device-id → Clerk sub に切替。既存 owner-check は不変。

## 9. 未決事項
### [論点-001] social provider の範囲
- **影響範囲**: Clerk dashboard 設定、サインイン modal
- **問い**: Google のみか、メール (OTP/password) も併用か。
- **推奨**: **Google を主、メール (Clerk default の email code) も併用**。理由: Google を持たないユーザーの fallback。コードは provider 非依存 (Clerk が有効 provider を modal に表示) なので、dashboard 設定だけで決まる。実装時は Google を必須有効化、メールは任意。
- **判断期限**: 実装 (tdd) 前 or Clerk dashboard 設定時。
- **担当**: 本人 (auto-pick: Google + email、Drift あれば dashboard で調整)。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 (claim C20260617-002 from-claim) | /flow:revise |
