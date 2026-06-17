# 根本原因分析: 本番で全データ削除が失敗 (neon-http transaction 非対応)

> **fix id**: C20260617-001 / **報告**: seiji (本番 https://time-budget.givers.work で `/settings` の全データ削除が失敗)
> **報告者の仮説**: 「1週間以上ぶりなのでゲストトークン失効」→ **誤り (red herring)**。実際はドライバ互換バグ。

## 1. 症状
- 本番で `/settings` →「全データを削除」が失敗 (AccountPage が `role="alert"`「削除できませんでした」)。
- ユニットテストは全 green、ローカルも通る。本番だけ失敗。

## 2. 根本原因
- `src/features/account/accountService.ts` の `purgeOwnerData` が **`db.transaction(...)`** を使用。
- 本番 DB クライアント (`db/client.ts`) は **`drizzle-orm/neon-http`** ドライバ。
- neon-http は interactive transaction 非対応: `node_modules/drizzle-orm/neon-http/session.js:152` が
  **`throw new Error("No transactions support in neon-http driver")`**。
- → `DELETE /api/account` が 500 → フロントで「削除失敗」。
- **テストが見逃した理由**: ユニットテストは `drizzle-orm/pglite` を使い、pglite は transaction を**サポートする**ため通ってしまった (test-green-but-prod-broken、O51 系の test/prod 乖離)。

## 3. 同根の latent バグ
- `db/queries/linkGuest.ts` (サインイン時のゲスト→アカウントのデータ移行) **も `db.transaction` を使用** → 本番で同様に throw。
- `AuthBridge.tsx` が `fetch('/api/auth/link').catch(() => {})` で握り潰すため**サイレント失敗**していた = サインインしてもゲストデータが移行されない本番バグ。

## 4. 影響
- セルフサービス削除 (O12×O22 法務要件) が本番で履行不能 = Critical 相当 (個情法/GDPR の削除手段が機能しない)。
- サインイン時のデータ移行も本番で機能せず (latent)。

## 5. 修正方針
- 両関数とも `db.transaction` を撤廃し **owner-scoped の逐次クエリ**に。
- 原子性は (a) FK `ON DELETE CASCADE` (activities 削除→entries 巻き取り) + (b) 全クエリ owner-scoped で再実行べき等、により実質担保。
- **回帰防止**: テストの `beforeEach` で `db.transaction` を throw させ neon-http パリティにする (transaction 依存を構造的に禁止)。
