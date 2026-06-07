# _shared/service-info 単体テスト計画

> **入力**: `./001__shared_service-info_SPEC.md`, `./002__shared_service-info_PLAN.md`
> **最終更新**: 2026-06-08

---

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待出力 |
|---|---|---|---|
| U1 | collectServiceInfo | seed: 2 activities, 3 entries(2 distinct user, 1 件 24h内), 2 tips | mau=2, total_activities=2, total_entries=3, entries_24h=1, tip_count=2, tip_total_yen=200, status='ok' |
| U2 | collectServiceInfo | 空 DB | 全 metric=0, status='ok' |
| U3 | collectServiceInfo | schemaVersion/service/iconUrl/version 固定 | schemaVersion=2, service='time-budget', iconUrl='https://time-budget.givers.work/favicon.svg', version=package version |
| U4 | collectServiceInfo | now 注入 | generatedAt = 注入時刻の ISO |
| U5 | handleHubServiceInfo | secret 一致 + GET + 正パス | 200, body=ServiceInfo |
| U6 | handleHubServiceInfo | キャッシュ TTL 内に2回呼ぶ | collect は1回のみ実行（2回目はキャッシュ）。__resetServiceInfoCache でリセット可 |

### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待振る舞い |
|---|---|---|---|
| U7 | handleHubServiceInfo | Authorization 欠落 | 401 `{error:'unauthorized'}` |
| U8 | handleHubServiceInfo | secret 不一致 | 401 |
| U9 | handleHubServiceInfo | `expectedSecret` (env) 未設定 | 401（fail-safe、設定漏れで全公開しない） |
| U10 | handleHubServiceInfo | method=POST | null（呼び出し側で次分岐 → 405/404） |
| U11 | handleHubServiceInfo | path 不一致 | null |
| U12 | collectServiceInfo | 一部集計が throw（mock で reject） | catch して 0 埋め + status='degraded'（部分劣化）|

### 1.3 境界値
| ID | 対象 | 境界 | 期待振る舞い |
|---|---|---|---|
| U13 | mau | 30日 window 境界（ちょうど30日前/直後） | window 内のみカウント（now 注入で決定的に） |
| U14 | entries_24h | 24h 境界 | 24h 内のみカウント |
| U15 | tip 集計 | `metric='tip:evt_x'` と `metric='other'` 混在 | tip:* のみカウント |
| U16 | レスポンス | PII 非含検証 | body 文字列に user_id / メール / token 等が含まれない |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| db | 実 db フィクスチャ（test Neon ブランチ）or drizzle mock | 集計 SQL の正しさ検証。既存 `aggregateByActivity.test.ts` の流儀に合わせる |
| 時刻（now） | 固定値注入（`now?: () => number` / `now?: Date`） | mau/entries_24h/generatedAt の決定性 |
| env secret | テストで `expectedSecret` を引数注入 | process.env を触らず純粋関数として検証 |
| collect（route テスト時） | spy/mock | キャッシュ呼び出し回数の検証 |

## 3. カバレッジ目標
| 種別 | 目標 | 根拠 |
|---|---|---|
| 行 | 80% | concept 継承 |
| 分岐 | 70% | concept 継承（401 分岐 / degraded 分岐を必ず通す） |

## 4. 既存ユーティリティ依存
- `db/schema`（activities / timeEntries / costLog）
- 既存テスト流儀: `db/queries/aggregateByActivity.test.ts`, `src/features/support/supportService.test.ts`

## 5. テスト実行環境
- フレームワーク: Vitest（concept §4.3）
- 並列実行: ✅
- 実行: テストランナーで `service-info` 配下を対象

## 6. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成 | /flow:feature |
