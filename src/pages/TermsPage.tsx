export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-200">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D8FF2A]">Legal</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white">Terms &amp; Conditions</h1>
      <p className="mt-2 text-sm text-zinc-400">Last updated: December 23, 2026</p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-zinc-300">
        <section>
          <h2 className="text-lg font-bold text-white">1. Platform Role (Peer Fuel Cost-Sharing)</h2>
          <p className="mt-2">
            weygo is a non-commercial campus commute coordination tool connecting students and
            commuters heading along the same route. weygo is not a taxi operator, transport
            aggregator, or commercial carrier. All shared rides operate strictly on a private,
            mutual fuel cost-sharing basis without commercial profit.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">2. Eligibility &amp; Safety</h2>
          <p className="mt-2">
            You must be 18 years or older to create an account and verify with a valid College ID
            or Government ID. Riders and pillions on two-wheelers must wear BIS-certified helmets
            and comply with applicable Indian Motor Vehicles Act rules, valid license requirements,
            and local traffic laws.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">3. Subscription Plan</h2>
          <p className="mt-2">
            Access to premium commute-matching features may require an optional ₹49/month
            subscription. All applicable charges are shown clearly prior to checkout with no
            hidden fees. See our Refund &amp; Cancellation Policy for details.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">4. Conduct &amp; Termination</h2>
          <p className="mt-2">
            Users must treat fellow commuters respectfully and may skip or cancel a match at any
            time if it does not feel safe. We reserve the right to suspend accounts that misuse
            the platform for commercial solicitation or violate safety rules.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">5. Governing Law</h2>
          <p className="mt-2">
            These Terms are governed by the laws of India, with exclusive jurisdiction in the
            courts of Bengaluru, Karnataka.
          </p>
        </section>
      </div>
    </main>
  );
}
