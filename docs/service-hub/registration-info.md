# service-hub ダッシュボード登録情報 — time-budget

> `/flow:hub-register` が concept / コード / env から集約。**実際の登録は service-hub の admin ダッシュボードでご自身で行ってください** ([D20528-001])。
> 共有シークレットは中央発番・presence のみ表示 (実値非掲載、CF-20260601-001)。
> 生成日: 2026-06-08

## 対象判定
- service-hub メンバー: **YES** (連発マイクロサービス / tip-jar による public-facing、O48 `project_conditions` 合致)

## 登録情報シート (HUB ダッシュボードにコピペ)

| フィールド | 値 |
|---|---|
| **slug** | `time-budget` |
| **表示名** | 時間の家計簿 |
| **タグライン** | 何に時間を使ったかを「やったこと」単位で記録し、ムード(5段階)も残して、活動別に「どれだけ時間を充てたか・それは良い時間だったか」を振り返るアプリ |
| **説明 / カテゴリ / ターゲット** | セルフトラッキング(時間量 × ムード)/ 個人(自分用)/ 時間の使い方を量と良し悪しで振り返りたい人 |
| **公開 URL** | https://time-budget.givers.work |
| **service-info endpoint URL** | https://time-budget.givers.work/api/hub/service-info |
| **認証** | `Authorization: Bearer <HUB_SERVICE_INFO_SECRET>` (全サービス共通 1 本) |
| **iconUrl** | https://time-budget.givers.work/favicon.svg |
| **status (service-info)** | `ok` (部分集計失敗時 `degraded` フォールバック) |
| **lifecycle** | active (本番デプロイ済) |
| **共有シークレット設定状況** | `.env.production.local` に設定済 (値は非表示)。`scripts/smoke-prod.sh` が prod env を参照し live 検証 |
| **Vercel project id** | `prj_VuDsoHgEuVocsWRVIprIHVwUYOYe` (orgId: `team_p7VAtJ6LvjNTL0fz6EWQXKLx` / projectName: `time-budget`) |
| **Neon project id** | ⚠️ 接続文字列から導出不可。endpoint host = `ep-flat-union-aoysg4rn-pooler.c-2.ap-southeast-1.aws.neon.tech` → **Neon console か `neonctl projects list` で project id を確認**して入力 |

## endpoint 実装診断 (O48)

| 項目 | 結果 |
|---|---|
| 実装有無 | ✅ あり (`api/hub/service-info.ts` → `src/features/service-info/route.ts`) |
| 契約バージョン | ✅ **v2** (`schemaVersion=2`, `iconUrl` 露出) |
| 共有シークレット保護 | ✅ `Authorization: Bearer`、欠落/不一致/env 未設定はすべて 401 fail-safe、ユーザー認証 (requireUserId) 非依存、公開ヘルスと分離 |
| MAU 申告 | ✅ `metrics[].key="mau"` (count distinct user, 30日窓) |
| その他 metrics | `total_activities` / `total_entries` / `entries_24h` / `tip_count` / `tip_total_yen` |
| favicon drift | ✅ なし (favicon.svg 配置済 + v2 で iconUrl 露出) |

## レディネスチェック

- ✅ slug — `time-budget` (PJ slug、短縮なし)
- ✅ 表示名 / タグライン / 説明 — concept §1 から取得
- ✅ 公開 URL — `time-budget.givers.work` 確定 (subdomain + DNS + 200、release §3.2 / promote D016)
- ✅ service-info endpoint — 実装済 v2、共有シークレット保護
- ✅ iconUrl — favicon.svg 公開ホスト配信
- ✅ 共有シークレット — prod env に設定済 (中央発番値、自己生成していない)
- ✅ MAU 自己申告 — 含む
- ✅ **Vercel project id** — `.vercel/project.json` から取得 (`prj_VuDsoHgEuVocsWRVIprIHVwUYOYe`)
- ⚠️ **Neon project id** — 接続文字列からは endpoint host しか取れない。**Neon console / `neonctl projects list` で project id を確認**してから入力 (closer)

→ **Neon project id の確認 1 点を除き、HUB ダッシュボードへ登録可能。**

## ⚠️ cross-repo follow-up (CF-20260607-002 / O48 notes)

`metrics[]` に **収益・決済指標 `tip_count` / `tip_total_yen`** を出しているが、契約 SoT は service-hub 側。HUB ダッシュボードでこれらを**表示**するには **service-hub repo 側の実装** (`_shared/types` の既知キー拡張 + ダッシュボード描画) が別途必要。producer 側が出していても consumer 未対応だと黙って捨てられる。
→ service-hub repo で tracked follow-up を起票 (`/flow:seed` か `/flow:claim` → consumer 側 revise)。登録自体のブロッカーではない。

## live 検証

`--probe` 未実行 (静的集約)。live 疎通は `scripts/smoke-prod.sh` が担保 (秘密なし=401 / Bearer=200 + キー確認)。厳密確認は `/flow:hub-register --probe` または `/flow:release` §3.6。
