# AI_LOG セッション D20260608_011 — /flow:hub-register

**実行日時**: 2026-06-08 (+09:00)
**コマンド**: /flow:hub-register (time-budget)
**状態**: 完了（登録情報集約 + レディネスチェック、欠落なし）
**含まれる decision**: D20260608-018

## 主要決定サマリ
- 対象判定: service-hub メンバー YES (連発マイクロサービス / public-facing tip-jar)。
- 公開 URL 解決: https://time-budget.givers.work (subdomain + DNS + 200 確定、release §3.2 / promote D016)。services.toml は無し → 解決順 fallback で確定 URL を採用。
- endpoint 実装診断 (O48): 実装あり / 契約 **v2** (schemaVersion=2 + iconUrl) / 共有シークレット保護 (Bearer, 401 fail-safe, /api/health 分離) / MAU 申告あり / favicon drift なし。
- 共有シークレット: .env.production.local に設定済 (presence のみ、実値非掲載)。中央発番値・自己生成していない (CF-20260601-001 準拠)。
- レディネス: **欠落なし**。HUB ダッシュボードへそのまま登録可能。
- ⚠️ cross-repo follow-up: 収益指標 tip_count/tip_total_yen は service-hub 側の表示実装が別途必要 (CF-20260607-002 / O48 notes)。登録ブロッカーではない。
- 出力: docs/service-hub/registration-info.md。実登録は seiji 手動 (Class C、[D20528-001])。
- provenance: 本コマンド (/flow:hub-register) は CF-20260608-007 で新設 (flow-suite commit 18f600f)。

## Decisions
```
- id: D20260608-018
  timestamp: 2026-06-08T15:30:00+09:00
  command: /flow:hub-register
  phase: HUB 登録情報集約
  question: "service-hub ダッシュボード登録情報の集約 + レディネス判定"
  chosen: "全項目充足 (slug/表示名/URL/endpoint v2/iconUrl/secret presence/MAU)、欠落なし"
  chosen_type: auto-recommended
  context: "集約=Class A。実登録は seiji 手動 Class C。tip_total_yen は consumer 側表示実装が cross-repo follow-up (CF-20260607-002)。"
```
