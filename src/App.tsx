import FaqPage from "./pages/FaqPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsPage from "./pages/TermsPage";
import RefundPolicyPage from "./pages/RefundPolicyPage";
﻿import React, { useEffect, useRef, useState } from "react";
import {
  calculateCostShare,
  estimateRoadRoute,
  type CostShareBreakdown,
} from "./lib/fareEstimator";

type SearchEngine = "Google" | "DuckDuckGo" | "Bing" | "Perplexity";

const SEARCH_URLS: Record<SearchEngine, string> = {
  Google: "https://www.google.com/search?q=",
  DuckDuckGo: "https://duckduckgo.com/?q=",
  Bing: "https://www.bing.com/search?q=",
  Perplexity: "https://www.perplexity.ai/search?q=",
};

const QUICK_ROUTES = [
  "Yelahanka New Town",
  "Rajan Kunte Circle",
  "Hebbal Flyover",
];

const FEATURE_CARDS = [
  {
    title: "Bike Pillion Split",
    pill: "₹20–₹45 split",
    body: "Hop on a verified peer's two-wheeler heading along your exact morning or evening corridor.",
    meta: "BIS Helmet Ready",
  },
  {
    title: "Schedule Ahead",
    pill: "No surge pricing",
    body: "Lock your daily 8 AM class or office departure window the night before so you never wait.",
    meta: "Daily Timetable Sync",
  },
  {
    title: "Car Seat Split",
    pill: "₹50–₹95 / seat",
    body: "Share up to 3–4 empty seats in a peer's car for rain-proof, comfortable group commutes.",
    meta: "1–4 Seats Open",
  },
  {
    title: "Campus Corridor",
    pill: "0% platform cut",
    body: "Dedicated routes connecting Yelahanka, Rajan Kunte, Hebbal, and major university gates.",
    meta: "College ID Vetted",
  },
  {
    title: "AI Timetable Sync",
    pill: "Day-wise AI sync",
    body: "Snap a photo of your college timetable once—AI sets daily leave & return times and lets you edit any day anytime.",
    meta: "AI Timetable Sync",
  },
  {
    title: "Direct UPI Split",
    pill: "Direct UPI split",
    body: "No wallet lock-ins or middleman fees. Pay your exact fuel share directly to the rider.",
    meta: "0% Commission",
  },
];

const MARQUEE_ITEMS = [
  {
    img: "/images/girls-scooter.jpg",
    title: "0% Commission",
    meta: "Direct UPI settlement",
  },
  {
    img: "/images/campus-group.jpg",
    title: "Yelahanka → Presidency Univ.",
    meta: "₹35 split · 24 min",
  },
  {
    img: "/images/carpool-inside.jpg",
    title: "Morning 8:15 AM Sync",
    meta: "College ID verified",
  },
  {
    img: "/images/bike-traffic.jpg",
    title: "Rajan Kunte → Hebbal",
    meta: "₹45 split · 28 min",
  },
];

const POLICY_ROWS = [
  {
    title: "Safety & Rider Verification",
    desc: "College ID & DL vetting, BIS helmet rules, and live Trip Safety Passes.",
    detail:
      "Every rider and pillion verifies with a valid College ID or Government ID (18+). Two-wheeler splits require BIS-certified helmets. Live Trip Safety Passes share route status with trusted contacts until arrival.",
  },
  {
    title: "Terms & Conditions",
    desc: "Peer-to-peer fuel splitting, 0% fee, and direct UPI/cash settlement.",
    detail:
      "weygo is a non-commercial peer commute coordination tool. Cost shares are strictly capped at actual fuel cost split (1.0x, zero markup) based on Bengaluru petrol rates (₹110.90/L) with zero platform commission.",
  },
  {
    title: "Privacy Policy",
    desc: "Landmark pickups, hidden phone numbers until match, zero data resale.",
    detail:
      "Pickups happen at public landmarks rather than exact home doors. Phone numbers stay masked until both peers confirm a match. Commute data is never sold to third-party advertisers.",
  },
  {
    title: "Community Guidelines",
    desc: "Punctuality, locked split pricing, and zero-tolerance safety rules.",
    detail:
      "Arrive 3 minutes before your scheduled pickup window. Never renegotiate a locked fuel split mid-ride. Harassment, reckless riding, or helmet non-compliance results in immediate account removal.",
  },
];

function WeygoLogo({ size = "sm" }: { size?: "sm" | "md" }) {
  const cls =
    size === "sm"
      ? "text-[22px] font-extrabold tracking-[-0.04em] leading-[1.25] pb-[2px]"
      : "text-[28px] font-extrabold tracking-[-0.04em] leading-[1.25] pb-[2px]";
  return (
    <span className={`font-brand select-none inline-flex items-baseline overflow-visible ${cls}`}>
      <span className="text-white">wey</span>
      <span className="inline-block pr-[0.04em] bg-gradient-to-b from-[#F9FFC4] via-[#D8FF2A] to-[#98CC00] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(216,255,42,0.4)]">
        go
      </span>
    </span>
  );
}

export default function App() {
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const [engine, setEngine] = useState<SearchEngine>("Google");
  const [query, setQuery] = useState("");
  const [pickup, setPickup] = useState("Yelahanka New Town");
  const [drop, setDrop] = useState("Presidency University, Rajan Kunte");
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);
  const [selectedFeature, setSelectedFeature] = useState<any | null>(null);
  const [quote, setQuote] = useState<{
    bike: CostShareBreakdown;
    car: CostShareBreakdown;
    distanceKm: number;
    durationMins: number;
  } | null>(null);
  const [openPolicy, setOpenPolicy] = useState<string | null>(
    "Safety & Rider Verification"
  );
  const [routePath, setRoutePath] = useState(() => window.location.pathname);
  const [lockedCards, setLockedCards] = useState<Record<string, boolean>>({});
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  useEffect(() => {
    const onPop = () => setRoutePath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const footerLogoRef = useRef<HTMLDivElement | null>(null);
  const [footerScale, setFooterScale] = useState(0.68);

  useEffect(() => {
    const onScroll = () => {
      const el = footerLogoRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh - rect.top) / (vh * 0.85);
      const clamped = Math.max(0, Math.min(1, raw));
      const maxScale = window.innerWidth < 640 ? 1.24 : window.innerWidth < 1024 ? 1.12 : 1.16; setFooterScale(Math.min(maxScale, 0.78 + clamped * 0.46)); // smoothly grows from 0.82 -> 1.18
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({
        rx: -y * 16,
        ry: x * 20,
        tx: x * 18,
        ty: y * 12,
      });
    };
    const handleLeave = () => setTilt({ rx: 0, ry: 0, tx: 0, ty: 0 });
    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);
    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  const handleWebSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    window.open(SEARCH_URLS[engine] + encodeURIComponent(q), "_blank", "noopener");
  };

  const handleEstimate = async () => {
    if (!pickup.trim() || !drop.trim()) return;
    setLoadingQuote(true);
    try {
      const route = await estimateRoadRoute(
        { name: pickup },
        { name: drop },
        new Date()
      );
      const bike = calculateCostShare({
        route,
        vehicleType: "two_wheeler",
        departureDate: new Date(),
      });
      const car = calculateCostShare({
        route,
        vehicleType: "car",
        seatsOffered: 2,
        departureDate: new Date(),
      });
      setQuote({
        bike,
        car,
        distanceKm: route.distanceKm,
        durationMins: route.durationMins,
      });
    } finally {
      setLoadingQuote(false);
    }
  };

  if (routePath === "/privacy" || routePath === "/terms" || routePath === "/refunds") {
    return (
      <div className="min-h-screen bg-[#050505] text-white">
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050505]/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <a href="/" onClick={(e) => { e.preventDefault(); window.history.pushState({}, "", "/"); setRoutePath("/"); window.scrollTo(0, 0); }} className="inline-flex items-center"><WeygoLogo size="sm" /></a>
            <a href="/" onClick={(e) => { e.preventDefault(); window.history.pushState({}, "", "/"); setRoutePath("/"); window.scrollTo(0, 0); }} className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-white hover:border-[#D8FF2A] hover:text-[#D8FF2A]">
              Back to Home
            </a>
          </div>
        </header>
        {routePath === "/privacy" && <PrivacyPolicyPage />}
        {routePath === "/terms" && <TermsPage />}
        {routePath === "/refunds" && <RefundPolicyPage />}
      </div>
    );
  }

  if (routePath === "/faq") {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white">
        <header className="fixed top-4 left-0 right-0 z-50 mx-auto max-w-[1160px] px-4">
          <nav className="flex items-center justify-between rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-[6px]">
            <a href="/" onClick={(e) => { e.preventDefault(); window.history.pushState({}, "", "/"); setRoutePath("/"); }} className="font-brand text-xl font-extrabold tracking-tight text-white">
              wey<span className="text-[#D8FF2A]">go</span>
            </a>
            <div className="flex items-center gap-5 text-xs font-semibold text-white/80">
              <a href="/" onClick={(e) => { e.preventDefault(); window.history.pushState({}, "", "/"); setRoutePath("/"); }} className="hover:text-[#D8FF2A]">Home</a>
              <span className="text-[#D8FF2A]">FAQ</span>
            </div>
          </nav>
        </header>
      {mobileNavOpen && (
        <div className="fixed inset-x-0 top-[76px] z-50 px-4 xl:hidden">
          <div className="mx-auto max-w-[1160px] rounded-3xl border border-white/15 bg-[#0b0c0e] p-4 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
            <div className="flex flex-col gap-1">
              <a href="/" onClick={() => setMobileNavOpen(false)} className="rounded-2xl px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">Search</a>
              <a href="/split-ride" onClick={() => setMobileNavOpen(false)} className="rounded-2xl px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">Split Ride</a>
              <a href="/offer-seat" onClick={() => setMobileNavOpen(false)} className="rounded-2xl px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">Offer Seat</a>
              <a href="/how-it-works" onClick={() => setMobileNavOpen(false)} className="rounded-2xl px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">How it works</a>
              <a href="/earn-fuel" onClick={() => setMobileNavOpen(false)} className="rounded-2xl px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">Split Fuel</a>
              <a href="/safety" onClick={() => setMobileNavOpen(false)} className="rounded-2xl px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">Safety</a>
              <a href="/faq" onClick={() => setMobileNavOpen(false)} className="rounded-2xl px-4 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">FAQ</a>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              <a href="#android-apk" className="rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-white">Android APK</a>
              <a href="https://weygo-pu.netlify.app/login" target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-white">Log in</a>
              <a href="https://weygo-pu.netlify.app/signup" target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#D8FF2A] px-4 py-2 text-xs font-bold text-black">Sign up</a>
            </div>
          </div>
        </div>
      )}
        <FaqPage />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] text-white selection:bg-[#D8FF2A] selection:text-black">
      {/* Floating Pill Navbar */}
      <header className="sticky top-4 z-[60] mx-auto max-w-[1160px] px-4">
        <nav className="flex items-center justify-between rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-[6px]">
          <a href="/" className="shrink-0">
            <WeygoLogo size="sm" />
          </a>

          <div className="hidden items-center gap-6 text-[13px] font-medium text-white/80 lg:flex">
            <a href="/" className="transition hover:text-[#D8FF2A]">
              Search
            </a>
            <a href="https://weygo-pu.netlify.app" className="transition hover:text-[#D8FF2A]">
              Split Ride
            </a>
            <a href="#offer-seat" className="transition hover:text-[#D8FF2A]">
              Offer Seat
            </a>
            <a href="/how-it-works" className="transition hover:text-[#D8FF2A]">
              How it works
            </a>
            <a href="#offer-seat" className="transition hover:text-[#D8FF2A]">
              Split Fuel
            </a>
            <a href="/safety" className="transition hover:text-[#D8FF2A]">
              Safety
            </a>
            <a href="/faq" onClick={(e) => { e.preventDefault(); window.history.pushState({}, "", "/faq"); setRoutePath("/faq"); window.scrollTo(0, 0); }} className="transition hover:text-[#D8FF2A]">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <a target="_blank" rel="noopener noreferrer"
              href="https://weygo-pu.netlify.app"
              className="hidden rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[12px] font-semibold text-white/90 transition hover:border-[#D8FF2A]/60 hover:text-[#D8FF2A] sm:inline-flex"
            >
              Android APK
            </a>
            <a
              href="https://weygo-pu.netlify.app/login"
              className="px-2.5 py-1.5 text-[13px] font-medium text-white/85 transition hover:text-[#D8FF2A]"
            >
              Log in
            </a>
            <a
              href="https://weygo-pu.netlify.app/signup"
              className="rounded-full bg-[#D8FF2A] px-4 py-1.5 text-[13px] font-bold text-black transition hover:bg-[#e5ff66] hover:shadow-[0_0_20px_rgba(216,255,42,0.45)]"
            >
              Sign up
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/90 transition hover:border-[#D8FF2A]/60 hover:text-[#D8FF2A] xl:hidden"
            >
              {mobileMenuOpen ? (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Glassy Dropdown Menu */}
        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-50 bg-[#050505]/45 backdrop-blur-md xl:hidden"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div
              className="fixed inset-x-0 top-[76px] z-[60] mx-auto w-full max-w-md bg-[#050505]/92 px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:max-w-xl xl:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
                {[
                  { label: "Search", href: "#search" },
                  { label: "Split Ride", href: "#split-ride" },
                  { label: "How it works", href: "#how-it-works" },
                  { label: "Safety", href: "#safety" },
                ].map((item, idx) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="group flex items-baseline justify-between font-brand text-[22px] font-bold leading-tight tracking-[-0.02em] text-white/90 transition-colors hover:text-[#D8FF2A]"
                  >
                    <span>{item.label}</span>
                    <span className="font-sans text-[11px] font-normal tracking-[0.16em] text-white/35 transition-colors group-hover:text-[#D8FF2A]">
                      0{idx + 1}
                    </span>
                  </a>
                ))}
              </nav>

              <div className="mt-5 flex flex-wrap items-center gap-5">
                <a
                  href="https://weygo-pu.netlify.app/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[13px] font-medium text-white/80 transition-colors hover:text-[#D8FF2A]"
                >
                  Log in
                </a>
                <a
                  href="https://weygo-pu.netlify.app/signup"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full bg-[#D8FF2A] px-4 py-1.5 text-[13px] font-bold text-black transition-colors hover:bg-[#e5ff66]"
                >
                  Sign up
                </a>
                <a
                  href="#android-apk"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#D8FF2A] transition-opacity hover:opacity-80"
                >
                  Android APK
                </a>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="ml-auto text-[11px] uppercase tracking-[0.18em] text-white/55 transition-colors hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </>
        )}
      </header>

      {/* Section 1: 3D Reactive Hero Wordmark + Search */}
      <section
        id="top"
        ref={heroRef}
        className="relative isolate overflow-hidden mx-auto flex max-w-[1160px] flex-col items-center justify-center px-6 pt-14 pb-24 text-center"
        style={{ perspective: "1100px" }}
      >
        {/* Scoped hero-only background video (all viewports: mobile, tablet, desktop, TV) */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="h-full w-full object-cover object-center opacity-45 motion-reduce:hidden pointer-events-none"
           disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback">
            <source src="/hero-bg.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/45 via-[#050505]/25 to-[#050505]" />
        </div>
        <div
          className="transition-transform duration-150 ease-out will-change-transform"
          style={{
            transform: `translate3d(${tilt.tx}px, ${tilt.ty}px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <h1 className="font-brand select-none font-extrabold pt-3 pb-4 overflow-visible pb-2 overflow-visible pb-2 overflow-visible tracking-[-0.055em] font-brand select-none overflow-visible pt-3 pb-4 tracking-[-0.055em] whitespace-nowrap weygo-hero-title max-w-full leading-[0.98] tracking-[-0.04em] text-[clamp(3.25rem,11vw,8.5rem)]"><span className="inline-block pr-[0.01em] -mr-[0.03em] pt-[0.06em] pb-[0.14em] text-white" style={{ fontSize: "clamp(58px, 15.5vw, 196px)", lineHeight: 0.98 }}>wey</span><span className="relative inline-block -ml-[0.02em] pr-[0.08em] pt-[0.06em] pb-[0.14em] bg-gradient-to-b from-[#FFFFFF] via-[#E4FF66] to-[#8BC000] bg-clip-text text-transparent drop-shadow-[0_0_36px_rgba(216,255,42,0.65)]" style={{ fontSize: "clamp(58px, 15.5vw, 196px)", lineHeight: 0.98 }}>go</span></h1>
        </div>

        <p className="mt-6 text-[11px] font-semibold tracking-[0.28em] text-white/55 sm:text-[12px]">
          SAME CAMPUS. SAME ROUTE. SPLIT THE FUEL.
        </p>

        <form
          onSubmit={handleWebSearch}
          className="mt-10 w-full max-w-[720px] rounded-2xl border border-white/10 bg-[#0A0A0A] p-4 shadow-[0_0_60px_rgba(0,0,0,0.8)] transition hover:border-[#D8FF2A]/35"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search the web with ${engine}...`}
              className="h-11 flex-1 bg-transparent px-3 text-[14px] text-white placeholder-white/40 outline-none"
            />
            <button
              type="submit"
              className="h-12 rounded-xl bg-[#D8FF2A] px-7 text-[14px] font-bold text-black transition hover:bg-[#e5ff66] hover:shadow-[0_0_24px_rgba(216,255,42,0.45)]"
            >
              Search
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {(["Google", "DuckDuckGo", "Bing", "Perplexity"] as SearchEngine[]).map(
              (item) => {
                const active = engine === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setEngine(item)}
                    className={`rounded-full px-4 py-1 text-[12px] font-semibold transition ${
                      active
                        ? "bg-[#D8FF2A] text-black shadow-[0_0_14px_rgba(216,255,42,0.35)]"
                        : "text-white/60 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                );
              }
            )}
          </div>
        </form>
      </section>

      {/* Section 2: Split the fuel. Same daily route. */}
      <section
        id="split-ride"
        className="mx-auto grid max-w-[1160px] gap-10 px-6 py-16 lg:grid-cols-12 lg:items-start"
      >
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2 text-[13px] text-white/75">
            <svg className="h-3.5 w-3.5 shrink-0 text-[#D8FF2A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.35-6-11a6 6 0 1 1 12 0c0 5.65-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></svg>
            <span>Bangalore, IN</span>
            <span className="cursor-pointer underline decoration-white/30 underline-offset-4 transition hover:text-[#D8FF2A]">
              Change city
            </span>
          </div>

          <h2 className="mt-5 font-brand text-[42px] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-[52px]">
            Split the fuel.
            <span className="block text-[#D8FF2A]">Same daily route.</span>
          </h2>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121212] px-3.5 py-1.5 text-[12px] font-semibold text-white/90">
            <svg className="h-3.5 w-3.5 shrink-0 text-[#D8FF2A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            Pickup now ▾
          </div>

          <div className="relative mt-4 space-y-3">
            <span className="absolute top-[22px] bottom-[22px] left-[19px] w-[1.5px] bg-white/20" />
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#141414] px-4 py-3.5 transition focus-within:border-[#D8FF2A]/70">
              <span className="relative z-10 h-2.5 w-2.5 shrink-0 rounded-full bg-[#D8FF2A]" />
              <input
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="Pickup landmark"
                className="w-full bg-transparent text-[14px] text-white outline-none placeholder:text-white/40"
              />
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#141414] px-4 py-3.5 transition focus-within:border-[#D8FF2A]/70">
              <span className="relative z-10 h-2.5 w-2.5 shrink-0 bg-white" />
              <input
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
                placeholder="Destination campus or office"
                className="w-full bg-transparent text-[14px] text-white outline-none placeholder:text-white/40"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {QUICK_ROUTES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setPickup(r)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/75 transition hover:border-[#D8FF2A]/60 hover:text-[#D8FF2A]"
              >
                {r}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={handleEstimate}
              disabled={loadingQuote}
              className="rounded-xl bg-[#D8FF2A] px-6 py-3 text-[14px] font-bold text-black transition hover:bg-[#e5ff66] hover:shadow-[0_0_24px_rgba(216,255,42,0.45)] disabled:opacity-60"
            >
              {loadingQuote ? "Calculating..." : "See split prices"}
            </button>
            <a
              href="#how-it-works"
              className="text-[13px] font-medium text-white/75 transition hover:text-[#D8FF2A]"
            >
              Log in to check your activity
            </a>
          </div>

          {quote && (
            <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#D8FF2A]/40 bg-[#0D1008] p-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/55">
                  Bike Pillion
                </p>
                <p className="mt-1 text-[22px] font-extrabold text-[#D8FF2A]">
                  ₹{quote.bike.recommendedShareInr}
                </p>
                <p className="text-[11px] text-white/55">
                  {quote.distanceKm} km · {quote.durationMins} min
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/55">
                  Car Seat
                </p>
                <p className="mt-1 text-[22px] font-extrabold text-white">
                  ₹{quote.car.recommendedShareInr}
                </p>
                <p className="text-[11px] text-white/55">
                  Cap {quote.car.effectiveMultiplier}x legal
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right 2x2 Photo Grid + Overlay Card */}
        <div className="relative lg:col-span-7">
          <div className="grid grid-cols-2 gap-3.5 items-start">
            <img
              src="/images/bike-traffic.jpg"
              alt="Bike commute Bengaluru"
              className="h-[235px] w-full rounded-2xl object-cover border border-white/10"
            />
            <img
              src="/images/campus-group.jpg"
              alt="Campus students"
              className="mt-6 h-[205px] w-full rounded-2xl object-cover border border-white/10"
            />
            <img
              src="/images/girls-scooter.jpg"
              alt="Two-wheeler split"
              className="-mt-1 h-[245px] w-full rounded-2xl object-cover border border-white/10"
            />
            <img
              src="/images/carpool-inside.jpg"
              alt="Carpool ride"
              className="h-[220px] w-full rounded-2xl object-cover border border-white/10"
            />
          </div>

          <div className="relative z-20 mx-auto -mt-12 w-[92%] flex flex-col justify-between gap-4 rounded-2xl border border-white/15 bg-[#121212]/95 p-5 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center">
            <div>
              <h3 className="text-[16px] font-bold text-white">
                Ready to travel?
              </h3>
              <p className="text-[12px] text-white/60">
                Lock your daily 8 AM class or office ride ahead of time.
              </p>
            </div>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2 text-[12px] font-bold text-black transition hover:bg-[#D8FF2A]"
            >
              Schedule ahead →
            </a>
          </div>
        </div>
      </section>

      {/* Section 3: Explore what you can do with <span className="text-white">wey</span><span className="text-[#D8FF2A]">go</span> */}
      <section className="mx-auto max-w-[1160px] px-6 py-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="font-brand text-[34px] font-extrabold tracking-[-0.03em] sm:text-[42px]">
            Explore what you can do with <span className="text-white">wey</span><span className="text-[#D8FF2A]">go</span>
            <span className="mt-2 block h-[3px] w-16 rounded-full bg-[#D8FF2A]" />
          </h2>
          <p className="text-[12px] text-white/55">
            0% commission · Verified 18+ campus & city commuters
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_CARDS.map((card) => {
            const isLocked = Boolean(lockedCards[card.title]);
            const isHovered = hoveredCard === card.title && !isLocked;
            const showDetail = isLocked || isHovered;

            return (
              <div
                key={card.title}
                data-locked={isLocked ? "true" : "false"}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse" || isLocked) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--lx", `${e.clientX - rect.left}px`);
                  e.currentTarget.style.setProperty("--ly", `${e.clientY - rect.top}px`);
                  e.currentTarget.style.setProperty("--lo", "1");
                  setHoveredCard(card.title);
                }}
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse" || isLocked) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--lx", `${e.clientX - rect.left}px`);
                  e.currentTarget.style.setProperty("--ly", `${e.clientY - rect.top}px`);
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.setProperty("--lo", "0");
                  e.currentTarget.style.setProperty("--lx", "50%");
                  e.currentTarget.style.setProperty("--ly", "50%");
                  setHoveredCard((prev) => (prev === card.title ? null : prev));
                }}
                className="weygo-spot-card relative flex min-h-[210px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] px-7 py-7 text-center lg:min-h-[236px]"
              >
                <span
                  aria-hidden="true"
                  className="weygo-spot-glow pointer-events-none absolute inset-0 z-0"
                />

                {/* Resting cover: strictly hidden when locked or mouse-hovered */}
                <div
                  className={`relative z-20 flex flex-col items-center justify-center transition-opacity duration-200 ${
                    showDetail ? "pointer-events-none opacity-0" : "opacity-100"
                  }`}
                >
                  <h3 className="font-brand text-[21px] font-medium uppercase tracking-[0.14em] text-white lg:text-[23px]">
                    {card.title}
                  </h3>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.currentTarget.blur();
                      setHoveredCard(null);
                      setLockedCards((prev) => ({
                        ...prev,
                        [card.title]: !prev[card.title],
                      }));
                    }}
                    className="mt-4 inline-flex cursor-pointer items-center rounded-full border border-white/25 bg-white/[0.09] px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white/95 backdrop-blur-md transition-all duration-300 hover:border-white/50 hover:bg-white/[0.16] active:scale-[0.97] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8FF2A]"
                  >
                    See more
                  </button>
                </div>

                {/* Internal view: visible only when locked or mouse-hovered */}
                <div
                  className={`weygo-spot-detail absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0B0B0B] px-7 py-7 ${
                    isLocked ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#D8FF2A]/85">
                    {card.pill}
                  </span>
                  <h3 className="mt-2 font-brand text-[17px] font-medium uppercase tracking-[0.14em] text-white lg:text-[18px]">
                    {card.title}
                  </h3>
                  <span className="my-2.5 h-px w-10 bg-white/15" />
                  <p className="max-w-[34ch] text-[12.5px] font-light leading-relaxed tracking-[0.02em] text-white/75">
                    {card.body}
                  </p>
                  <span className="mt-2.5 text-[10px] uppercase tracking-[0.22em] text-white/45">
                    {card.meta}
                  </span>

                  {isLocked && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.currentTarget.blur();
                        setHoveredCard(null);
                        setLockedCards((prev) => ({
                          ...prev,
                          [card.title]: false,
                        }));
                      }}
                      className="mt-4 inline-flex cursor-pointer items-center rounded-full border border-white/25 bg-white/[0.08] px-3.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.2em] text-white/85 backdrop-blur-md transition-all duration-300 hover:border-white/50 hover:bg-white/[0.15] hover:text-white active:scale-[0.97]"
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: How to split a ride */}
      <section id="how-it-works" className="mx-auto max-w-[1160px] px-6 py-20">
        <h2 className="font-brand text-[34px] font-extrabold tracking-[-0.03em] sm:text-[42px]">
          How to split a ride
          <span className="mt-2 block h-[3px] w-16 rounded-full bg-[#D8FF2A]" />
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              img: "/images/phone-navigation.jpg",
              title: "1. Snap your timetable",
              body: "Enter your pickup landmark and campus or office destination in weygo to see riders heading your way.",
            },
            {
              img: "/images/campus-group.jpg",
              title: "2. Match with a verified peer",
              body: "Check college ID, driving licence verification, and peer vouches before confirming your seat.",
            },
            {
              img: "/images/bike-traffic.jpg",
              title: "3. Meet & split fuel directly",
              body: "Meet at a public landmark, ride together, and settle the capped fuel split via UPI or cash.",
            },
          ].map((step, stepIdx) => (
            <div key={step.title} className="group">
              <div className="overflow-hidden rounded-2xl border border-white/10 transition group-hover:border-[#D8FF2A]/60">
                <img
                  src={step.img}
                  alt={step.title}
                  className="h-[220px] w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="relative z-10 -mt-4 ml-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D8FF2A]/60 bg-[#0A0A0A] text-[12px] text-[#D8FF2A] shadow-lg">
                {stepIdx === 0 ? (
                  <svg className="h-3.5 w-3.5 text-[#D8FF2A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                ) : stepIdx === 1 ? (
                  <svg className="h-3.5 w-3.5 text-[#D8FF2A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                ) : (
                  <svg className="h-3.5 w-3.5 text-[#D8FF2A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                  </svg>
                )}
              </div>
              <h3 className="mt-3 text-[18px] font-bold text-white transition group-hover:text-[#D8FF2A]">
                {step.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-white/60">
                {step.body}
              </p>
            </div>
          ))}
        </div>

        <a
          href="https://weygo-pu.netlify.app"
          className="mt-10 inline-flex items-center gap-2 rounded-xl bg-[#D8FF2A] px-5 py-2.5 text-[14px] font-bold text-black transition hover:bg-[#e5ff66] hover:shadow-[0_0_24px_rgba(216,255,42,0.4)]"
        >
          <span>·</span>
          <span>→</span>
        </a>
      </section>

      {/* Section 5: Planning your next <span className="text-[#D8FF2A]">daily split?</span> (Marquee) */}
      <section className="mx-auto grid max-w-[1160px] gap-10 px-6 py-20 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <h2 className="font-brand text-[38px] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[44px]">
            Planning your next daily split?
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-white/60">
            From 8 AM lectures along NH-44 to evening tech-park returns, skip
            crowded buses and cut solo fuel bills in half with verified peers on
            your corridor.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111111] px-4 py-2 text-[13px] font-medium text-white/85">
            <span className="h-2 w-2 rounded-full bg-[#D8FF2A]" />
            Bangalore ▾
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0A0A0A] p-5 lg:col-span-7">
          <p className="mb-4 text-[11px] font-bold tracking-[0.18em] text-[#D8FF2A]">
            RIDE LIKE A LOCAL
          </p>
          <div className="animate-weygo-marquee flex gap-4">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="w-[230px] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#121212] transition hover:border-[#D8FF2A]/60"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="h-[140px] w-full object-cover"
                />
                <div className="p-3.5">
                  <p className="text-[13px] font-bold text-white">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#D8FF2A]">{item.meta}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Share your empty seat with wey<span className="text-[#D8FF2A]">go</span> */}
      <section
        id="offer-seat"
        className="mx-auto grid max-w-[1160px] gap-12 px-6 py-20 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-6">
          <img
            src="/images/carpool-group.jpg"
            alt="Share your empty seat"
            className="h-[340px] w-full rounded-3xl border border-white/10 object-cover"
          />
        </div>
        <div className="lg:col-span-6">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#D8FF2A]">
            OFFSET YOUR DAILY FUEL
          </p>
          <h2 className="mt-3 font-brand text-[38px] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[46px]">
            Share your empty seat with weygo
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-white/60">
            Already riding your bike or driving to campus every morning? List
            your empty seat on your schedule, recover up to 60% of your monthly
            fuel cost, and keep 100% of the split with 0% commission.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <a
              href="https://weygo-pu.netlify.app"
              className="rounded-xl bg-[#D8FF2A] px-6 py-3 text-[14px] font-bold text-black transition hover:bg-[#e5ff66] hover:shadow-[0_0_24px_rgba(216,255,42,0.4)]"
            >
              Offer a seat →
            </a>
            <a
              href="#founder"
              className="text-[13px] font-medium text-white/75 transition hover:text-[#D8FF2A]"
            >
              Read founder story
            </a>
          </div>
        </div>
      </section>

      {/* Section 7: It's easier in the apps */}
      <section id="apps" className="mx-auto max-w-[1160px] px-6 py-16">
        <h2 className="font-brand text-[34px] font-extrabold tracking-[-0.03em]">
          It&apos;s easier in the apps
        </h2>
        <div className="mt-2 h-[3px] w-16 rounded-full bg-[#D8FF2A]" />

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <a
            href="#split-ride"
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0A0A0A] p-6 transition hover:border-[#D8FF2A]/70 hover:shadow-[0_0_26px_rgba(216,255,42,0.14)]"
          >
            <div className="flex items-center gap-5">
              <img
                src="/images/scanner.png"
                alt="weygo Web App QR"
                className="h-20 w-20 rounded-xl bg-white p-1.5 object-contain"
              />
              <div>
                <h3 className="text-[18px] font-bold text-white group-hover:text-[#D8FF2A]">
                  Open the weygo Web App
                </h3>
                <p className="mt-1 text-[12px] text-white/60">
                  Instant browser access on iOS &amp; Android—no install required
                </p>
              </div>
            </div>
            <span className="text-[20px] text-white/60 transition group-hover:translate-x-1 group-hover:text-[#D8FF2A]">
              →
            </span>
          </a>

          <a
            href="#split-ride"
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0A0A0A] p-6 transition hover:border-[#D8FF2A]/70 hover:shadow-[0_0_26px_rgba(216,255,42,0.14)]"
          >
            <div className="flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#D8FF2A] text-[22px] font-extrabold text-black">
                ↓
              </div>
              <div>
                <h3 className="text-[18px] font-bold text-white group-hover:text-[#D8FF2A]">
                  Download weygo Android APK
                </h3>
                <p className="mt-1 text-[12px] text-white/60">
                  Fast route alerts, live Trip Safety Pass, and one-tap seat
                  requests
                </p>
              </div>
            </div>
            <span className="text-[20px] text-white/60 transition group-hover:translate-x-1 group-hover:text-[#D8FF2A]">
              →
            </span>
          </a>
        </div>
      </section>

      {/* Section 8: Founder Story */}
      <section
        id="founder"
        className="mx-auto grid max-w-[1160px] gap-8 border-t border-white/10 px-6 py-20 lg:grid-cols-12"
      >
        <div className="lg:col-span-4">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#D8FF2A]">
            FOUNDER STORY
          </p>
          <p className="mt-3 text-[16px] font-bold text-white">Manav Dutta</p>
          <p className="text-[12px] text-white/55">
            Founder, <span className="font-bold text-white">weygo</span> ·
            Bengaluru
          </p>
        </div>
        <div className="lg:col-span-8">
          <h2 className="font-brand text-[28px] font-extrabold tracking-[-0.025em] sm:text-[34px]">
            Same apartment. Same campus. Zero clue.
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-white/65">
            When my bike went in for a week, daily public transit and solo rides
            burned straight through my pocket money. Then I spotted someone from
            my own apartment on campus—riding the exact same route every
            morning. We started splitting fuel, my commute cost dropped
            overnight, and we built{" "}
            <span className="font-bold text-white">weygo</span> so students
            never miss the empty seat right next door.
          </p>
        </div>
      </section>

      {/* Section 9: Transparent Rules */}
      <section id="safety" className="mx-auto max-w-[1160px] px-6 py-16">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#D8FF2A]">
              TRANSPARENT RULES
            </p>
            <h2 className="mt-2 font-brand text-[32px] font-extrabold tracking-[-0.03em] sm:text-[38px]">
              Clear standards for every trip.
            </h2>
          </div>
          <p className="text-[12px] text-white/50">
            18+ verified · BIS helmets · Landmark pickups · 0% commission
          </p>
        </div>

        <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
          {POLICY_ROWS.map((row) => {
            const isOpen = openPolicy === row.title;
            return (
              <button
                key={row.title}
                type="button"
                onClick={() => setOpenPolicy(isOpen ? null : row.title)}
                className="group block w-full py-5 text-left transition hover:bg-[#D8FF2A]/[0.04] px-3 -mx-3 rounded-xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3
                      className={`text-[15px] font-bold transition ${
                        isOpen
                          ? "text-[#D8FF2A]"
                          : "text-white group-hover:text-[#D8FF2A]"
                      }`}
                    >
                      {row.title}
                    </h3>
                    <p className="mt-1 text-[13px] text-white/55">{row.desc}</p>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-white/60 transition group-hover:text-[#D8FF2A]">
                    Read ↗
                  </span>
                </div>
                {isOpen && (
                  <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-white/75">
                    {row.detail}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact FAQ with Neon Hover */}
      

      {/* Section 10: Footer + Monumental Dotted Logo */}
      <footer className="mt-16 border-t border-white/10 bg-[#050505]">
        <div className="mx-auto max-w-[1160px] px-6 pt-14 pb-10">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 sm:flex-row sm:items-center">
            <div>
              <WeygoLogo size="md" />
              <p className="mt-3 max-w-xs text-[13px] text-white/55">
                Campus-verified peer commute &amp; fuel splitting across
                Bengaluru. 0% commission.
              </p>
            </div>
            <a
              href="#split-ride"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#D8FF2A] px-6 py-2.5 text-[13px] font-bold text-black transition hover:bg-[#e5ff66] hover:shadow-[0_0_24px_rgba(216,255,42,0.45)]"
            >
              Open Web App ↗
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 py-12 text-[13px] sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-white">
                COMMUTE
              </p>
              <ul className="mt-4 space-y-2.5 text-white/55">
                <li>
                  <a href="#split-ride" className="hover:text-[#D8FF2A]">
                    Split Ride
                  </a>
                </li>
                <li>
                  <a href="#offer-seat" className="hover:text-[#D8FF2A]">
                    Offer Seat
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#D8FF2A]">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#offer-seat" className="hover:text-[#D8FF2A]">
                    Split Fuel
                  </a>
                </li>
                <li>
                  <a href="/faq" onClick={(e) => { e.preventDefault(); window.history.pushState({}, "", "/faq"); setRoutePath("/faq"); window.scrollTo(0, 0); }} className="hover:text-[#D8FF2A]">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-white">
                ROUTES
              </p>
              <ul className="mt-4 space-y-2.5 text-white/55">
                <li>Yelahanka ↔ Presidency</li>
                <li>Rajan Kunte ↔ Campus</li>
                <li>Hebbal ↔ Campus</li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-white">
                SAFETY &amp; LEGAL
              </p>
              <ul className="mt-4 space-y-2.5 text-white/55">
                <li>
                  <a href="#safety" className="hover:text-[#D8FF2A]">
                    Safety &amp; Verification
                  </a>
                </li>
                <li>
                  <a href="#safety" className="hover:text-[#D8FF2A]">
                    Community Guidelines
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-white">
                APP &amp; COMPANY
              </p>
              <ul className="mt-4 space-y-2.5 text-white/55">
                <li>
                  <a target="_blank" rel="noopener noreferrer" href="https://weygo-pu.netlify.app" className="hover:text-[#D8FF2A]">
                    Web App
                  </a>
                </li>
                <li>
                  <a target="_blank" rel="noopener noreferrer" href="https://weygo-pu.netlify.app" className="hover:text-[#D8FF2A]">
                    Android APK
                  </a>
                </li>
                <li className="text-white/40">Operated by Humansense</li>
              </ul>
            </div>
          </div>

          {/* Centered Scroll-Reactive Monumental Footer Wordmark */}
          <div className="relative z-20 mx-auto flex max-w-[1160px] flex-col items-center gap-2.5 px-6 pt-6 pb-2 text-center text-[11.5px] tracking-[0.01em] text-white/65 md:flex-row md:items-center md:justify-between md:pt-10 md:pb-6 md:text-[12px] md:text-left">
            <p className="leading-relaxed">
              © 2026 weygo · All rights reserved · support@goweygo.com
            </p>
            <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-white/85 md:justify-end md:gap-x-6">
              <a href="/privacy" className="transition-colors hover:text-[#D8FF2A]">Privacy Policy</a>
              <a href="/terms" className="transition-colors hover:text-[#D8FF2A]">Terms &amp; Conditions</a>
              <a href="/refunds" className="transition-colors hover:text-[#D8FF2A]">Refund &amp; Cancellation</a>
            </nav>
          </div> 
          <div
            ref={footerLogoRef} className="relative z-10 flex justify-center overflow-visible pt-12 pb-6 md:pt-6 md:pb-16 select-none"
          >
                        <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 bottom-2 -z-10 h-24 rounded-full bg-[#D8FF2A]/14 blur-3xl md:h-36 md:bg-[#D8FF2A]/10" />
<div
              className="flex items-end transition-transform duration-100 ease-out will-change-transform"
              style={{ transform: `scale(${footerScale})`, transformOrigin: "center bottom", maxWidth: "100%" }}
            >
              <span className="font-brand text-[clamp(84px,21vw,124px)] sm:text-[clamp(104px,21vw,250px)] font-extrabold leading-[1.05] tracking-[-0.055em] text-white whitespace-nowrap">
                wey
              </span>
              <span className="font-brand text-[clamp(84px,21vw,124px)] sm:text-[clamp(104px,21vw,250px)] font-extrabold leading-[1.05] tracking-[-0.055em] text-[#D8FF2A] whitespace-nowrap">
                go
              </span>
              <span className="relative -ml-2 sm:-ml-5 md:-ml-7 mb-[0.16em] inline-flex items-end">
                <svg
                  viewBox="0 0 64 26"
                  className="h-[clamp(18px,2.5vw,32px)] w-[clamp(44px,6.2vw,84px)] shrink-0 overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d="M 2 6 C 18 22, 40 24, 58 14"
                    fill="none"
                    stroke="#D8FF2A"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray="0.5 9.5"
                  />
                </svg>
                <span className="-ml-1.5 mb-[0.04em] inline-block h-[clamp(24px,3.4vw,44px)] w-[clamp(24px,3.4vw,44px)] shrink-0 rounded-[6px] bg-[#D8FF2A] shadow-[0_0_24px_rgba(216,255,42,0.55)]" />
              </span>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-6 pb-8">
        </div>
      </footer>
    
      {/* Clean Feature Details Modal */}
      {selectedFeature && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setSelectedFeature(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="feature-modal-title"
        >
          <div
            className="relative w-full max-w-[480px] overflow-hidden rounded-3xl border border-white/15 bg-[#101010]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_0_1px_rgba(216,255,42,0.12)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D8FF2A] to-transparent opacity-80" />

            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center rounded-full border border-[#D8FF2A]/35 bg-[#D8FF2A]/10 px-3 py-1 text-[11px] font-bold text-[#D8FF2A]">
                  {selectedFeature.pill}
                </span>
                <h3
                  id="feature-modal-title"
                  className="font-brand mt-3 text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-white sm:text-[30px]"
                >
                  {selectedFeature.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedFeature(null)}
                aria-label="Close details"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-[#D8FF2A]/60 hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p className="mt-4 text-[14px] leading-relaxed text-white/75">
              {selectedFeature.desc || selectedFeature.body}
            </p>

            {(selectedFeature.tag || selectedFeature.meta) && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[12px] font-medium text-white/80">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D8FF2A]" />
                {selectedFeature.tag || selectedFeature.meta}
              </div>
            )}

            <div className="mt-7 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedFeature(null)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-[12px] font-semibold text-white/85 transition hover:border-white/30 hover:text-white"
              >
                Close
              </button>
              <a
                href="#split-ride"
                onClick={() => setSelectedFeature(null)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D8FF2A] px-5 py-2.5 text-[12px] font-bold text-black transition hover:bg-[#e5ff66] hover:shadow-[0_0_20px_rgba(216,255,42,0.4)]"
              >
                See split prices &rarr;
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


