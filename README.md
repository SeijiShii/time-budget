# 時間の家計簿

何に時間を使ったかを「やったこと」単位で記録し、その時のムード(とても良い〜とても残念の5段階)も併せて残して、活動別に「どれだけ時間を充てたか」と「それは良い時間だったか」を後から振り返れるアプリ。

## 概要

お金の家計簿のように**時間**をレビューするセルフトラッキングアプリ。15分単位で「やったこと」の時間とムードを記録し、活動別の時間総計とムード平均で「良い時間 / 残念な時間」を可視化する。完全無料 + tip-jar(作者支援)。競争・射幸心・中毒性を狙わない設計。

## 主要機能

- **活動(やったこと)記録**: 活動マスタの作成・選択、ムード5段階
- **時間入力**: 15分単位、開始/終了/経過の2項目から残り1つを自動算出
- **振り返り**: 活動別の時間総計・ムード平均を期間フィルタ + グラフで
- **作者支援**: tip-jar(任意、100円)

## 技術スタック

- フロント: Vite + React + TypeScript + shadcn/ui + Tailwind + TanStack Query + Recharts
- バック: Vercel Functions(サーバーレス)
- DB: Neon (Postgres) + Drizzle ORM
- 認証: Clerk(匿名ゲスト → 段階的認証)
- 決済: Stripe(tip-jar)
- 監視 / 計測: Sentry / Vercel Web Analytics(cookieless)

## Getting Started (Local Development)

### 前提条件
- Node.js(nvm 等で管理)
- `.env.local` の準備(`.env.example` をコピーして実値を埋める。詳細は [PREREQUISITES.md](./docs/PREREQUISITES.md))

### 起動
```bash
./scripts/dev.sh    # Vite + vercel dev 並列起動(実装フェーズで生成)
```

### よく使うコマンド
| 用途 | コマンド |
|---|---|
| dev サーバー起動 | `./scripts/dev.sh` |
| DB マイグレーション | `npm run db:migrate` |
| 型チェック | `npm run typecheck` |
| ユニットテスト | `npm run test` |

## 開発状態

MVP(企画完了 → 設計着手)

## 設計ドキュメント

- [全体概念・要件・設計](./docs/concept.md) — プロジェクト中央書類
- [開発シナリオ](./docs/SCENARIO.md) — next-step 判断用
- [機能フォルダ INDEX](./docs/INDEX.md)
- [AI 用エントリポイント](./docs/DOC_MAP.md)
- [実装前準備チェックリスト](./docs/PREREQUISITES.md)

## ライセンス

All Rights Reserved(個人プロジェクト)
