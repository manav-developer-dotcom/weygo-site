import SubpageHeader from "../components/SubpageHeader";
import { useState } from "react";

const PWA_URL = "https://weygo-pu.netlify.app";


const FAQS = [
  {
    category: "Fuel & Pricing",
    q: "How is the fuel split calculated?",
    a: "Splits are calculated from road distance, Bengaluru crawl time, and current petrol pricing (₹110.90/L), split strictly at actual fuel cost (zero markup) so nobody profits off a ride.",
  },
  {
    category: "Campus & Routes",
    q: "Which areas and campuses does weygo cover right now?",
    a: "Routes focus on Presidency University, Rajan Kunte, Yelahanka New Town, Hebbal Flyover, and Jakkur — matching daily morning arrivals and evening return timings.",
  },
  {
    category: "Fuel & Pricing",
    q: "Is there surge pricing during rain or exam week?",
    a: "No. Weygo is strictly peer-to-peer fuel sharing with a strict actual fuel-cost cap, so prices stay predictable even during traffic or bad weather.",
  },
  {
    category: "Safety",
    q: "How are riders and passengers verified?",
    a: "Both sides review campus profile details and manually approve every match before pickup. For two-wheeler rides, BIS-certified helmets are strongly encouraged for both rider and pillion.",
  },
  {
    category: "Payments",
    q: "How do I settle my split share?",
    a: "You see the exact capped contribution before confirming. Meet at the agreed public landmark, ride together, and settle directly via UPI or cash.",
  },
  {
    category: "App & Access",
    q: "Do I need to install an app from the Play Store?",
    a: "No. Open the Weygo web app PWA directly at weygo-pu.netlify.app on Android or iOS — you can also add it to your home screen for one-tap access.",
  },
];

export default function FaqPage() {
  const [query, setQuery] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = FAQS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#D8FF2A] selection:text-black">
      <SubpageHeader activePath="/faq" />

      <main className="mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 weygo-page-enter">
        <div>
          <span className="inline-flex items-center rounded-full border border-[#D8FF2A]/35 bg-[#D8FF2A]/10 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#D8FF2A]">
            HELP &amp; RULES
          </span>
          <h1 className="mt-5 text-4xl font-black leading-[1.06] tracking-tight sm:text-5xl">
            Frequently asked{" "}
            <span className="text-[#D8FF2A]">questions</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70">
            Everything about Bengaluru fuel-split math, campus routes, UPI settlement, and rider safety.
          </p>
        </div>

        <div className="mt-8">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fuel split, Presidency University, UPI, safety..."
            className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3.5 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#D8FF2A]/50"
          />
        </div>

        <div className="mt-8 space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center text-sm text-white/60">
              No matching questions found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] transition hover:border-[#D8FF2A]/35"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full border border-[#D8FF2A]/30 bg-[#D8FF2A]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#D8FF2A]">
                        {item.category}
                      </span>
                      <span className="text-base font-bold text-white">
                        {item.q}
                      </span>
                    </div>
                    <span className="shrink-0 text-xl font-bold text-[#D8FF2A]">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-white/75 sm:px-6">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#D8FF2A]/30 bg-[#D8FF2A]/10 p-7 sm:p-9">
          <div>
            <h2 className="text-xl font-bold text-white">Still have a question?</h2>
            <p className="mt-1 text-sm text-white/75">
              Jump straight into the Weygo web app PWA to check live routes and splits.
            </p>
          </div>
          <a
            href={PWA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#D8FF2A] px-6 py-3 text-sm font-bold text-black hover:brightness-95"
          >
            Open Weygo PWA →
          </a>
        </div>
      </main>
    </div>
  );
}
