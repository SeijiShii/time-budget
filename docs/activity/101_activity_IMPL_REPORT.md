# 実装レポート: activity

## 実装日時
2026-05-29 (JST)

## モード
feature

## 変更一覧
- api/activities/{index,[id]}.ts(GET stats/POST/PATCH)+ activityService(db-injected)+ ActivityList/Card は HomePage に統合 + useActivities

## 計画からの差分
- spec-review 反映済(R1-R5)。可視化は CSS バー採用(Recharts は保留)。

## テスト
- activityService.test.ts 6 件(create/list/rename/archive/SEC-001/バリデーション) / 全 75 unit-integration + 6 E2E green / vite build green
