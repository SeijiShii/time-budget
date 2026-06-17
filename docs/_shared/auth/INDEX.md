# _shared/auth ドキュメントインデックス

**最終更新**: 2026-05-29 13:30
**生成元**: /flow:concept (初期化)

<!-- auto-generated-start -->

## 機能概要 (詳細は README.md)
認証・認可基盤(Clerk + 匿名ゲスト + 段階的認証 + データ引き継ぎ)

## ファイル一覧(番号順)
| 番号 | ファイル | 種別 | 状態 | 最終更新 | 短い説明 |
|---|---|---|---|---|---|
| 001 | 001__shared_auth_SPEC.md | SPEC | 設計済 | 2026-05-29 | 認証認可基盤 |
| 002 | 002__shared_auth_PLAN.md | PLAN | 設計済 | 2026-05-29 | 実装計画 |
| 003 | 003__shared_auth_UNIT_TEST.md | UNIT_TEST | 設計済 | 2026-05-29 | 単体テスト計画 |

## サブフォルダ(改修・バグ修正・クレーム判定履歴)
| パス | 種別 | issue/slug | 状態 | 概要 | INDEX |
|---|---|---|---|---|---|
| fix_C20260617-001_20260617_neon-http-transaction/ | fix | C20260617-001 | 修正完了→本番反映 | neon-http transaction 非対応で削除/linkGuest 失敗 → 逐次クエリ化 | [INDEX](fix_C20260617-001_20260617_neon-http-transaction/) |
| claim_C20260617-002_20260617_google-signin/ | claim | C20260617-002 | 判定完了→revise | Google サインインなし = サインイン UI 未実装 (仕様検討漏れ) | [INDEX](claim_C20260617-002_20260617_google-signin/INDEX.md) |
| revise_C20260617-002_20260617_google-signin/ | revise | C20260617-002 | 設計完了→実装待ち | サインイン/アップグレード UI 実装 (Clerk + Google) | [INDEX](revise_C20260617-002_20260617_google-signin/INDEX.md) |

## 関連
- 親 concept: `../concept.md` §1.3.2 _shared/auth 行

## 機能性質タグ
- cross-cutting, auth-required

<!-- auto-generated-end -->

<!-- user-edit-start -->
<!-- user-edit-end -->
