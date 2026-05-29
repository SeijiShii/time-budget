# 実装レポート: legal

## 実装日時
2026-05-29 (JST)

## モード
feature

## 変更一覧
- features/legal/{LegalLayout,pages}.tsx(privacy/terms/特商法)+ Footer(O55 常設導線)

## 計画からの差分
- spec-review 反映済(R1-R5)。可視化は CSS バー採用(Recharts は保留)。

## テスト
- E2E: 法務 O55 導線 + O43 価格明示(record/review-legal.spec) / 全 75 unit-integration + 6 E2E green / vite build green
