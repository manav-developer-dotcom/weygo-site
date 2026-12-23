export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-200">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D8FF2A]">Legal</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white">Privacy Policy</h1>
      <p className="mt-2 text-sm text-zinc-400">Last updated: December 23, 2026</p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-zinc-300">
        <section>
          <h2 className="text-lg font-bold text-white">1. Data We Collect (DPDP Act Minimization)</h2>
          <p className="mt-2">
            weygo collects only the minimum personal data needed to coordinate peer-to-peer campus
            commutes: your name, college email or phone number, optional College/Government ID
            verification status (18+), and the pickup/drop route you choose to share. We do not
            sell your personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">2. Cookies &amp; Local Storage</h2>
          <p className="mt-2">
            This marketing website (<span className="text-white">goweygo.netlify.app</span>) does
            not use third-party advertising cookies, Google Analytics, or tracking pixels. Only
            essential browser storage may be used inside the weygo web app to keep you signed in
            and remember your route preferences.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">3. Your Rights Under the DPDP Act, 2023</h2>
          <p className="mt-2">
            You may request access to, correction of, or deletion of your personal data at any
            time, and you may withdraw consent for data processing inside the app or by emailing
            us. Account deletion permanently removes your profile and active route data.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-white">4. Grievance Officer</h2>
          <p className="mt-2">
            In accordance with the Information Technology Act, 2000 and the Digital Personal Data
            Protection Act, 2023, contact our Grievance Officer for any privacy concerns or data
            requests:
          </p>
          <ul className="mt-2 space-y-1 text-zinc-300">
            <li><strong className="text-white">Name:</strong> Manav B Dutta (Founder &amp; Grievance Officer)</li>
            <li><strong className="text-white">Entity:</strong> weygo, Yelahanka, Bengaluru, Karnataka, India</li>
            <li><strong className="text-white">Email:</strong> support@goweygo.in</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
