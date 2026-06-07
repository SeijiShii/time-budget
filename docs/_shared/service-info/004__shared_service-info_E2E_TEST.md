# _shared/service-info E2E テスト計画（HTTP 統合）

> **入力**: `./001__shared_service-info_SPEC.md`
> **最終更新**: 2026-06-08
> **種別**: cross-cutting だが HTTP で直接叩けるため統合テストを生成（UI ジャーニーは無し）。

---

## 1. 統合ジャーニー（HTTP）

| シナリオ ID | 前提 | 操作 | 期待結果 |
|---|---|---|---|
| SI-S1 (happy) | dev server 起動 + `HUB_SERVICE_INFO_SECRET` 設定 + seed データ | `GET /api/hub/service-info` + `Authorization: Bearer <secret>` | 200 / `schemaVersion=2` / `service='time-budget'` / `metrics[]` に mau,tip_total_yen 等 / `iconUrl` 有 |
| SI-S2 (authz) | dev server 起動 | secret 無しで GET | 401 `{error:'unauthorized'}` |
| SI-S3 (authz) | dev server 起動 | 誤った secret で GET | 401 |
| SI-S4 (method) | dev server 起動 | `POST /api/hub/service-info` | 405 or 404（GET 専用） |
| SI-S5 (PII) | dev server 起動 + secret | happy レスポンス本文を検査 | user_id / メール / token を**含まない**（集計値のみ） |
| SI-S6 (schema) | 同上 | レスポンスを型 validate | `ServiceInfo` 形に適合（必須キー揃う、metrics は {key,value} 配列） |

## 2. 環境要件
| 項目 | 要件 |
|---|---|
| 実行方式 | ローカル dev server に HTTP リクエスト（Playwright request / fetch、Class A・no-key） |
| ブラウザ | 不要（API テスト） |
| 認証 | テスト用 `HUB_SERVICE_INFO_SECRET` を dev env に設定 |
| DB | test Neon ブランチ or seed 投入済 dev DB |

## 3. データセットアップ
### 3.1 Seed
- 既知の activities / time_entries / cost_log(tip:*) を投入して metric 値を予測可能に。
### 3.2 Cleanup
- seed したレコードを削除（user_id スコープ）。

## 4. タグ別追加シナリオ
- analytics: 数値の妥当性（負値が出ない / tip_total_yen = tip_count×100）。

## 5. レイアウト・ビジュアル検証
該当なし（UI 無し）。

## 6. 期待 KPI
| 指標 | 目標 |
|---|---|
| シナリオ成功率 | 100% |
| 認証バイパス | 0（401 が確実に返る） |
| PII 漏えい | 0 |

## 7. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成 | /flow:feature |
