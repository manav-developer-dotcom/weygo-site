import { useState } from "react";

interface FaqItem {
  q: string;
  a: string;
  tag: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    tag: "Fuel & Pricing",
    q: "How is the fuel split calculated?",
    a: "Splits are calculated from road distance, Bengaluru crawl time, and current petrol pricing (₹110.90/L), capped strictly at 1.30× base fuel recovery so nobody profits off a ride.",
  },
  {
    tag: "Eligibility",
    q: "Is weygo only for Presidency University students?",
    a: "No. While Presidency University corridors (like Yelahanka New Town and Rajan Kunte) are core launch routes, weygo is open to verified 18+ campus students and daily city commuters.",
  },
  {
    tag: "Commission",
    q: "Do you take a commission on rides?",
    a: "No. 0% platform commission—riders and seat-sharers settle the capped fuel split directly via UPI or cash.",
  },
  {
    tag: "Scheduling",
    q: "Can I sync my daily timetable or schedule ahead?",
    a: "Yes. Use Schedule Ahead or timetable sync to lock recurring morning and evening commutes along your exact route.",
  },
  {
    tag: "Safety",
    q: "How are riders and pillion partners verified?",
    a: "Every commuter goes through ID and driving-licence checks where applicable, BIS helmet standards on two-wheelers, landmark pickups, and masked contact details until match.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [query, setQuery] = useState("");

  const filtered = FAQ_ITEMS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase()) ||
      item.tag.toLowerCase().includes(query.toLowerCase())
  );

  const navigateHome = (hash = "") => {
    window.history.pushState({}, "", `/${hash}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white">
      <div className="mx-auto max-w-[920px] px-6 pt-28 pb-24">
        <button
          type="button"
          onClick={() => navigateHome()}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-semibold text-white/80 transition hover:border-[#D8FF2A]/60 hover:text-[#D8FF2A]"
        >
          ← Back to weygo
        </button>

        <p className="text-xs font-bold tracking-[0.2em] text-[#D8FF2A] uppercase">
          Help &amp; Rules
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Frequently asked <span className="text-[#D8FF2A]">questions</span>
        </h1>
        <span className="mt-3 block h-[3px] w-16 rounded-full bg-[#D8FF2A]" />

        <div className="mt-8">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fuel split, Presidency University, UPI, safety..."
            className="w-full rounded-2xl border border-white/15 bg-[#111114] px-4 py-3.5 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#D8FF2A]/70"
          />
        </div>

        <div className="mt-6 space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-white/12 bg-[#111114] transition hover:border-[#D8FF2A]/40"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <div>
                    <span className="mr-3 rounded-full border border-[#D8FF2A]/30 bg-[#D8FF2A]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#D8FF2A]">
                      {item.tag}
                    </span>
                    <span className="text-base font-bold text-white sm:text-lg">
                      {item.q}
                    </span>
                  </div>
                  <span className="text-xl font-bold text-[#D8FF2A]">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-white/10 px-6 py-4 text-sm leading-relaxed text-white/75">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#111114] p-6 text-sm text-white/60">
              No matching FAQ entries. Try clearing the search filter.
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#111114] p-6">
          <div>
            <p className="text-sm font-bold text-white">Still have a question?</p>
            <p className="text-xs text-white/60">
              Check live Bengaluru route splits on the main calculator.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateHome("#split")}
            className="rounded-full bg-[#D8FF2A] px-5 py-2.5 text-xs font-extrabold text-black transition hover:brightness-110"
          >
            Open fare estimator →
          </button>
        </div>
      </div>
    </main>
  );
}
