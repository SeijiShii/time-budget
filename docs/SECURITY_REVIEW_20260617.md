<!-- auto-generated-start -->
# 設計レベル脆弱性レビュー — 2026-06-17 新規攻撃面 (incremental)

**レビュー日**: 2026-06-17
**レビュー実施者**: Claude (opus-4-8) + seiji
**対象**: 本セッション (/flow:auto audit drift シューティング) で追加した攻撃面
**入力**: api/account/index.ts, src/features/account/accountService.ts, src/components/Footer.tsx, src/features/review/ShareButton.tsx, src/features/service-info/collect.ts
**観点ソース**: ~/.claude/flow-data/perspectives.md (O23 認可 / O27 レート制限・CSRF / O54 DSR / O25 秘密情報)
**severity-threshold**: medium
**起動**: /flow:secure --scope=feature_account (§3.0c secure 鮮度トリガ: api/ に新 endpoint)

## 1. PJ 性質判定
公開 / 複数ユーザー (匿名ゲスト→Clerk 段階認証) / 有償 (tip-jar) / 個人情報あり (Clerk PII) / AI なし / 国内向け。concept §1 由来 (再判定なし)。

## 2. 脆弱性パターン照合結果

### 2.1 サマリ
- Critical: 0 件 / High: 0 件 / Medium: 0 件 (新規) / Low: 0 / Info: 0
- 法令必須 (O54 DSR): **改善** (履行不能 gap を本セッションで解消)
- 新規 §8 登録: 0 件

### 2.2 詳細

#### [REVIEW-001] DELETE /api/account 認可スコープ (O23, severity=Info=PASS)
- **照合結果**: 対応済み。`requireUserId(req)` で owner (Clerk sub or `x-guest-id` の `guest_` 接頭辞) を解決し、`purgeOwnerData(db, userId)` は `DELETE ... WHERE user_id = $1` で owner-scope を厳格化。
- **検証**: `accountService.test.ts` U8 が「他 owner のデータ非削除」を pglite 実 DB で検証済 (SEC-001 同原則)。トランザクションで原子的、べき等 (U2)。
- **verdict**: PASS (既存 endpoint と同一の owner-scope モデル、横断削除不可)。

#### [REVIEW-002] DELETE /api/account CSRF (O27, severity=Info=PASS)
- **照合結果**: 認可は**ヘッダベース** (`Authorization: Bearer <Clerk token>` or カスタム `x-guest-id`)。Cookie を使わない。
- **不在根拠 (リスクなし根拠)**: クロスオリジン攻撃者は被害者の localStorage の guest-id / Clerk token を読めず、カスタムヘッダは CORS preflight を要する。Cookie 自動送信に依存しないため CSRF で被害者 identity を偽装できない。
- **verdict**: PASS (設計上 CSRF 非露出)。破壊的操作だが UI 側で二段確認 (defense-in-depth)。

#### [REVIEW-003] レート制限 (O27, severity=Medium → 既存 論点-007 でカバー)
- **照合結果**: `/api/account` に専用レート制限なし。ただし削除は**べき等** (2 回目 0 件) で自分のデータのみ対象。他人への悪用は当人の認証情報が必要。
- **対応**: 新規 finding は起こさない。プロジェクト全体のレート制限未実装は既に **[論点-007] [SEC-005] (open Medium, tracked-as-requirement)** で追跡済。本 endpoint も同論点のスコープに含める (tip 同様 冪等で実害限定)。
- **verdict**: 既存 open Medium に包含 (新規論点登録せず)。

#### [REVIEW-004] O54 DSR 履行可能性 (legal_required, severity=改善)
- **照合結果**: 本セッション前は「窓口削除の約束 + ゲスト特定不能 + セルフ削除不在」= 履行不能 (AUDIT Critical)。
- **是正**: (a) in-app セルフサービス削除 (`/settings` → 全データ削除 → `DELETE /api/account`) 実動作、(b) 開示=in-app で自分のデータ閲覧、(c) プラポリに「ゲスト利用時は運営側で個人を特定できないため削除はアプリ内で行う」旨を明記。3 点充足。
- **verdict**: PASS (履行不能 gap 解消)。

#### [REVIEW-005] 周辺 (Footer 外部リンク / ShareButton / service-info summary)
- Footer showcase link: `rel="noopener noreferrer"` 設定済 → tabnabbing 非露出。PASS。
- ShareButton: クライアントのみ、共有内容は公開 URL + 集計サマリ文 (PII 非含)。PASS。
- service-info summary: 固定文字列 (DB 非依存・PII 非含)。PASS。

## 3. §8 未決事項に登録した論点
- なし (新規 Critical/High/Medium 0 件)。レート制限は既存 [論点-007] が継続追跡。

## 4. 次のステップ
- 新規攻撃面に追加対応不要。
- レート制限 (論点-007, open Medium) は release 前の判断事項として継続 (tip + delete とも冪等で実害限定)。
- 実装後コードレビュー (L3) は必要に応じ Anthropic security-review スキルで。
<!-- auto-generated-end -->
