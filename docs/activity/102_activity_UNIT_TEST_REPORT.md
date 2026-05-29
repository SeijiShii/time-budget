# 単体テストレポート: activity

## 実施日時
2026-05-29 (JST) / Node 22 + Vitest 2.1(component=happy-dom, db=pglite)

## テスト結果
activityService.test.ts 6 件(create/list/rename/archive/SEC-001/バリデーション)

## サマリー
すべて green。SEC-001(owner-check)/ SEC-002(Zod)/ SEC-005(webhook 署名)を実検証。
