# クレーム調査レポート

**claim id**: C20260617-002
**実施日**: 2026-06-17
**対象機能**: _shared/auth
**緊急度推定**: medium (中核機能だが、ゲスト利用は機能しているため即時停止ではない)

## 1. クレーム原文
```
Googleアカウント連携がない
```
(本番 https://time-budget.givers.work を利用中の seiji 報告)

## 2. 分解結果

### 2.1 期待挙動 (Expected)
Google アカウントでサインイン / アカウント連携ができる（progressive auth でゲスト→アカウントに昇格できる）。

### 2.2 現実挙動 (Actual)
- **サインイン UI が存在しない**。`SignIn`/`SignInButton`/`UserButton`/`SignUp`/`authenticateWithRedirect`/`oauth_google`/`<SignedIn>`/`<SignedOut>` が src/ に **0 件** (grep 確認)。
- `AuthBridge.tsx` は `<ClerkProvider>` のマウント + `useAuth().isSignedIn` 監視 + サインイン時 `linkGuest` 発火**だけ**。**サインインを発火させる導線 (ボタン/画面/OAuth トリガ) が無い** → `isSignedIn` は永遠に false。
- 結果: アプリは事実上ゲスト専用で、Google 連携どころかサインイン手段自体が無い。

### 2.3 発生条件
- 本番 https://time-budget.givers.work（全ユーザー、全画面）。サインイン導線を探しても見つからない。

### 2.4 影響範囲
- 該当: 全ユーザー。クラウド同期・複数端末・データ永続化（端末を超えた保全）が不可。
- データ影響: ゲスト localStorage device-id のみで運用 = 端末紛失/ストレージ消去でデータ消失リスク（サインインによる救済手段が無い）。

### 2.5 報告経路
- 本人 (seiji) が本番動作確認中に発見、直接報告。温度感: 冷静（機能要望）。

### 2.6 報告者文脈
端末を超えてデータを保全/同期したい（progressive auth の本来の目的）。Google でワンタップ連携したい。

## 3. 過去類似クレーム
- 該当なし（auth の claim は本 PJ 初）。関連: 本セッションの fix C20260617-001 (linkGuest の neon-http transaction バグ) — サインイン経路の DB 移行が壊れていた件と同じ auth 領域。
