# _shared/service-info 変更仕様書 (契約 v3 `summary` 追従)

> **改修種別**: 機能拡張 (契約フィールド追加)
> **issue / slug**: audit048 / v3-summary
> **基準 SPEC**: `../001__shared_service-info_SPEC.md`
> **最終更新**: 2026-06-17
> **タグ**: feature, analytics (集計値projection, PII 非含)

## 1. 変更概要

service-hub が pull する service-info 契約の SoT が v3 に進み、showcase (givers.work) のサービス一覧で使う短文紹介フィールド `summary` を要求するようになった (O48, CF-20260610-004)。producer (`collect.ts`) は v2 のまま (`schemaVersion:2`、`summary` 不在) で drift。本改修で `ServiceInfo` 型と `collectServiceInfo` 返り値に `summary` を追加し `schemaVersion` を 3 に更新する。

## 2. 変更前 vs 変更後

### 2.1 入出力変更
| 対象 | 変更前 | 変更後 | 互換性 |
|---|---|---|---|
| `ServiceInfo.schemaVersion` | リテラル `2` | リテラル `3` | consumer (hub) は version 別に解釈、v3 は v2 上位互換 (追加のみ) |
| `ServiceInfo.summary` | なし | `summary: string` (~120字, 自己申告, O38 一般向け) | 追加フィールド |
| `/api/hub/service-info` レスポンス body | summary なし | summary 含む | 追加のみ (既存フィールド不変) |

### 2.2 データモデル変更
| エンティティ | 変更内容 | マイグレーション要否 |
|---|---|---|
| (なし) | summary はビルド定数 (DB 非依存)、集計クエリ追加なし | 不要 |

## 3. 影響範囲

| 対象 | 影響度 | 説明 |
|---|---|---|
| 横断 _shared/service-info (collect.ts) | 高 | 型 + 返り値に summary、schemaVersion 3 |
| route.ts (handleHubServiceInfo) | 低 | collect の返り値をそのまま返すため自動追従 |
| 既存テスト (collect.test / route.test) | 中 | `schemaVersion` 2→3 のアサーション修正 + summary 検証追加 |
| consumer (service-hub) | 低 | 追加フィールド、上位互換 |

## 4. 後方互換性
- **互換維持**: ✅ (フィールド追加のみ、既存フィールド不変。consumer は schemaVersion で分岐し未知フィールドは無視/利用)。
- 非互換変更なし。

## 5. ロールバック方針
- **コード revert で戻せる**: ✅ (型 + 定数 + 返り値。DDL なし)。
- DB ロールバック: 無 (DB 非依存)。

## 6. リリース戦略
- **方式**: 一括 (フラグ不要)。次回デプロイで反映。

## 7. 詳細仕様 (新仕様)

### 7.1 summary の値
- ビルド定数 `SERVICE_SUMMARY` (collect.ts) として持つ。
- 内容 (concept §1 主要 UC から、O38 一般向け、~120字):
  > 「やったこと・かかった時間・そのときの気分を記録して、活動ごとに何にどれだけ時間を使い、どんな気分だったかをふりかえれる、時間の家計簿アプリ。」
- 技術用語 NG (O38)。schemaVersion / DB / API 等の語を含めない。

### 7.2 型
```ts
export interface ServiceInfo {
  schemaVersion: 3;
  service: "time-budget";
  summary: string;   // 追加
  status: "ok" | "degraded" | "down";
  version?: string;
  iconUrl?: string;
  metrics: Metric[];
  generatedAt: string;
  extra?: Record<string, unknown>;
}
```

### 7.3 NFR + 連携
- PII 非含は維持 (summary は固定文、集計値なし)。
- キャッシュ (route TTL) は summary 込みでそのままキャッシュ。

## 8. タグ別追加項目
- **analytics**: summary は集計値ではなく固定紹介文。metrics[] に影響なし。

## 9. 未決事項
- 現時点で論点なし (2026-06-17)。summary 文言は O38 準拠で auto-pick (Drift あれば wording で調整)。

## 10. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-17 | 初版作成 (AUDIT High O48 drift 是正) | /flow:revise |
