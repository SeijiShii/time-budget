# 実装レポート: _shared/auth サインイン/アップグレード UI (C20260617-002)

## 実装日時
2026-06-17 17:30 (JST)

## モード
revise (from-claim C20260617-002)

## 関連
- 001_REVISE_SPEC.md / 002_REVISE_PLAN.md / 003_REVISE_UNIT_TEST.md
- 起点クレーム: ../claim_C20260617-002_20260617_google-signin/001_TRIAGE.md
- AI_LOG: ../../AI_LOG/D20260617_013_tdd__shared_auth_C20260617-002.md

## 変更一覧

### Phase 1: AuthControls + Clerk-enabled context
- 新規 `src/features/auth/AuthControls.tsx`: `<SignedOut>`→「サインイン」(`<SignInButton mode="modal">`) + 同期説明(full) / `<SignedIn>`→`<UserButton afterSignOutUrl="/">`。`useClerkEnabled()` false で null (degrade)。
- `src/features/auth/AuthBridge.tsx`: `ClerkEnabledContext` + `useClerkEnabled` を追加。clerkKey 有無を context で公開。
- 新規 `src/features/auth/AuthControls.test.tsx` (4 ケース、Clerk SDK + useClerkEnabled をモック)。

### Phase 2: 配線
- `src/App.tsx`: TopNav 右端に `<AuthControls />` (compact)。
- `src/features/account/AccountPage.tsx`: 冒頭に「アカウント」節 + `<AuthControls variant="full" />`。

## 実装計画からの差分
| 項目 | 内容 |
|------|------|
| 追加変更 | AuthBridge に ClerkEnabledContext を追加 (clerkKey 無し時の安全 degrade のため。PLAN では「必要なら」だったが実装で必須化) |
| 省略 | E2E (実 Google sign-in) は本番 OAuth 設定後の release 実機担保 (004 計画どおり) |
| 想定外 | なし (128 green、tsc 0) |

## ⚠️ 本番で動かすための残作業 (Class C/B、ユーザー手番)
UI は実装済だが、**本番 Google サインインは Clerk production instance に Google OAuth を設定するまで動かない** (CF-20260531-002):
1. **GCP Console**: OAuth consent screen を External + 本番公開 → OAuth client (Web) 作成、redirect URI = `https://clerk.time-budget.givers.work/v1/oauth_callback`、Client ID/Secret 取得。
2. **Clerk Dashboard** (本番 instance): User & Authentication → SSO → Google → Use custom credentials ON → Client ID/Secret 貼付。(email も併用するなら有効化、論点-001)
3. デプロイ → 本番実機で Google サインイン 1 周 (aged guest でも、CF-20260614-001)。
→ 詳細は `/flow:release` §3.1 social OAuth。

## PR Description
### タイトル
_shared/auth: サインイン/アップグレード UI 実装 (Clerk + Google, C20260617-002)

### 概要
未実装だった progressive auth のサインイン導線を Clerk UI で実装。ゲスト→サインインで linkGuest 引き継ぎ。本番 Google は OAuth 設定後に有効。

### テスト
- AuthControls 4 + 全 128 green、tsc 0。実 social sign-in は release 実機で担保。
