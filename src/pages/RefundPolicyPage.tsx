export default function RefundPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-200">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D8FF2A]">Legal</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white">Refund &amp; Cancellation Policy</h1>
      <p className="mt-2 text-sm text-zinc-400">Last updated: December 23, 2026</p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-zinc-300">
        <section>
          <h2 className="text-lg font-bold text-white">1. Subscription Cancellation</h2>
          <p className="mt-2">
            You may cancel your ₹49/month weygo subscription at any time from your account
            settings in the app before your next billing date. Cancellation stops future recurring
            charges immediately, and your access remains active through the end of the current
            paid period.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">2. Refunds for Partial Months</h2>
          <p className="mt-2">
            Because the subscription is priced monthly at ₹49, partial-month usage is generally
            non-refundable once a billing cycle starts. However, if you were charged due to a
            technical error, duplicate payment, or unauthorized transaction, you are eligible for
            a full refund.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">3. Refund Processing Timeline</h2>
          <p className="mt-2">
            Approved refunds are initiated to your original payment method (UPI, card, or bank
            account) within 5–7 business days.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">4. Billing Support</h2>
          <p className="mt-2">
            To request a refund or report a billing issue, email{" "}
            <strong className="text-white">support@goweygo.com</strong> with your registered phone
            number/email and payment reference ID.
          </p>
        </section>
      </div>
    </main>
  );
}
