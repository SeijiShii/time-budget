# 時間の家計簿

> **一行で言うと**: 何に時間を使ったかを「やったこと」単位で記録し、その時のムード(とても良い〜とても残念の5段階)も併せて残して、活動別に「どれだけ時間を充てたか」と「それは良い時間だったか」を後から振り返れるアプリ。

| 項目 | 内容 |
|---|---|
| ユーザー | 自分の時間の使い方を見直したい個人(自分用セルフトラッキング) |
| 解決する課題 | 時間の使い方を「量」と「良し悪し(ムード)」を含めて振り返る手段が薄い |
| 提供価値 | 時間量 × ムード を主役にし、活動別ムード平均で「良い時間/残念な時間」を可視化 |
| 現フェーズ | MVP(企画完了 → 設計着手) |
| 最終更新 | 2026-05-29 |

---

## 1. プロダクト概要

「時間の家計簿」は、お金の家計簿のように**時間**をレビューするためのセルフトラッキングアプリ。
ユーザーは「やったこと(活動)」単位で使った時間を15分単位で記録し、その時のムードを5段階(とても良い〜とても残念)で残す。同じ活動でも回ごとにムードは変わる前提で、後から「活動別の時間総計」と「活動別ムード平均」を振り返れる。

家計簿の「良い支出 / 残念な支出」メタファを時間に適用し、**後悔の少ない時間配分への気づき**を促す。競争や射幸心を煽らず、淡々と自分を見つめる方向(ただし UI トーンは元気・カラフル路線 — §1.1 / §12.12 参照)。

### 1.1 主要ユースケース

1. **やったことを新規登録する(初回)** — 例「ジョギング」を新規作成。ムード初期値は中間「普通」。登録時に「とても良い」等へ変更可
2. **使った時間を入力する** — 15分単位。開始時間 / 終了時間 / 経過時間の3項目のうち、**最後に入力した2つから残りの1つを自動算出**
3. **登録済みのやったことを選ぶ(2回目以降)** — 過去記録をもとに、その活動の「時間総計」と「ムード平均」を提示。**提案ムード(=活動別ムード平均)はデフォルト選択され、編集して別のムードに変更できる**
4. **振り返る** — 「ジョギングに1か月で何時間充てたか」「SNSを何時間見たか」、そしてそれらが良かったか/残念だったかを後から見返す(活動別時間総計 + ムード平均 + 期間フィルタ + グラフ)
5. **作者を支援する(任意)** — 振り返って役に立ったと感じたタイミングで、100円で作者を支援できる(tip-jar、いいね型)。プロダクトは完全無料のまま

> **認証摩擦設計 (O22)**: 初回起動はアカウント不要(匿名ゲスト)で即記録開始。クラウド同期・複数端末・作者支援(課金)のタイミングでのみ段階的に認証(Clerk)を要求する。ゲスト → アカウント連携時はローカルデータを引き継ぐ。

### 1.2 スコープ

**含むもの**:
- 活動マスタの作成・選択(やったこと)
- 時間記録(15分単位、開始/終了/経過の自動算出)+ ムード5段階記録
- 振り返りダッシュボード(活動別時間総計・ムード平均・期間フィルタ・グラフ)
- 匿名ゲスト → 段階的認証(Clerk)
- 作者支援 tip-jar(Stripe、100円)
- 法務ページ(プライバシーポリシー / 利用規約 / 特商法表記)

**含まないもの(明示除外)**:
- 連続記録ストリーク / 毎日開かせる仕掛け(中毒性を狙わない、charter §2.2)
- 他人との比較・ランキング(競争を煽らない)
- 第三者へのデータ提供・データ売買
- 外部 AI 利用(MVP では使わない、§6 参照)
- リアルタイム通知 / リマインダ(MVP 外、将来検討)
- 工数計測 / 請求連携(time tracker の生産性用途は対象外)

### 1.3 ドキュメントフォルダ分割設計

#### 1.3.1 機能フォルダ(業務ドメイン別)

| フォルダ (docs/ 配下) | 含む機能 | 担当する画面 / API | 依存 | 優先度 | 基盤 |
|---|---|---|---|---|---|
| docs/activity/ | 活動(やったこと)マスタの作成・選択・一覧・ムード平均算出 | 活動一覧 / 活動作成モーダル / `GET,POST /api/activities` | _shared/db, _shared/auth, _shared/types | 3 | ❌ |
| docs/time-entry/ | 時間記録の入力(開始/終了/経過の自動算出、15分単位)+ ムード記録 | 記録入力画面 / `GET,POST,PATCH,DELETE /api/entries` | _shared/db, _shared/auth, _shared/types, activity | 4 | ❌ |
| docs/review/ | 振り返り(活動別時間総計・ムード平均・期間フィルタ・グラフ) | 振り返りダッシュボード / `GET /api/review` | time-entry, activity | 5 | ❌ |
| docs/support/ | 作者支援 tip-jar(Stripe 100円、いいね型) | 支援ボタン / `POST /api/support/checkout` / Webhook | _shared/auth | 4 | ❌ |
| docs/legal/ | 法務ページ(プライバシーポリシー / 利用規約 / 特商法表記) | `/legal/privacy` `/legal/terms` `/legal/specified-commercial-transactions` | (なし) | 2 | ❌ |

#### 1.3.2 横断フォルダ(_shared/*)

| フォルダ (docs/ 配下) | 責務 | 含む設計 | 依存 | 優先度 | 基盤 |
|---|---|---|---|---|---|
| docs/_shared/db/ | DB スキーマ・マイグレーション | activities / time_entries テーブル、インデックス、制約(Drizzle) | (なし) | 1 | ✅ |
| docs/_shared/types/ | 共通型定義 | Mood enum(5段階)、活動 / 記録の共通型 | (なし) | 1 | ✅ |
| docs/_shared/auth/ | 認証・認可基盤 | Clerk + 匿名ゲスト + 段階的認証 + ゲスト→アカウント連携データ引き継ぎ | _shared/db | 2 | ✅ |

#### 1.3.3 依存・優先度・基盤の定義
- **依存**: 先に必要とする他フォルダ。循環なし。
- **優先度**: topological sort 順(小さいほど先)。
- **基盤**: 横断は全て ✅。機能は他から多く参照されるもののみ ✅。

#### 1.3.4 優先度グラフ(topological)
```
_shared/db (P1, 基盤) ─┐
_shared/types (P1, 基盤) ┤
                        ├→ _shared/auth (P2, 基盤) ← db
legal (P2) (依存なし、静的ページ)
                        ├→ activity (P3) ← db, auth, types
                        │      └→ time-entry (P4) ← activity, db, auth, types
                        │             └→ review (P5) ← time-entry, activity
                        └→ support (P4) ← auth
```
循環依存: なし。

#### 1.3.5 命名規約
- 機能フォルダ: ケバブケース業務名(`time-entry`, `activity`)
- 横断フォルダ: `_shared/<技術領域>/`

### 1.4 実装コードフォルダ構成(たたき台)

> Vite + React + TS(SPA)+ Vercel Functions(API)構成。実装フェーズで詳細化。

```
src/
  features/            # 機能単位(§1.3 機能フォルダと命名統一)
    activity/
    time-entry/
    review/
    support/
    legal/
  components/          # 共通 UI 部品(shadcn/ui ベース)
  hooks/               # 共通フック(TanStack Query 等)
  lib/                 # ユーティリティ(時間算出 / 15分丸め / ムード)
  services/            # API クライアントラッパ
  types/               # 共通型(Mood enum 等、§1.3.2 _shared/types に対応)
  routes/              # ルーティング
api/                   # Vercel Functions(サーバーレス API)
  activities/
  entries/
  review/
  support/
db/                    # Drizzle schema + migrations(§1.3.2 _shared/db に対応)
  schema.ts
  migrations/
```

#### 1.4.2 §1.3 ドキュメントフォルダとの対応
- 機能単位は名前を揃える(`docs/activity/` ↔ `src/features/activity/`)
- 横断 `_shared/db` ↔ `db/`、`_shared/types` ↔ `src/types/`、`_shared/auth` ↔ `src/features/` + `api/` のミドルウェア

## 2. 前提条件・制約

- **業務前提**: 個人セルフトラッキング。1ユーザーあたり活動マスタ数十、ログは日次蓄積。記録は本人に限定。
- **技術制約**: 初期コスト $0(無料枠厳守)。1人開発。tip-jar の Stripe 手数料(取引ごと ~3.6%)のみ発生し得る。
- **体制・予算・納期**: 1人開発 / 初期コスト $0 / 納期は柔軟(高速 AI 駆動開発)。

## 3. 非機能要件

| 項目 | 目標値 | 根拠 |
|---|---|---|
| 性能 | 記録入力 → 保存の体感 < 1s、振り返り集計 < 2s(月数百レコード規模) | 個人ツール、軽量 CRUD + 集計 |
| 可用性 | ベストエフォート(個人ツール、SLA なし)。Vercel + Neon の無料枠可用性に依存 | 商用 SLA 不要 |
| セキュリティ | 記録は本人のみ参照可(認可必須)。Clerk による認証。秘密情報は `.env.local` + Vercel env のみ。Stripe Webhook 署名検証 | 個人情報(時間記録)を扱う、PII = 活動内容・時刻 |
| 運用・監視 | Sentry(Free)でエラー監視。自前コストログで Stripe 呼び出し積算(§4.6) | 無料枠運用 |
| スケール上限 | 個人ツール想定、低同時利用。Neon Free(0.5GB)で長期運用可能 | データ規模が小さい |
| プライバシー | 記録は本人限定、第三者提供なし。フィードバック/分析送信前に PII scrub | charter §2.2 / wants アンチパターン |

<!-- auto-generated-start -->
### 3.X セキュリティ要件 (auto-added by /flow:secure 2026-05-29)

- **認可 (O23 / SEC-001)**: 全 API endpoint(`/api/activities`, `/api/entries`, `/api/review`, `/api/support/*`)で Clerk userId による所有者チェック必須。Neon クエリは常に `WHERE user_id = :clerkUserId`。他ユーザーの記録は一切返さない。
- **入力検証 (O24 / SEC-002)**: 全 API 入力を Zod スキーマで検証。活動名は長さ制限 + 表示時エスケープ(`dangerouslySetInnerHTML` 禁止)。duration_min は 15 の倍数 + 範囲制限。mood は enum 値のみ許可。
- **PII ログ漏洩 (O26 / SEC-003、legal_required)**: Sentry `beforeSend` で email / userId / 活動名(自由記述で PII を含みうる)をマスク。ログ・アナリティクスに PII を入れない。エラーメッセージに DB 内容を含めない。Vercel Web Analytics は cookieless(個人特定 ID 不使用)。
- **秘密情報 (O25 / SEC-004)**: `VITE_` プレフィックスには公開可能キー(Clerk/Stripe Publishable)のみ。Secret Key はサーバー(Vercel Functions)側 env のみ。`.env*` は `.gitignore` 済み。release 前にビルド成果物の secret grep を実施。
- **レート制限 / webhook (O27 / SEC-005)**: Stripe Webhook は署名検証必須。checkout 作成は認証ユーザーのみ。公開エンドポイントは最小限に絞る。
<!-- auto-generated-end -->


## 4. 全体アーキテクチャ

```
ユーザー(ブラウザ/PWA)
  → Vercel(React SPA + Vercel Functions API)
      → Clerk(認証: 匿名ゲスト + 段階的認証)
      → Neon(Postgres: activities / time_entries)
      → Stripe(tip-jar 作者支援、Webhook)
  監視: Sentry / 流入計測: Vercel Web Analytics(cookieless)
```

### 4.1 主要コンポーネント
| 名前 | 責務 | 技術領域(具体名は例示) |
|---|---|---|
| Web SPA | UI(記録入力・振り返り) | Vite + React + TS + shadcn/ui + Tailwind |
| API | CRUD + 集計 + 支援決済 | Vercel Functions |
| 認証基盤 | 匿名ゲスト → 段階認証 | Clerk |
| データ層 | 永続化 | Neon (Postgres) + Drizzle ORM |
| 決済 | tip-jar | Stripe |

### 4.2 技術スタック(方向性)
- フロント: SPA(Vite + React + TypeScript)+ shadcn/ui + Tailwind + TanStack Query + Recharts
- バック: サーバーレス関数(Vercel Functions)
- データ層: マネージド Postgres(Neon)+ TypeScript ORM(Drizzle)
- インフラ: PaaS ホスティング(Vercel Hobby)
- 監視・ログ: エラー監視(Sentry Free)+ cookieless アナリティクス(Vercel Web Analytics)

### 4.3 リソース選定たたき台

| カテゴリ | 推奨具体名 | 代替候補 | 選定根拠 | 想定単価 (USD/月、桁感) |
|---|---|---|---|---|
| フロント FW | React + TypeScript (Vite) | Next.js | preferences §2.1(6 PJ)/ SPA で十分(SEO 要件は LP のみ) | $0 ※ 2026-05 時点想定、最新 pricing 要確認 |
| UI コンポーネント | shadcn/ui + Tailwind | MUI | preferences §2.14(6 PJ)/ カラフル路線にもカスタム容易 | $0 ※ |
| 状態管理/取得 | TanStack Query | SWR | preferences §2.15 / キャッシュ・再取得 | $0 ※ |
| チャート | Recharts | Chart.js | preferences §2.16 / 振り返りグラフ | $0 ※ |
| バック | Vercel Functions | Cloudflare Workers | preferences §2.2(5 PJ)/ ホスティング一体 | $0(Hobby 枠) ※ |
| DB | Neon (Postgres) | Supabase | preferences §2.3(5 PJ)/ サービスごと DB 分離 / 無料 10 DB | $0(Free 0.5GB) ※ |
| ORM | Drizzle | Prisma | preferences §2.13(5 PJ)/ Neon 親和・型安全 | $0 ※ |
| 認証 | Clerk | Supabase Auth | preferences §2.4(5 PJ)/ 匿名ゲスト + 段階認証(O22) | $0(Free 10k MAU) ※ |
| 決済 | Stripe | Paddle | tip-jar / 国内対応 / Webhook | $0 月額(取引ごと ~3.6%) ※ |
| ホスティング | Vercel Hobby | Cloudflare Pages | preferences §2.5(6 PJ) | $0 ※ |
| 監視 | Sentry (Free) | — | preferences §2.6(6 PJ)/ 5K events 無料 | $0 ※ |
| アナリティクス | Vercel Web Analytics (cookieless) | PostHog | preferences §2.7 / consent banner 不要 / 流入計測 | $0(Hobby) ※ |
| CI/CD | GitHub Actions + Vercel Preview | — | preferences §2.8(6 PJ) | $0 ※ |
| ドメイン | 既存ドメインのサブドメ(未確定)or `*.vercel.app` | 新規取得 | 撤退リスク最小(O29)。release で確定 | $0〜年 $10-15 ※ |

**同時稼働マイクロサービス数**: 連発前提。charter §0 デフォルト(Neon + Vercel + Clerk)でサービスごとに DB 完全分離。

### 4.4 想定コストサマリ

| 区分 | 月額目安 (USD) | 内訳の例 |
|---|---|---|
| 個人・無料枠 | $0 | Neon Free + Vercel Hobby + Clerk Free + Sentry Free(Stripe は取引手数料のみ) |

**本プロジェクトのレンジ**: 個人・無料枠厳守。上限到達時は §4.3 代替候補に切替判断。Stripe 手数料は tip 発生時のみ(100円 tip → ~¥3.6)。

### 4.5 ローカル開発環境計画

#### 4.5.1 開発スタイル
**サーバーレス emulation + マネージド DB 直結**。Vite dev server(フロント)+ `vercel dev`(Functions)+ Neon dev ブランチ + Clerk development インスタンス。コンテナ不要(Neon はマネージド、ローカル Postgres を立てない選択)。

#### 4.5.2 必要サービス(ローカル起動対象)
| サービス | 役割 | ローカル起動方式 | ポート | 永続化 |
|---|---|---|---|---|
| Vite dev server | フロント | `npm run dev` | 5173 | (なし) |
| Vercel Functions | API | `vercel dev` | 3000 | (なし) |
| Neon (dev branch) | DB | リモート接続(dev ブランチ) | — | リモート永続 |
| Clerk (dev instance) | 認証 | リモート(dev keys) | — | リモート |

#### 4.5.3 環境変数・シークレット管理
- **`.env.example`**: 必須キー一覧(ダミー値付き、コミット可)
- **`.env.local`**: 実値(コミット禁止、`.gitignore` 必須)
- **方針**: 平文 `.env.local`(個人 PJ)。秘密情報は `.env.local` + Vercel env のみ。

#### 4.5.4 起動・停止・リセットコマンド
| 操作 | 抽象表現 | 例 |
|---|---|---|
| 起動 | 統合 launcher | `./scripts/dev.sh`(Vite + vercel dev 並列起動) |
| 停止 | 全停止 | `./scripts/stop.sh` / Ctrl+C |
| マイグレーション | スキーマ反映 | `npm run db:migrate`(Drizzle) |
| リセット | dev DB リセット | `npm run db:reset`(dev ブランチ再作成) |

#### 4.5.5 開発フロー上の留意点
- 初回: `npm install` → `.env.local` 準備 → `npm run db:migrate`
- WSL2: dev サーバへのスマホ実機アクセスは firewall / port-forward 案内(release Phase 2)
- ホットリロード: Vite HMR(フロント)、`vercel dev` リロード(API)

#### 4.5.6 CI/CD との関係
- CI は GitHub Actions(lint / typecheck / unit / E2E)
- 本番との差異: dev は Neon dev ブランチ + Clerk dev instance。本番は Neon main + Clerk production instance

#### 4.5.7 dev 起動スクリプト計画(O36)
- launcher 種別: bash(`scripts/dev.sh`)
- 起動順序: db migrate(任意)→ Vite + `vercel dev` 並列
- health check: `http://localhost:5173`(フロント)/ `http://localhost:3000/api/health`(API)
- smoke test endpoint: `GET /api/health`, `GET /api/activities`
- stop script: 並列プロセス kill

### 4.6 コスト・収益追跡と継続判断ループ

#### 4.6.1 PJ 性質別の必要レベル
**本 PJ の該当レベル**: 個人ツール / 無料枠 → コスト追跡 ✅ / 無料枠超過アラート ✅ / 収益指標 ❌(tip は経常収益でない)/ BEP ❌ / レビュー 任意(四半期)/ 撤退判断 必須(無料枠超過時の対応方針)/ 判断主体 本人。

#### 4.6.2 コスト集計メカニズム(全 PJ 性質で必須)
- **呼び出しログの積算記録**: 外部呼び出し(Stripe checkout / Webhook)を 1 件ごとにログ記録(自前 DB の `cost_log` テーブル or 軽量ログ)。MVP では呼び出し数が少ないため最小実装。
- **単価表は `.env` で管理**:
  ```
  COST_NEON_STORAGE_PER_GB_PER_MONTH=0
  COST_VERCEL_BANDWIDTH_PER_GB=0
  COST_STRIPE_FEE_RATE=0.036
  ```
- **概算コスト算出**: ログ件数 × 単価。MVP は基本 $0(全て無料枠内)。
- **アラート閾値**: Neon ストレージ / Vercel 帯域の無料枠 80% / 100% で気づける運用(月次目視 + Sentry / Vercel ダッシュボード)。

#### 4.6.3 追跡するコスト指標
| 指標 | 集計頻度 | 集計元 | 備考 |
|---|---|---|---|
| Neon ストレージ使用量 | 月次 | Neon ダッシュボード | 無料枠 0.5GB 監視 |
| Vercel 帯域 | 月次 | Vercel ダッシュボード | 無料枠 100GB |
| Stripe 手数料 | 取引ごと | Stripe ダッシュボード | tip 発生時のみ |

#### 4.6.4 収益指標
該当なし(tip-jar は経常収益でなく任意の作者支援)。tip 総額のみ Stripe ダッシュボードで把握。

#### 4.6.7 継続 / 縮退 / 撤退判断基準
| 判断 | 基準 | 対応 |
|---|---|---|
| 継続 | 無料枠内 | 通常運用 |
| 縮退 | 無料枠超過予測 | 古いログのアーカイブ / 集計の軽量化 |
| 撤退 | 無料枠超過 + 代替も無し | データエクスポート提供 → サービス終了プロセス(§4.7.5) |

**本 PJ の撤退基準**: 個人ツールのため、本人が使わなくなった or 無料枠超過で代替なしの時。判断主体 = 本人。

### 4.7 公開戦略・ドメイン・リバースプロキシ

> tip-jar による作者支援を置く = リンク流入を狙う **public-facing**。撤退リスク最小化を主軸。

#### 4.7.1 ドメイン情報
- **既存ドメイン**: 未確定(release §3.2 で決定)。あれば `<service>.example.com` サブドメ運用を推奨(撤退時 DNS 1 行削除)。
- **本サービスの公開 URL**: 検証段階は `*.vercel.app`、公開告知前にサブドメ確定(告知 URL は後から変えられないため promote の上流、O29 / CF-008)。

#### 4.7.2 公開構成パターン
- **採用パターン**: (A) PaaS 完結(Vercel)。運用負担ゼロ、最推奨。

#### 4.7.5 撤退時の手順
1. ユーザーに事前通知(アプリ内バナー)
2. データエクスポート機能を提供(CSV、自分の記録を持ち出せる)
3. Stripe(tip-jar)停止
4. DNS レコード削除(サブドメ運用なら 1 行)
5. データバックアップを 6 ヶ月保管 → DB 削除

### 4.8 サービス公開周知 / マーケティング戦略

> 個人開発の「作ったが誰も知らない」を回避。既存活動チャネル軸で軽く。

#### 4.8.1.1 優先順位(本 PJ 確定)
| 優先度 | チャネル | 本 PJ の採用 |
|---|---|---|
| ★★★ 必須 | 製品内グロース + SEO/OGP | 採用(§4.8.2 / §4.8.5) |
| ★★★ 必須 | note(汎用ブログ) | 採用 / 月 1 記事 |
| ★ 既存維持 | X(開発者向け Build in Public) | 既存活動継続 / 週 1-3 |
| 任意 | Instagram / Product Hunt | 不採用(MVP) |

#### 4.8.2 製品内グロース設計
- シェアしたくなる成果物: 月次 / 期間の振り返りサマリ(活動別時間 × ムード)を画像化してシェア可能に
- 強制シェアなし(charth §2.2)。シェアボタンは選択肢として常設、URL を控えめに埋め込み

#### 4.8.4 Build in Public ストーリー軸
- 「超高速 AI 駆動開発」「お金の家計簿の発想を時間に適用」をコンテンツ軸に。

#### 4.8.5 OGP / Twitter Card
- `og:title` / `og:description` / `og:image` / `twitter:card=summary_large_image` を設定。動的 OG 画像は任意。

## 5. データ設計(高レベル)

### 5.1 主要エンティティ
- **activity(活動 / やったこと)**: `id`, `user_id`, `name`, `created_at`, `archived_at?`(派生: 時間総計 / ムード平均は集計で算出)
- **time_entry(時間記録)**: `id`, `user_id`, `activity_id`, `started_at?`, `ended_at?`, `duration_min`(15分単位、3項目のうち2つから算出), `mood`(enum 5段階), `logged_date`, `created_at`
- **mood(ムード、enum)**: `very_good` / `good` / `normal` / `bad` / `very_bad`(デフォルト `normal`)
- **cost_log(任意、コスト積算)**: `id`, `provider`, `metric`, `count`, `created_at`

### 5.2 データフロー
活動選択 or 新規作成 → 時間入力(2項目 → 残り1つ自動算出、15分丸め)→ ムード選択(2回目以降は活動別ムード平均をデフォルト提示)→ time_entry 保存 → 振り返りで集計(活動別 GROUP BY: SUM(duration) / AVG(mood))。

## 6. 外部連携

| 連携先 | 用途 | 方式 | 認証 |
|---|---|---|---|
| Clerk | 認証(匿名ゲスト + 段階認証) | SDK | API キー(`.env.local` / Vercel env) |
| Stripe | tip-jar 作者支援 | REST + Webhook | Secret Key + Webhook 署名検証鍵 |
| Sentry | エラー監視 | SDK | DSN |
| Vercel Web Analytics | 流入計測(cookieless) | スクリプト | (Vercel 統合) |

**外部 AI サービス利用: なし**(Q12.5 で明示確認。根拠: MVP は記録と集計が主目的で AI 必須でない。将来、振り返りの傾向要約に任意採用の余地)。
**アナリティクス: Vercel Web Analytics(cookieless)を採用**。consent banner 不要(Cookie 不使用)、流入計測のみ。個人特定 ID は扱わない。

## 7. 決定事項ログ

| 日付 | 決定内容 | 根拠 | 影響セクション | decision_id |
|---|---|---|---|---|
| 2026-05-29 | 技術スタック = Vite+React+TS / Vercel Functions / Neon / Drizzle / Clerk / shadcn/ui | preferences(5-6 PJ 実績)+ wants | §4.2 §4.3 | [D20260529-002](./AI_LOG/D20260529_001_concept_initial.md#decisions) |
| 2026-05-29 | 認証 = Clerk 匿名ゲスト → 段階認証(O22) | wants / gohoubi パターン | §1.1 §4.3 _shared/auth | [D20260529-003](./AI_LOG/D20260529_001_concept_initial.md#decisions) |
| 2026-05-29 | 収益 = tip-jar(Stripe 100円 作者支援、完全無料維持) | wants monetization_hint | §1.1 support | [D20260529-004](./AI_LOG/D20260529_001_concept_initial.md#decisions) |
| 2026-05-29 | 外部 AI = 使わない(MVP 外) | wants / 記録集計が主 | §6 | [D20260529-005](./AI_LOG/D20260529_001_concept_initial.md#decisions) |
| 2026-05-29 | アナリティクス = Vercel Web Analytics(cookieless) | public tip-jar / consent 不要 | §6 §4.3 | [D20260529-006](./AI_LOG/D20260529_001_concept_initial.md#decisions) |
| 2026-05-29 | デザイン方向 = 遊び心・元気・カラフル | ユーザー明示選択(推奨と異なる) | §1.1 §12.12 | [D20260529-007](./AI_LOG/D20260529_001_concept_initial.md#decisions) |
| 2026-06-17 | 論点-001 解決: ムード内部値 = -2〜+2(中央=普通=0)、平均は小数算出→最寄り段階アイコン+数値併記(案 A) | feature(time-entry/review)設計 + db schema CHECK 実装済 | §1 _shared/types time-entry review | [D20260617-014](./AI_LOG/D20260617_006_concept_audit-reconcile.md#decisions) |
| 2026-06-17 | 論点-002 解決: 公開ドメイン名 = `time-budget.givers.work` に確定(コード iconUrl/APP_URL で参照)。※ 実際の DNS/配信紐付けは release §3.2 の残工程 | audit drift 是正 / コード実態 | §4.7 promote | [D20260617-015](./AI_LOG/D20260617_006_concept_audit-reconcile.md#decisions) |

## 8. 未決事項(論点リスト)

### [論点-003] [SEC-001] 認可漏れ(owner-check): High
- **status**: `accepted-as-requirement`
- **status 履歴**: 2026-05-29 secure --scope=concept で検出 → accepted-as-requirement(§3.X NFR に追記)
- **影響範囲**: §3 NFR, _shared/auth, activity, time-entry, review, support
- **観点 ID**: O23_authorization_check / **severity**: High
- **検出根拠**: §3 NFR に「本人のみ参照可」明示あり=部分対応、全 API の owner-check 詳細は feature 設計時
- **推奨**: 案 A 採用(全 API で Clerk userId 所有者チェック)。feature SPEC に展開。
- **L1 レポート**: `./SECURITY_REVIEW_20260529.md#sec-001`

### [論点-004] [SEC-002] 入力検証(Zod): High
- **status**: `accepted-as-requirement`
- **status 履歴**: 2026-05-29 secure --scope=concept → accepted-as-requirement(§3.X NFR)
- **影響範囲**: §3 NFR, 全 API
- **観点 ID**: O24_input_validation / **severity**: High
- **検出根拠**: concept に入力検証スキーマ未明示
- **推奨**: 案 A 採用(全 API 入力を Zod 検証、活動名エスケープ、duration 15 分倍数)。
- **L1 レポート**: `./SECURITY_REVIEW_20260529.md#sec-002`

### [論点-005] [SEC-003] PII ログ漏洩(Sentry beforeSend): High(legal_required)
- **status**: `accepted-as-requirement`
- **status 履歴**: 2026-05-29 secure --scope=concept → accepted-as-requirement(§3.X NFR、法令必須)
- **影響範囲**: §3 NFR, §9, 監視基盤
- **観点 ID**: O26_pii_logging / **severity**: High / **legal_required**: true
- **検出根拠**: §3 に PII scrub 言及=部分対応、Sentry beforeSend マスク機構が未詳細
- **推奨**: 案 A 採用(Sentry beforeSend で email/userId/活動名マスク、ログ・analytics に PII 不混入)。
- **L1 レポート**: `./SECURITY_REVIEW_20260529.md#sec-003`

### [論点-006] [SEC-004] 秘密情報(VITE_ プレフィックス): Medium
- **status**: `resolved`
- **status 履歴**: 2026-05-29 secure --scope=concept で検出 → 2026-06-18 ビルド成果物 secret grep を実施し漏洩なしを確認 → resolved
- **影響範囲**: §3 NFR, §4.5
- **観点 ID**: O25_secrets_management / **severity**: Medium
- **検出根拠**: 概ね対応済(.gitignore / .env 規約)。残課題は VITE_ に Secret Key を置かない徹底。
- **推奨**: §3.X NFR に明記済。release 前にビルド成果物 secret grep。
- **解消状況 (2026-06-18 /flow:auto ビルド成果物 grep)**: `dist/` を走査 — サーバ秘密 (`sk_live_`/`sk_test_`/`whsec_` / `CLERK_SECRET_KEY`/`STRIPE_SECRET_KEY`/`DATABASE_URL`/`HUB_SERVICE_INFO_SECRET` / postgres 接続文字列) は**バンドルに一切混入なし**。クライアントに出るのは `pk_live_` (Clerk publishable、VITE_ プレフィックスで意図的に client-safe) のみ。Secret Key の VITE_ 流出なしを確認
- **L1 レポート**: `./SECURITY_REVIEW_20260529.md#sec-004`

### [論点-007] [SEC-005] レート制限 / webhook 署名検証: Medium
- **status**: `accepted-as-requirement`
- **status 履歴**: 2026-05-29 secure --scope=concept で検出 → 2026-06-18 推奨条件の充足を確認し accepted-as-requirement へ遷移
- **影響範囲**: §3 NFR, support
- **観点 ID**: O27_rate_limit_scope / **severity**: Medium
- **検出根拠**: 公開エンドポイント(checkout / webhook)のレート制限・署名検証が未設計
- **推奨**: Stripe Webhook 署名検証必須、checkout は認証ユーザーのみ。実装フェーズで判断。
- **解消状況 (2026-06-18 /flow:auto + ユーザー確認)**:
  - ✅ **webhook 署名検証**: `api/support/webhook.ts` で raw body 保持 + `stripeProvider.verifyWebhook` (`constructEvent` → `WebhookSignatureError`)。O64 3状態充足 (invalid sig→400 / irrelevant event→204 ack / `checkout.session.completed`→冪等 insert→204)。**本番 Stripe からの ping 疎通履歴あり (ユーザー確認済)**
  - ✅ **checkout 認証**: `requireUserId` + supportService `requireSignedIn` = 認証ユーザーのみ (ゲストは AuthRequired)
  - ⚠️ 残 (受容): 明示的 per-IP throttle は未実装。checkout が auth-gated + 単一ユーザー個人ツール MVP のため濫用リスク低、Medium として受容
- **L1 レポート**: `./SECURITY_REVIEW_20260529.md#sec-005`

## 9. 法務・コンプライアンス書類

> 公開 PJ + Clerk 経由の個人情報 + 有償(tip-jar)導線あり → §9.1 プライバシーポリシー + §9.3 特定商取引法表記が必要。

### 9.1 必須書類チェックリスト
| 書類 | 必要性 | 状態 | 配置パス / URL | 備考 |
|---|---|---|---|---|
| プライバシーポリシー | ✅ | 未作成 | `/legal/privacy` | Clerk 経由の個人情報 + 時間記録を扱う |
| 利用規約 | ✅ | 未作成 | `/legal/terms` | 公開サービス推奨 |
| 特定商取引法に基づく表記 | ✅ | 未作成 | `/legal/specified-commercial-transactions` | tip-jar(有償導線)= 日本国内有償提供 |
| Cookie ポリシー | ❌ | — | — | cookieless analytics のため不要 |

### 9.2 対応地域法規
| 法規 | 対象ユーザー有無 | 対応方針 |
|---|---|---|
| 個人情報保護法(日本) | ✅ | 取得目的の明示 / 開示請求窓口 |
| GDPR / CCPA | 想定なし(国内個人ツール) | 当面対象外、海外流入が増えたら再評価 |

### 9.3 書類作成方針
- **作成手段**: 自前ドラフト(テンプレ参照)。tip-jar 公開前に特商法表記を整備。
- **配置場所**: `src/features/legal/` + `/legal/*` ルート。フッタリンク + 会員登録/支援時の同意導線。

### 9.4 特定商取引法(tip-jar 公開時)
- **販売事業者 / 代表者 / 所在地 / 連絡先**: 個人事業主のため「請求あれば遅滞なく開示」記載で省略可。tip-jar 公開前に確定。
- **販売価格・支払方法・引渡時期・返品条件**: 支援(100円、デジタル役務、返金原則なし)を明記。

## 10. Git リポジトリ・運用

### 10.1 リポジトリ情報
| 項目 | 値 |
|---|---|
| リポジトリ URL | https://github.com/SeijiShii/time-badget |
| 可視性 | (要確認、private 想定) |
| ホスティング | GitHub |
| デフォルトブランチ | main |

> 注: リポジトリ名は `time-badget`(ユーザー指定の実 repo 名)。プロダクト名「時間の家計簿 / time-budget」とは綴りが異なる。

### 10.2 ブランチ戦略
- **採用戦略**: Trunk-based + Protected main(flow コマンドは `flow/<command>-<date>` に自動切替)
- **protected_branches**: `[main]`
- **PR 要件**: CI 通過

### 10.3 コミット規約
- Conventional Commits。flow 自動コミットは `docs(flow:<command>): ...`

### 10.6 flow コマンド自動コミット方針
```yaml
auto_commit: true
branch_strategy: trunk-based
commit_message_lang: ja
protected_branches: [main]
auto_branch_prefix: "flow/"
staging_extra_paths: []
staging_exclude_paths: []
```

### 10.7 セキュリティ
- `.env*.local` / 秘密情報を `.gitignore` で除外。pre-commit で秘密情報検知(任意)。

## 11. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:concept |

## 12. ヒアリング補足(主要回答)

### 12.12 デザイン方向
- **世界観・ムード**: 遊び心・元気・カラフル(ユーザー明示選択)
- **配色**: 明るい多色。タイポ: 個性的・太め。余白: やや賑やか。
- **ムード5段階**: 大きな表情絵文字 / カラフルな色分け
- **注記**: カラフル路線でも charter §2.2(中毒性・競争・射幸心を煽らない)は厳守 — ストリーク / ランキング / ガチャは作らない。詳細なデザインシステムは Phase 1.5 `/flow:design` で生成。

### 12.5 外部 AI: 使わない(MVP)
### 12.6 アナリティクス: Vercel Web Analytics(cookieless)
### 12.7 認証: Clerk 匿名ゲスト → 段階認証(O22)、単一ユーザー個人ツール
### 12.8 法務: プライバシーポリシー + 利用規約 + 特商法表記(tip-jar 有償導線)
### 12.13 フィードバック導線: 単一ユーザー個人ツールのため好き嫌いシグナルは任意(MVP 外)
