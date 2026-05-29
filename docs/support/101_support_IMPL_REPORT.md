# 実装レポート: support

## 実装日時
2026-05-29 (JST)

## モード
feature

## 変更一覧
- api/support/{checkout,webhook}.ts + supportService + StripePaymentProvider(injectable)+ paymentProvider interface

## 計画からの差分
- spec-review 反映済(R1-R5)。可視化は CSS バー採用(Recharts は保留)。

## テスト
- supportService.test 6(checkout/ゲスト弾き/webhook署名 SEC-005/冪等) / 全 75 unit-integration + 6 E2E green / vite build green
