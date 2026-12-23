import SubpageHeader from "../components/SubpageHeader";

const PWA_URL = "https://weygo-pu.netlify.app";


const PILLARS = [
  {
    title: "Manual peer approval",
    desc: "Nothing is auto-assigned. Both rider and passenger review each other's campus details and explicitly accept before a ride is locked.",
  },
  {
    title: "Recognizable pickup hubs",
    desc: "Rides center around public, well-lit junctions like Yelahanka New Town, Hebbal Flyover, and Rajan Kunte Circle — never random alleys.",
  },
  {
    title: "Actual fuel-split cap (1.0x)",
    desc: "Built-in fuel-split limits prevent commercial gig-style behavior and keep every trip grounded in respectful student fuel sharing.",
  },
  {
    title: "Helmet-first culture",
    desc: "For two-wheeler rides, riders and pillions are strongly encouraged to carry and wear helmets on every trip.",
  },
];

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#D8FF2A] selection:text-black">
      <SubpageHeader activePath="/safety" />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 weygo-page-enter">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full border border-[#D8FF2A]/35 bg-[#D8FF2A]/10 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#D8FF2A]">
              SAFETY & TRUST
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.06] tracking-tight sm:text-5xl">
              Built for campus trust,{" "}
              <span className="text-[#D8FF2A]">by design.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
              Sharing a daily commute with peers from your own university should feel calm,
              predictable, and completely in your control.
            </p>
            <div className="mt-8">
              <a
                href={PWA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#D8FF2A] px-6 py-3 text-sm font-bold text-black hover:brightness-95"
              >
                Enter Weygo PWA →
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-white/10">
              <img
                src="/images/carpool-group.jpg"
                alt="Group of college students commuting safely together"
                className="h-[320px] w-full object-cover sm:h-[360px]"
              />
            </div>
          </div>
        </div>

        <section className="mt-12 grid gap-5 sm:grid-cols-2">
          {PILLARS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-white/[0.025] p-7 transition hover:border-[#D8FF2A]/40"
            >
              <div className="h-2.5 w-2.5 rounded-full bg-[#D8FF2A]" />
              <h2 className="mt-4 text-xl font-bold">{item.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-white/70">
                {item.desc}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-10 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-7 sm:p-9">
          <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#D8FF2A]">
            Quick safety checklist before every ride
          </h3>
          <ul className="mt-5 grid gap-3 text-sm text-white/80 sm:grid-cols-3">
            <li className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D8FF2A]" />
              <span>Confirm the pickup landmark and departure time in advance.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D8FF2A]" />
              <span>Share your ride schedule with a friend or roommate.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D8FF2A]" />
              <span>Skip or cancel anytime if a match does not feel right.</span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
