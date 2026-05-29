# 実装前準備チェックリスト

**最終更新**: 2026-05-29 13:30
**集約元**: §4.3 リソース選定 / §6 外部連携 / §9 法務 / §4.5 ローカル開発 / charter / perspectives O22 / O25
**生成元**: /flow:concept

> 状態列(`❌ / ✅ / △ / N/A`)は `<!-- user-edit -->` 区間で手動更新可。

<!-- auto-generated-start -->

## 1. 外部 API キー(環境変数 `.env.local`)

| サービス | 環境変数名 | 用途 | 取得 URL | プラン / 無料枠 |
|---|---|---|---|---|
| Clerk | `CLERK_SECRET_KEY` / `VITE_CLERK_PUBLISHABLE_KEY` | 認証 | clerk.com | Free 10k MAU |
| Neon | `DATABASE_URL` | DB 接続 | neon.tech | Free 0.5GB |
| Stripe | `STRIPE_SECRET_KEY` / `VITE_STRIPE_PUBLISHABLE_KEY` / `STRIPE_WEBHOOK_SECRET` | tip-jar | dashboard.stripe.com | 月額 $0(取引 ~3.6%) |
| Sentry | `VITE_SENTRY_DSN` | エラー監視 | sentry.io | Free 5k events/月 |

## 2. BaaS / インフラアカウント

| サービス | 用途 | 取得 URL | プラン |
|---|---|---|---|
| Neon | DB (Postgres) | neon.tech | Free |
| Vercel | ホスティング + Web Analytics | vercel.com | Hobby (Free) |
| Clerk | Auth | clerk.com | Free |

## 3. ドメイン(公開 PJ)
- 検証段階: `*.vercel.app`
- 公開告知前: サブドメ確定([論点-002]、release §3.2)。既存ドメインありなら `<service>.example.com`。

## 4. 認証プロバイダ設定(O22)
| 項目 | 取得方法 | 備考 |
|---|---|---|
| Clerk App 作成 | clerk.com → New Application | Publishable / Secret Key を .env.local |
| 匿名ゲスト | Clerk: Anonymous sign-in 有効化 | 起動即記録 |
| Google OAuth(段階認証) | console.cloud.google.com → Credentials | Clerk Social Provider |

## 5. 決済プロバイダ設定(tip-jar)
| 項目 | 取得方法 | 備考 |
|---|---|---|
| Stripe アカウント本人確認 | dashboard.stripe.com | 国内有償時 |
| Stripe API キー (test/live) | dashboard.stripe.com/apikeys | live は本番デプロイ後 |
| Webhook エンドポイント | dashboard.stripe.com/webhooks | 署名検証鍵を .env.local |

## 6. 法務書類準備(§9)
| 書類 | 必要性 | 配置 URL |
|---|---|---|
| プライバシーポリシー | ✅ | `/legal/privacy` |
| 利用規約 | ✅ | `/legal/terms` |
| 特定商取引法表記 | ✅(tip-jar) | `/legal/specified-commercial-transactions` |

## 7. 監視・アナリティクス
| サービス | 用途 | プラン |
|---|---|---|
| Sentry | エラー監視 | Free |
| Vercel Web Analytics | cookieless 流入計測 | Hobby Free |

## 10. ローカル開発環境準備
| 項目 | コマンド / 手順 |
|---|---|
| Node.js | nvm 等で管理 |
| Vercel CLI | `npm i -g vercel`(`vercel dev`) |
| `.env.example` 作成 | 上記 §1, §4, §5 のキー名をダミー値付きで |
| `.env.local` 作成 | 実値入力、`.gitignore` 確認 |

## 11. コスト試算
- 初期コスト: $0
- 月額目安: $0(全て無料枠、Stripe は tip 発生時のみ手数料)

## 12. 実装着手前 最終チェックリスト
- [ ] `.env.example` 作成、必須キー定義
- [ ] `.gitignore` に `.env*.local` / `.env` 追加(O25)
- [ ] 法務書類ドラフト作成
- [ ] `/flow:secure` で L1 設計レビュー実施
- [ ] CI に `npm audit` / Dependabot 組み込み

<!-- auto-generated-end -->

<!-- user-edit-start -->

## ユーザー手動メモ

| 項目 | 状態 | 取得日 / 備考 |
|---|---|---|
| Clerk キー | ❌ | |
| Neon DATABASE_URL | ❌ | |
| Stripe キー | ❌ | |
| Sentry DSN | ❌ | |

<!-- user-edit-end -->
