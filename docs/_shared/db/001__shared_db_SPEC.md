# _shared/db スキーマ仕様書

> **役割**: DB スキーマ(activities / time_entries / cost_log)+ Drizzle 定義 + マイグレーション。全機能の永続化基盤。
> **タグ**: cross-cutting, auth-required(全行 user_id 所有者)
> **最終更新**: 2026-05-29
> **入力**: ../../concept.md §5 / §3.X NFR / §4.3、design-system.md(mood enum)

---

## 1. 提供インターフェース(cross-cutting)

Drizzle スキーマ + 型 + マイグレーションを提供。各 API は `db` クライアント + スキーマ経由で CRUD。**所有者チェック(SEC-001)は各クエリで `WHERE user_id = :clerkUserId` を必須**(Neon は Clerk 統合 RLS を持たないためアプリ層で強制)。

## 2. 副作用
- Neon (Postgres) へのテーブル作成 / マイグレーション適用。

## 3. データモデル

### 3.1 activities(活動マスタ)
| フィールド | 型 | 制約 | 備考 |
|---|---|---|---|
| id | uuid | PK, default gen_random_uuid() | |
| user_id | text | NOT NULL | Clerk userId(匿名ゲスト含む) |
| name | text | NOT NULL, length 1-100 | 活動名(やったこと) |
| created_at | timestamptz | NOT NULL default now() | |
| archived_at | timestamptz | NULL | ソフト削除(アーカイブ) |

index: `(user_id, archived_at)`(アクティブ活動の一覧)

### 3.2 time_entries(時間記録)
| フィールド | 型 | 制約 | 備考 |
|---|---|---|---|
| id | uuid | PK, default gen_random_uuid() | |
| user_id | text | NOT NULL | Clerk userId |
| activity_id | uuid | NOT NULL, FK → activities(id) ON DELETE CASCADE | |
| started_at | timestamptz | NULL | 開始(任意) |
| ended_at | timestamptz | NULL | 終了(任意) |
| duration_min | integer | NOT NULL, CHECK (duration_min > 0 AND duration_min % 15 = 0) | 15分単位 |
| mood | smallint | NOT NULL default 0, CHECK (mood BETWEEN -2 AND 2) | **[論点-001] 解決: -2(とても残念)〜+2(とても良い)、0=普通** |
| logged_date | date | NOT NULL | 記録対象日(集計の軸) |
| created_at | timestamptz | NOT NULL default now() | |

index: `(user_id, logged_date)`(期間集計)、`(user_id, activity_id)`(活動別集計)

### 3.3 cost_log(任意、コスト積算、最小実装)
| フィールド | 型 | 制約 |
|---|---|---|
| id | uuid | PK |
| user_id | text | NULL |
| provider | text | NOT NULL(例: stripe) |
| metric | text | NOT NULL(例: checkout) |
| count | integer | NOT NULL default 1 |
| created_at | timestamptz | NOT NULL default now() |

## 4. バリデーション + エラーケース
| 対象 | ルール | 備考 |
|---|---|---|
| duration_min | > 0 かつ 15 の倍数(CHECK + アプリ層 Zod) | SEC-002 |
| mood | -2〜+2(CHECK + Zod enum) | |
| name | 1-100 文字 | |
| FK 違反 | activity_id 不正 → 400 | |

## 5. 機能固有 NFR + 連携
- データ規模小(個人、月数百行)→ index は最小限で十分。
- 全クエリ user_id スコープ必須(SEC-001)。
- 被依存: activity / time-entry / review / support(cost_log)。

## 7. スコープ外
- RLS(Neon + Clerk のためアプリ層認可で代替)。
- パーティショニング / シャーディング(規模小)。

## 8. 未決事項
- 現時点で論点なし(2026-05-29)。[論点-001] は本 SPEC で解決(mood smallint -2..+2)。

## 9. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
