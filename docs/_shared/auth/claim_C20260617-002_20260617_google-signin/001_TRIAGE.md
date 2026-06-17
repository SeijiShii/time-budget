# クレーム判定レポート

**claim id**: C20260617-002
**判定日**: 2026-06-17
**判定者**: Claude (opus-4-8) + seiji
**判定**: **仕様検討漏れ (revise)** → `/flow:revise _shared/auth`

## 1. 三項照合

### 1.1 期待 (Expected)
Google アカウントでサインイン/連携できる（progressive auth でゲスト→アカウント昇格）。

### 1.2 既存仕様 (Spec)
- **concept §1.1 (line 30)**: 「認証摩擦設計 (O22): 初回起動は匿名ゲスト。クラウド同期・複数端末・作者支援(課金)のタイミングでのみ段階的に認証(Clerk)を要求する。ゲスト→アカウント連携時はローカルデータを引き継ぐ」。
- **auth SPEC §12**: 「段階的認証: 初回起動は匿名ゲスト。クラウド同期・複数端末・支援(課金)時にサインイン誘導」「データ引き継ぎ: ゲスト→サインイン連携時に付け替え」。
- ⚠️ **「Google」は名指しされていない** (Clerk 認証一般)。サインイン誘導の**具体的 UI（どの画面・どのコンポーネント・どの provider）は SPEC に詳細化されていない**。

### 1.3 現実 (Actual)
- サインイン UI が**完全に不在**: `SignIn`/`SignInButton`/`UserButton`/`SignUp`/`authenticateWithRedirect`/`oauth_*` が src/ に 0 件 (grep)。
- `src/features/auth/AuthBridge.tsx`: `<ClerkProvider>` + `useAuth().isSignedIn` 監視 + `linkGuest` 発火のみ。**サインインを起こす導線が無い** → `isSignedIn` は常に false。
- `src/features/support/SupportButton.tsx`: 「ゲストでも支援可(サインイン不要)」= 支援も sign-in 不要に変更されており、結果アプリ全体でサインインが一度も要求されない。

### 1.4 照合結果
- 期待 (サインイン/Google 連携) は **concept/SPEC が記述する progressive auth と整合**するが、**具体的 UI が未実装** + **provider (Google) は SPEC 未詳細化**。
- 「実装が SPEC 通りだが SPEC が曖昧/未詳細で顧客期待と乖離」= **仕様明確化案件 = revise 寄り**（判定の難所ガイド「SPEC は記載あるが意図と乖離 → revise」）。
- 単純なローカルコードバグ (fix) ではない（実装すべき UI 一式 + provider 設定 + 設計判断を要する）。auth フォルダは存在するので新機能 (feature) でもない。→ **revise**。

## 2. 判定根拠
1. concept §1.1 / auth SPEC §12 は「サインイン誘導 + ゲスト→アカウント連携」を**約束しているのに、サインイン UI が一切実装されていない** = 仕様と実装の乖離。
2. ただし bug (局所的な実装誤り) ではなく、**サインイン/アップグレード動線一式の設計＋実装が必要**で、かつ provider (Google) の選定・本番 OAuth 設定という**設計判断**を伴う → revise が適切。
3. auth SPEC を「Google を含む social sign-in + サインイン UI 配置 + アップグレード誘導点」へ詳細化する必要がある（仕様明確化）。

## 3. 推奨分岐先
- **コマンド**: `/flow:revise _shared/auth`
- **引数**: `_shared/auth C20260617-002 --from-claim=C20260617-002`
- **scope**: サインイン/アップグレード UI (Clerk `<SignIn>` or SignInButton + UserButton) の設計・実装 + Google を social provider に + アップグレード誘導点 (クラウド同期/複数端末/支援) の配線。
- **⚠️ 本番 Google OAuth は release 工程の Class C/B 依存 (CF-20260531-002)**: Clerk **production instance** で Google を使うには GCP Console で custom OAuth client を自前作成し Clerk dashboard に登録する必要がある（共有 OAuth は dev instance のみ）。revise はコード/設計を担い、本番 provider 有効化は `/flow:release` §3.1 social OAuth で人手設定。

## 4. 関連 / 監査ミスの指摘
- ⚠️ **AUDIT_20260617_1634 / _1545 が O22 (B) login/upgrade 動線を PASS と誤判定**していた（「AuthBridge ClerkProvider + linkGuest = Clerk UI 動線あり」）。実際は SignIn UI が 0 件 = **broad-match mask (CF-20260609-009)**。`required_signals` (SignIn/SignInButton/authenticateWithRedirect 等) の独立 AND 検証が機能していれば FAIL→High で検出できたはず。これにより未実装が本番まで滑り込んだ。audit 精度の改善候補 (flow)。

## 5. 関連
- クレーム原文: `./000_CLAIM_REPORT.md`
- 分岐先: `../revise_C20260617-002_20260617_*/` (Step 6 で生成)
- 同領域: 本セッション fix `../fix_C20260617-001_20260617_neon-http-transaction/` (linkGuest)
