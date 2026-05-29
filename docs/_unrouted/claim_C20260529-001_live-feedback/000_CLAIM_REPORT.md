# クレーム調査レポート

**claim id**: C20260529-001
**実施日**: 2026-05-29
**対象**: 複数(design / support / 横断コピー)
**緊急度**: medium(本番 test モード公開直後のライブ確認フィードバック)

## 1. クレーム原文
本番 https://time-budget-two.vercel.app をブラウザ確認中:
1. フォント(丸ゴシック M PLUS Rounded 1c)がところどころレンダリングがおかしい → より一般的な WEB 用フォントに変えたい
2. 日本語表現がおかしい箇所がある → UI 全文を wording で校正したい
3. 「作者を支援」ボタンが UI に配置されていない → 配置したい(Stripe 連携は後で)

## 2. 分解 + 三項照合 + 判定

### イシュー1: フォント
- 期待: 一般的な WEB フォントで安定レンダリング
- 既存仕様: design-system §3 = M PLUS Rounded 1c(concept §12.12 でユーザー選択)
- 現実: M PLUS Rounded 1c が一部レンダリング不良
- **判定: 仕様変更 (revise)** — デザイン方向の再決定。design-system フォントを標準 WEB フォント(Noto Sans JP)へ swap + 適用。

### イシュー2: 日本語コピー
- 期待: 自然な日本語
- 既存仕様: コピーは AI 生成(Wording gate P4.45 は未実行で defer されていた)
- 現実: 一部不自然
- **判定: /flow:wording 案件** — 標準 3 ルートでなくコピー校正。本セッションで UI 全文を自然な日本語に校正。

### イシュー3: 「作者を支援」ボタン未配置
- 期待: 支援導線が UI にある
- 既存仕様: support/001_SPEC §1.1「振り返り画面等の控えめな『作者を支援』導線」= **SPEC に記載あり**
- 現実: SupportButton が UI 未実装(service/handler は実装済だが UI ボタン未配置)
- **判定: バグ/実装漏れ (fix)** — SPEC 記載の UI 要素が未実装。配置する(Stripe checkout 連携は test mode で動作、サインイン UI は後続)。

## 3. ルーティング
1. revise(design-system フォント) → 本セッションで実装
2. wording → 本セッションで UI コピー校正
3. fix(支援ボタン配置) → 本セッションで実装
→ いずれも軽量 UI 変更のため本クレームセッション内で実装 + 再デプロイ。

## 状態: 解決済み (2026-05-29)
- フォント → Noto Sans JP に変更 (revise, design-system §3)
- 日本語コピー → 自然な表現に校正 (wording: 選ぶ/新しい/読み込み/記録/ふりかえり)
- 作者を支援ボタン → ふりかえり画面に配置 (fix, O43 価格明示。Stripe checkout は test mode 動作、サインイン UI は後続)
- 再デプロイで本番反映
