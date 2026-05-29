# _shared/auth 実装計画書

> **入力**: ./001__shared_auth_SPEC.md, ../../concept.md §1.4 / §4.3
> **最終更新**: 2026-05-29

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC |
|---|---|---|---|
| src/features/auth/ClerkProvider.tsx | Clerk ラッパ + 匿名ゲスト初期化 | @clerk/clerk-react | 50 |
| src/features/auth/useCurrentUser.ts | userId 取得フック | clerk | 30 |
| src/features/auth/linkGuest.ts | ゲスト→アカウント データ引き継ぎ | api client | 40 |
| api/_lib/auth.ts | requireUserId + withOwner ミドルウェア | @clerk/backend | 60 |
| api/auth/link.ts | ゲスト userId のデータ付け替え API(トランザクション) | db, auth | 50 |

## 2. 実装 Phase 分割(injectable, O35)
### Phase 1 (RED→GREEN→IMPROVE): auth interface + mock
- `AuthProvider` interface(`getUserId`)定義 + mock 実装。withOwner ミドルウェアを mock auth で単体テスト。
### Phase 2: requireUserId / withOwner 実装(mock 注入でテスト)
- 他人データアクセスで 404 を返すことをテスト(SEC-001)。
### Phase 3: ゲスト連携 link API(トランザクション)
- ゲスト userId → 新 userId 付け替え、ロールバックテスト。
### Phase 3.5: Clerk 実 SDK 統合(bootstrap, 最終)
- `npm install @clerk/clerk-react @clerk/backend`、ClerkProvider 実配線、匿名ゲスト有効化。`.env.example` に CLERK キー(Publishable は VITE_、Secret はサーバーのみ、SEC-004)。

## 3. 依存関係順序
```
auth interface(mock) → withOwner → requireUserId 実装 → link API → Clerk 実統合
```

## 4. 既存ファイルへの影響
- 全データ API に withOwner を適用(activity/time-entry/review/support 設計時に組み込み)。

## 5. 横断フォルダへの追加・変更
- _shared/db: link API が user_id を UPDATE。

## 6. リスク・注意点
- Clerk Anonymous の挙動(デバイス跨ぎ)を確認。匿名→サインインで userId が変わるため必ず link でデータ移行。
- VITE_ プレフィックスに Secret Key を置かない(SEC-004)。

## 7. 完了の定義(DoD)
- [ ] withOwner で他人データ 404(SEC-001 テスト green)
- [ ] ゲスト連携データ引き継ぎ green(トランザクション)
- [ ] Clerk 実統合 + 匿名ゲスト起動

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
