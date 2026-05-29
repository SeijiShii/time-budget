# _shared/auth 認証・認可基盤仕様書

> **役割**: Clerk 認証 + 匿名ゲスト + 段階的認証 + ゲスト→アカウント連携データ引き継ぎ + API owner-check ミドルウェア。
> **タグ**: cross-cutting, auth-required
> **最終更新**: 2026-05-29
> **入力**: ../../concept.md §1.1(認証摩擦設計 O22)/ §3.X NFR(SEC-001)/ §4.3、_shared/db SPEC

## 1. 提供インターフェース

- **クライアント**: ClerkProvider ラッパ + `useCurrentUser()`(匿名ゲスト or サインイン済の userId を返す)。
- **サーバー(Vercel Functions)**: `requireUserId(req): string`(Clerk セッションから userId 抽出、未認証は匿名ゲスト userId を発行/取得)。`withOwner(handler)` ミドルウェア(全データ API に適用、SEC-001)。
- **段階的認証**: 初回起動は匿名ゲスト(Clerk Anonymous / device-scoped)。クラウド同期・複数端末・支援(課金)時にサインイン誘導。
- **データ引き継ぎ**: ゲスト → サインイン連携時、ゲスト userId の activities/time_entries を新 userId に付け替え(`UPDATE ... SET user_id = :newId WHERE user_id = :guestId`)。<!-- spec-review R4: linkGuest は support 固有でなく、全サインイン完了フックで常時実行(支援経由サインインでも記録を確実に引き継ぐ) -->

## 2. 副作用
- Clerk セッション操作。DB の user_id 付け替え(連携時)。

## 3. データモデル(認可)
- 認可は行レベル: 全クエリ `WHERE user_id = requireUserId(req)`。Neon に RLS は使わずアプリ層で強制(SEC-001)。
- 匿名ゲスト userId も通常の Clerk userId として activities/time_entries.user_id に入る。

## 4. バリデーション + エラーケース
| ID | 条件 | 応答 |
|---|---|---|
| E1 | セッション無効 | 匿名ゲスト userId を発行(初回)or 401(保護操作) |
| E2 | 他人の user_id データへアクセス | 404(存在を漏らさない、SEC-001) |
| E3 | 連携時のデータ移行失敗 | トランザクションでロールバック、再試行案内 |

## 5. NFR + 連携
- owner-check は全データ API の前段で必須(SEC-001)。
- 被依存: activity / time-entry / review / support。依存: _shared/db。
- 支援(課金)は要サインイン(匿名のままでは tip 不可、本人特定が必要)。

## 6.1 認可(auth-required)
- ロール: 一般ユーザーのみ(admin なし、個人ツール)。
- 所有者チェック: 全 API で `user_id = currentUserId`。
- RLS: 使わない(アプリ層認可)。

## 7. スコープ外
- SSO / SAML / MFA(個人ツール、不要)。
- 複数ロール / 権限管理。

## 8. 未決事項
- 現時点で論点なし(2026-05-29)。匿名ゲストの実現方式(Clerk Anonymous vs device-id 自前)は PLAN Phase で Clerk 機能に合わせ確定。

## 9. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
