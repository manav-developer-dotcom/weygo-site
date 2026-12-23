import SubpageHeader from "../components/SubpageHeader";
import { useState } from "react";

const PWA_URL = "https://weygo-pu.netlify.app";


export default function EarnFuelPage() {
  const [vehicle, setVehicle] = useState<"bike" | "car">("bike");
  const [distanceKm, setDistanceKm] = useState(14);
  const [seats, setSeats] = useState(1);

  const petrolRate = 110.9; // Bengaluru benchmark ₹/L
  const mileage = vehicle === "bike" ? 42 : 15;
  const oneWayFuel = (distanceKm / mileage) * petrolRate;
  const cappedSharePerSeat = Math.round((oneWayFuel / (seats + 1)) * 1.3);
  const monthlyOffset = cappedSharePerSeat * seats * 2 * 22; // round-trip, 22 college days

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#D8FF2A] selection:text-black">
      <SubpageHeader activePath="/earn-fuel" />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 weygo-page-enter">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full border border-[#D8FF2A]/35 bg-[#D8FF2A]/10 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#D8FF2A]">
              SPLIT FUEL
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.06] tracking-tight sm:text-5xl">
              Turn empty seats into{" "}
              <span className="text-[#D8FF2A]">fuel savings.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
              You burn the same petrol riding solo from Yelahanka or Hebbal to Rajan Kunte.
              Sharing your empty seat keeps costs fair under Weygo&apos;s{" "}
              <span className="font-semibold text-white">actual fuel-split cap (no markup)</span>.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={PWA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#D8FF2A] px-6 py-3 text-sm font-bold text-black hover:brightness-95"
              >
                Offer a seat in PWA →
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-white/10">
              <img
                src="/images/girls-scooter.jpg"
                alt="Students smiling on a scooter wearing helmets"
                className="h-[320px] w-full object-cover sm:h-[360px]"
              />
            </div>
          </div>
        </div>

        {/* Interactive Fuel Offset Estimator */}
        <section className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Estimate your monthly fuel offset</h2>
              <p className="mt-1 text-sm text-white/65">
                Based on ₹110.90/L Bengaluru petrol and 22 weekday college trips.
              </p>
            </div>
            <div className="inline-flex rounded-full border border-white/15 bg-black/40 p-1">
              <button
                onClick={() => {
                  setVehicle("bike");
                  setSeats(1);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  vehicle === "bike" ? "bg-[#D8FF2A] text-black" : "text-white/70"
                }`}
              >
                Bike / Scooter
              </button>
              <button
                onClick={() => {
                  setVehicle("car");
                  setSeats(2);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  vehicle === "car" ? "bg-[#D8FF2A] text-black" : "text-white/70"
                }`}
              >
                Car
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/75">One-way distance</span>
                  <span className="font-bold text-[#D8FF2A]">{distanceKm} km</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={35}
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D8FF2A]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/75">Seats shared</span>
                  <span className="font-bold text-[#D8FF2A]">
                    {seats} {seats === 1 ? "seat" : "seats"}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={vehicle === "bike" ? 1 : 3}
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D8FF2A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-white/55">
                  Per seat / trip
                </div>
                <div className="mt-2 text-3xl font-black text-white">
                  ₹{cappedSharePerSeat}
                </div>
                <div className="mt-1 text-xs text-white/55">Actual fuel split</div>
              </div>
              <div className="rounded-2xl border border-[#D8FF2A]/35 bg-[#D8FF2A]/10 p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#D8FF2A]">
                  Est. monthly offset
                </div>
                <div className="mt-2 text-3xl font-black text-[#D8FF2A]">
                  ₹{monthlyOffset.toLocaleString("en-IN")}
                </div>
                <div className="mt-1 text-xs text-white/70">22 round-trip days</div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
