import { LegalLayout } from "./LegalLayout";

const H2 = ({ children }: { children: string }) => (
  <h2 className="text-lg font-bold mt-6">{children}</h2>
);

export function PrivacyPage() {
  return (
    <LegalLayout title="プライバシーポリシー">
      <p>
        「時間の家計簿」(以下、本サービス)におけるユーザーの個人情報の取り扱いについて定めます。
      </p>
      <H2>取得する情報</H2>
      <p>
        認証情報(メールアドレス等、Clerk
        経由)、記録した活動・時間・気分などのデータ。
      </p>
      <H2>利用目的</H2>
      <p>記録の保存・表示・振り返り機能の提供、サービス改善のため。</p>
      <H2>第三者提供</H2>
      <p>
        法令に基づく場合を除き、本人の同意なく第三者へ提供しません。データの売買は行いません。
      </p>
      <H2>外部サービス</H2>
      <p>
        認証に Clerk、データ保存に Neon、エラー監視に
        Sentry(個人情報はマスクして送信)、アクセス計測に Vercel Web
        Analytics(Cookie 不使用)を利用します。
      </p>
      <H2>開示・訂正・削除</H2>
      <p>
        記録した活動・時間・気分などのデータは、いつでもアプリ内(設定 →
        「全データを削除」)でご自身で削除できます。ゲスト(サインインなし)でご利用の場合、運営側ではあなたを個人として特定できないため、削除はこのアプリ内のセルフサービスで行っていただく形になります。
      </p>
      <p>
        サインイン済みのデータの開示・訂正については、お問い合わせください。
      </p>
      <p className="text-sm text-[var(--color-ink-muted)]">
        最終更新: 2026-05-29
      </p>
    </LegalLayout>
  );
}

export function TermsPage() {
  return (
    <LegalLayout title="利用規約">
      <p>本規約は、本サービスの利用条件を定めるものです。</p>
      <H2>サービス内容</H2>
      <p>
        本サービスは時間とムードの記録・振り返りを提供します。基本機能は無料で利用できます。
      </p>
      <H2>禁止事項</H2>
      <p>法令違反、他者への迷惑行為、本サービスの運営妨害を禁止します。</p>
      <H2>免責</H2>
      <p>
        本サービスは現状有姿で提供され、データの保全・可用性を完全には保証しません。重要なデータはエクスポート機能等でお手元に保管してください。
      </p>
      <H2>作者支援(任意)</H2>
      <p>
        本サービスを気に入った場合、任意で作者を支援(100円)できます。支援は任意であり、支援の有無で機能差はありません。
      </p>
      <p className="text-sm text-[var(--color-ink-muted)]">
        最終更新: 2026-05-29
      </p>
    </LegalLayout>
  );
}

export function CommercialTransactionsPage() {
  return (
    <LegalLayout title="特定商取引法に基づく表記">
      {/* [論点-008] tip-jar 公開前(release)に事業者情報を確定 */}
      <table className="w-full text-sm">
        <tbody className="[&_th]:py-2 [&_th]:pr-4 [&_th]:text-left [&_th]:align-top [&_th]:font-bold [&_td]:py-2">
          <tr>
            <th>販売事業者</th>
            <td>(release 前に確定)</td>
          </tr>
          <tr>
            <th>運営責任者</th>
            <td>(release 前に確定)</td>
          </tr>
          <tr>
            <th>所在地・連絡先</th>
            <td>請求があれば遅滞なく開示します(個人事業主のため)。</td>
          </tr>
          <tr>
            <th>対価</th>
            <td>作者支援 100円(税込)。デジタル役務(任意の支援)。</td>
          </tr>
          <tr>
            <th>支払方法・時期</th>
            <td>クレジットカード(Stripe)、支援手続き時に即時。</td>
          </tr>
          <tr>
            <th>提供時期</th>
            <td>本サービスは支援の有無にかかわらず無料で提供されます。</td>
          </tr>
          <tr>
            <th>返品・キャンセル</th>
            <td>支援(寄付的性質)のため、原則として返金は致しかねます。</td>
          </tr>
        </tbody>
      </table>
      <p className="text-sm text-[var(--color-ink-muted)]">
        最終更新: 2026-05-29
      </p>
    </LegalLayout>
  );
}
