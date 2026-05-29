<!-- auto-generated-start -->
# 設計レベル脆弱性レビュー — 時間の家計簿(プロダクト全体)

**レビュー日**: 2026-05-29
**レビュー実施者**: Claude (Opus 4.8) + seiji
**対象**: プロダクト全体(concept スコープ)
**入力**: docs/concept.md (§1.3 / §3 / §4 / §5 / §6 / §9)
**観点ソース**: ~/.claude/flow-data/perspectives.md (O23-O28)
**severity-threshold**: medium
**phase**: design (L1 のみ。L2 pre-impl / L4 deps は実装フェーズで実施)

## 1. PJ 性質判定
- 複数ユーザー(各ユーザーは自分の記録のみ、Clerk アカウント)
- 公開(public-facing、tip-jar 流入)
- 有償(tip-jar 作者支援)
- 個人情報扱いあり(Clerk PII + 時間記録 = 行動データ)
- AI 利用なし
- 国内向け

## 2. 脆弱性パターン照合結果

### 2.1 サマリ
- Critical: 0 件
- High: 3 件(SEC-001 / SEC-002 / SEC-003)→ concept §3 NFR に accepted-as-requirement
- Medium: 2 件(SEC-004 / SEC-005)
- Low / Info: 0 件
- 法令必須: 1 件(SEC-003 O26、部分対応 → High)

### 2.2 詳細(severity 降順)

#### [SEC-001] 認可漏れ (O23_authorization_check, severity=High)
- **照合結果**: 部分対応(§3 NFR に「記録は本人のみ参照可(認可必須)」明示)
- **不在根拠**: 全 API endpoint × リソースの owner-check(`user_id = auth.uid()`)が設計レベルで未詳細
- **PJ 性質との関連**: require=複数ユーザー(他人の時間記録が見える = Critical 級リスク)
- **推奨対策**: 全 API(`/api/activities`, `/api/entries`, `/api/review`)で Clerk userId による所有者チェックを必須化。Neon クエリは常に `WHERE user_id = :clerkUserId`。
- **route**: accepted-as-requirement(concept §3 NFR に追記)
- **§8 論点**: [論点-003]

#### [SEC-002] 入力検証 (O24_input_validation, severity=High)
- **照合結果**: 未対応(concept に入力検証スキーマの明示なし)
- **不在根拠**: API 入力(活動名 / 時間 / ムード / 日付)のバリデーション方針が未設計
- **PJ 性質との関連**: require=公開
- **推奨対策**: 全 API 入力を Zod スキーマで検証。活動名は長さ制限 + XSS 対策(表示時エスケープ、`dangerouslySetInnerHTML` 禁止)。duration_min は 15 の倍数 + 範囲制限。mood は enum 値のみ許可。
- **route**: accepted-as-requirement
- **§8 論点**: [論点-004]

#### [SEC-003] 個人情報のログ漏洩 (O26_pii_logging, severity=High, legal_required)
- **照合結果**: 部分対応(§3 NFR に「フィードバック/分析送信前に PII scrub」言及)
- **不在根拠**: Sentry への送信時の PII マスク機構(`beforeSend`)、ログ/アナリティクスへの PII 非混入が未詳細
- **PJ 性質との関連**: require=公開 + 個人情報扱い。**legal_required=true**(個人情報保護法、漏洩扱いの可能性)
- **推奨対策**: Sentry `beforeSend` で email / userId / 活動名(自由記述で PII を含みうる)をマスク。Vercel Web Analytics は cookieless で個人特定 ID を扱わない(設計済)。エラーメッセージに DB 内容を含めない。
- **route**: accepted-as-requirement(legal_required のため §3 NFR に明記必須)
- **§8 論点**: [論点-005]

#### [SEC-004] 秘密情報の管理 (O25_secrets_management, severity=Medium)
- **照合結果**: 概ね対応(§4.5.3 `.env.local`/`.env.example`、§10.7 `.gitignore`、本セッションで `.gitignore` に `.env*` 追加済み)
- **残課題**: Clerk/Stripe の Secret Key を `VITE_` プレフィックスに置かない(クライアントバンドルに含まれ公開される)。Publishable Key のみ `VITE_`。
- **推奨対策**: §3 NFR に「`VITE_` プレフィックスには公開可能キーのみ。Secret Key はサーバー(Vercel Functions)側 env のみ」を明記。ビルド成果物の secret grep を release 前に実施。
- **route**: accepted-as-requirement(NFR 注記)/ status=open(Medium)

#### [SEC-005] レート制限 / 公開エンドポイント認可スコープ (O27_rate_limit_scope, severity=Medium)
- **照合結果**: 未対応
- **不在根拠**: 公開エンドポイント(tip-jar checkout 作成 / Stripe webhook)のレート制限が未設計
- **PJ 性質との関連**: require=公開。AI 不使用のためコスト爆発リスクは低いが、checkout 乱用 / webhook 偽装の余地。
- **推奨対策**: Stripe Webhook は署名検証必須(設計済の方針)。checkout 作成は認証ユーザーのみ + 軽いレート制限(Vercel Edge / Upstash 任意)。データ API は Clerk 認証で保護されるため公開エンドポイントは最小限。
- **route**: status=open(Medium、実装フェーズで判断)

## 3. §8 未決事項に登録した論点

| 論点 ID | severity | title | status |
|---|---|---|---|
| [論点-003] | High | SEC-001 認可漏れ(owner-check) | accepted-as-requirement |
| [論点-004] | High | SEC-002 入力検証(Zod) | accepted-as-requirement |
| [論点-005] | High | SEC-003 PII ログ漏洩(Sentry beforeSend、legal) | accepted-as-requirement |
| [論点-006] | Medium | SEC-004 秘密情報(VITE_ プレフィックス) | open |
| [論点-007] | Medium | SEC-005 レート制限 / webhook 署名検証 | open |

## 4. 次のステップ
- High 3 件は concept §3 NFR にセキュリティ要件として追記済(accepted-as-requirement)→ feature SPEC 設計時に各機能へ展開
- L2 実装前チェックリスト: 各 feature 設計後に `/flow:secure --phase=pre-impl`
- L4 依存スキャン: 実装後(lockfile 生成後)に `/flow:secure --phase=deps`
- L3 コードレビュー: 実装後に `security-review` スキル
<!-- auto-generated-end -->
