import SubpageHeader from "../components/SubpageHeader";

const PWA_URL = "https://weygo-pu.netlify.app";


const STEPS = [
  {
    num: "01",
    title: "Post or pick your route",
    tag: "30 seconds",
    desc: "Drop your pickup hub (Yelahanka New Town, Hebbal Flyover, Jakkur, or Rajan Kunte Circle) and lock your 8:00 AM arrival or evening return window.",
    image: "/images/phone-navigation.jpg",
    alt: "Selecting a daily campus route on phone",
  },
  {
    num: "02",
    title: "Match & approve your peer",
    tag: "Manual control",
    desc: "See the exact capped fuel-split estimate upfront (₹110.90/L Bengaluru petrol benchmark, zero-markup fuel split). Both rider and passenger approve each other before pickup.",
    image: "/images/campus-group.jpg",
    alt: "Students meeting on campus",
  },
  {
    num: "03",
    title: "Ride together & split fuel",
    tag: "Zero surge",
    desc: "Meet at your landmark, commute along the exact same corridor, and split the fuel share cleanly — no haggling, no surge pricing, no cab markup.",
    image: "/images/carpool-inside.jpg",
    alt: "Students sharing a carpool commute",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#D8FF2A] selection:text-black">
      <SubpageHeader activePath="/how-it-works" />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 weygo-page-enter">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full border border-[#D8FF2A]/35 bg-[#D8FF2A]/10 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#D8FF2A]">
            HOW IT WORKS
          </span>
          <h1 className="mt-5 text-4xl font-black leading-[1.06] tracking-tight sm:text-6xl">
            From your gate to campus,{" "}
            <span className="text-[#D8FF2A]">in three steps.</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
            No complicated setup or endless scrolling. Weygo matches Presidency University
            commuters along the same North Bengaluru corridor around real class timings.
          </p>
        </div>

        <div className="mt-14 space-y-8">
          {STEPS.map((step, idx) => (
            <div
              key={step.num}
              className="grid items-center gap-8 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8 lg:grid-cols-12"
            >
              <div className={`lg:col-span-6 ${idx % 2 === 1 ? "lg:order-2" : ""}`}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-black text-[#D8FF2A]">{step.num}</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80">
                    {step.tag}
                  </span>
                </div>
                <h2 className="mt-4 text-2xl font-bold sm:text-3xl">{step.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
                  {step.desc}
                </p>
              </div>
              <div className={`lg:col-span-6 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                <div className="overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src={step.image}
                    alt={step.alt}
                    className="h-[240px] w-full object-cover sm:h-[280px]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#D8FF2A]/30 bg-[#D8FF2A]/10 p-7 sm:p-9">
          <div>
            <h3 className="text-xl font-bold text-white sm:text-2xl">
              Ready to try your first campus ride?
            </h3>
            <p className="mt-1 text-sm text-white/75">
              Open the web app PWA on Android or iOS — no Play Store wait needed.
            </p>
          </div>
          <a
            href={PWA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#D8FF2A] px-6 py-3 text-sm font-bold text-black hover:brightness-95"
          >
            Launch Weygo PWA →
          </a>
        </div>
      </main>
    </div>
  );
}
