import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";

type PageView = "home" | "faq";
type SearchEngineId = "google" | "duckduckgo" | "bing" | "perplexity";
type PolicyDocId = "safety" | "terms" | "privacy" | "community";

interface SearchEngineOption {
  id: SearchEngineId;
  label: string;
  url: (query: string) => string;
}

interface CityRoute {
  id: string;
  name: string;
  shortName: string;
  state: string;
  defaultPickup: string;
  defaultDrop: string;
  popularPickups: string[];
  popularDrops: string[];
  bikeSplit: string;
  carSplit: string;
  eta: string;
}

interface FeatureCardItem {
  id: string;
  title: string;
  desc: string;
  badge: string;
  tag: string;
  details: string;
  splitEstimate: string;
}

interface HowStep {
  step: string;
  body: string;
  img: string;
  kind: "pin" | "shield" | "sparkles";
}

interface CollageItem {
  img: string;
  tag: string;
  meta: string;
}

interface FaqItem {
  q: string;
  a: string;
}

interface PolicyDoc {
  id: PolicyDocId;
  title: string;
  summary: string;
  sections: { heading: string; points: string[] }[];
}

const WEYGO_APP_URL = "https://weygo.app";
const WEYGO_APK_URL = "https://weygo.app/android";

const SEARCH_ENGINES: SearchEngineOption[] = [
  {
    id: "google",
    label: "Google",
    url: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  },
  {
    id: "duckduckgo",
    label: "DuckDuckGo",
    url: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  },
  {
    id: "bing",
    label: "Bing",
    url: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
  },
  {
    id: "perplexity",
    label: "Perplexity",
    url: (q) => `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}`,
  },
];

const MEDIA = {
  heroTopLeft: "/images/bike-traffic.jpg",
  heroTopRight: "/images/campus-group.jpg",
  heroBottomLeft: "/images/girls-scooter.jpg",
  heroBottomRight: "/images/carpool-inside.jpg",
  step1: "/images/phone-navigation.jpg",
  step2: "/images/campus-group.jpg",
  step3: "/images/bike-traffic.jpg",
  collage1: "/images/campus-group.jpg",
  collage2: "/images/carpool-inside.jpg",
  collage3: "/images/girls-scooter.jpg",
  earnRider: "/images/carpool-group.jpg",
};

const CITIES: CityRoute[] = [
  {
    id: "bangalore",
    name: "Bangalore, IN",
    shortName: "Bangalore",
    state: "Karnataka",
    defaultPickup: "Yelahanka New Town",
    defaultDrop: "Presidency University, Rajan Kunte",
    popularPickups: [
      "Yelahanka New Town",
      "Rajan Kunte Circle",
      "Hebbal Flyover",
      "Manyata Tech Park",
    ],
    popularDrops: [
      "Presidency University",
      "BMSIT Yelahanka",
      "Hebbal",
      "MG Road",
    ],
    bikeSplit: "₹35",
    carSplit: "₹65",
    eta: "24 min",
  },
  {
    id: "delhi",
    name: "Delhi NCR, IN",
    shortName: "Delhi NCR",
    state: "Delhi",
    defaultPickup: "Hauz Khas Metro",
    defaultDrop: "North Campus, DU",
    popularPickups: ["Hauz Khas Metro", "Noida Sector 62", "Rajouri Garden"],
    popularDrops: ["North Campus, DU", "Cyber Hub Gurugram", "IIIT Delhi"],
    bikeSplit: "₹40",
    carSplit: "₹75",
    eta: "28 min",
  },
  {
    id: "pune",
    name: "Pune, IN",
    shortName: "Pune",
    state: "Maharashtra",
    defaultPickup: "Hinjawadi Phase 1",
    defaultDrop: "Viman Nagar Campus",
    popularPickups: ["Hinjawadi Phase 1", "Kothrud Depot", "Wakad Bridge"],
    popularDrops: ["Viman Nagar", "SPPU Campus", "Magarpatta City"],
    bikeSplit: "₹30",
    carSplit: "₹60",
    eta: "22 min",
  },
  {
    id: "hyderabad",
    name: "Hyderabad, IN",
    shortName: "Hyderabad",
    state: "Telangana",
    defaultPickup: "Gachibowli Circle",
    defaultDrop: "HITEC City Hub",
    popularPickups: ["Gachibowli Circle", "Kukatpally", "Madhapur"],
    popularDrops: ["HITEC City", "IIIT Hyderabad", "Secunderabad"],
    bikeSplit: "₹30",
    carSplit: "₹55",
    eta: "20 min",
  },
];

const FEATURE_CARDS: FeatureCardItem[] = [
  {
    id: "bike-split",
    title: "Bike Pillion Split",
    desc: "Hop on a verified peer's two-wheeler heading along your exact morning or evening corridor.",
    badge: "₹20–₹45 split",
    tag: "BIS Helmet Ready",
    details:
      "Capped at 1 pillion seat per bike. Both rider and pillion wear BIS-certified helmets. Settle the locked fuel split directly via UPI or cash.",
    splitEstimate: "₹20–₹45 split",
  },
  {
    id: "schedule-ahead",
    title: "Schedule Ahead",
    desc: "Lock your daily 8 AM class or office departure window the night before so you never wait.",
    badge: "No surge pricing",
    tag: "Daily Timetable Sync",
    details:
      "Match with recurring campus commuters on the same weekly schedule. Cancel anytime before departure if class timings shift.",
    splitEstimate: "No surge pricing",
  },
  {
    id: "car-pool",
    title: "Car Seat Split",
    desc: "Share up to 3–4 empty seats in a peer's car for rain-proof, comfortable group commutes.",
    badge: "₹50–₹95 / seat",
    tag: "1–4 Seats Open",
    details:
      "Ideal for longer highway stretches like NH-44 or airport corridors. Fuel and toll costs divide automatically across confirmed riders.",
    splitEstimate: "₹50–₹95 / seat",
  },
  {
    id: "campus-line",
    title: "Campus Corridor",
    desc: "Dedicated routes connecting Yelahanka, Rajan Kunte, Hebbal, and major university gates.",
    badge: "0% platform cut",
    tag: "College ID Vetted",
    details:
      "Every rider verifies an official .edu.in / university email and Indian Driving Licence before offering seats on campus lines.",
    splitEstimate: "0% platform cut",
  },
  {
    id: "ai-timetable",
    title: "AI Timetable Sync",
    desc: "Snap a photo of your college timetable once—AI sets daily leave & return times and lets you edit any day anytime.",
    badge: "Day-wise AI sync",
    tag: "AI Timetable Sync",
    details:
      "Parses lecture slots, labs, and exam-week shifts into recurring pickup and drop windows without manual re-entry.",
    splitEstimate: "Day-wise AI sync",
  },
  {
    id: "direct-upi",
    title: "Direct UPI Split",
    desc: "No wallet lock-ins or middleman fees. Pay your exact fuel share directly to the rider.",
    badge: "Direct UPI split",
    tag: "0% Commission",
    details:
      "Cost-share estimates are capped below commercial ceilings and settled peer-to-peer over UPI or cash.",
    splitEstimate: "0% Commission",
  },
];

const HOW_STEPS: HowStep[] = [
  {
    step: "1. Snap your timetable",
    body: "Enter your pickup landmark and campus or office destination in weygo to see riders heading your way.",
    img: MEDIA.step1,
    kind: "pin",
  },
  {
    step: "2. Match with a verified peer",
    body: "Check college ID, driving licence verification, and peer vouches before confirming your seat.",
    img: MEDIA.step2,
    kind: "shield",
  },
  {
    step: "3. Meet & split fuel directly",
    body: "Meet at a public landmark, ride together, and settle the capped fuel split via UPI or cash.",
    img: MEDIA.step3,
    kind: "sparkles",
  },
];

const COLLAGE_ITEMS: CollageItem[] = [
  {
    img: MEDIA.collage1,
    tag: "Yelahanka → Presidency Univ.",
    meta: "₹35 split · 24 min",
  },
  {
    img: MEDIA.collage2,
    tag: "Morning 8:15 AM Sync",
    meta: "College ID verified",
  },
  {
    img: MEDIA.collage3,
    tag: "0% Platform Commission",
    meta: "Direct UPI settlement",
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    q: "How does fuel splitting work?",
    a: "Riders heading along the same campus or neighborhood corridor split actual fuel costs directly with verified peers. 0% platform commission—settled directly between riders.",
  },
  {
    q: "Who can join and how are riders verified?",
    a: "Members must be 18+ with campus/community verification. Hosts offering seats complete driving license and vehicle checks alongside mandatory BIS helmet rules.",
  },
  {
    q: "How is my privacy protected?",
    a: "Pickups use public landmarks instead of exact doorsteps, and phone numbers stay hidden until a ride match is confirmed.",
  },
  {
    q: "Can I offer a seat on my daily commute?",
    a: "Yes. If you already ride or drive between home and campus with an empty seat, list your schedule and offset fuel costs along the way.",
  },
  {
    q: "How does the top search bar work?",
    a: "It opens your query directly in Google, DuckDuckGo, Bing, or Perplexity in a new tab—no tracking or extra page reloads.",
  },
];

const POLICY_DOCS: Record<PolicyDocId, PolicyDoc> = {
  safety: {
    id: "safety",
    title: "Safety & Rider Verification",
    summary:
      "College ID & DL vetting, BIS helmet rules, and live Trip Safety Passes.",
    sections: [
      {
        heading: "1. Identity & Campus Verification",
        points: [
          "All members confirm they are 18 years or older before joining or offering rides.",
          "Riders offering seats verify an official college email, university ID number, and a valid Indian Driving Licence.",
          "Applications are reviewed before publishing access is enabled.",
        ],
      },
      {
        heading: "2. Two-Wheeler & Car Standards",
        points: [
          "Two-wheeler rides are capped at 1 pillion seat, and both rider and pillion must wear BIS-certified helmets.",
          "Car rides are capped at 1 to 6 seats depending on vehicle capacity.",
          "Riders must maintain valid registration, third-party motor insurance, and PUC certificates.",
        ],
      },
      {
        heading: "3. Location Privacy & Live Trip Pass",
        points: [
          "Exact home or hostel doorsteps are never displayed publicly—pickups use recognized local landmarks.",
          "Matched participants receive a live Trip Safety Pass with verified rider details and active route status.",
          "Phone numbers are shared only between confirmed trip participants.",
        ],
      },
    ],
  },
  terms: {
    id: "terms",
    title: "Terms & Conditions",
    summary:
      "Peer-to-peer fuel splitting, 0% fee, and direct UPI/cash settlement.",
    sections: [
      {
        heading: "1. Non-Commercial Cost Sharing",
        points: [
          "weygo is not a taxi or commercial fleet. Riders travel along their own planned routes and share empty seats with peers heading the same way.",
          "weygo charges 0% platform commission. Cost-share contributions only offset direct fuel and toll expenses.",
          "Cost-share estimates are capped below commercial ceilings and locked when a seat is requested.",
        ],
      },
      {
        heading: "2. Direct Peer Settlement",
        points: [
          "weygo does not hold wallet balances or collect fares.",
          "Cost-share amounts are settled directly between passenger and rider via UPI or cash.",
        ],
      },
    ],
  },
  privacy: {
    id: "privacy",
    title: "Privacy Policy",
    summary:
      "Landmark pickups, hidden phone numbers until match, zero data resale.",
    sections: [
      {
        heading: "1. Information Collected",
        points: [
          "Account profile: display name, phone number, 18+ confirmation, completed trip count, and peer vouches.",
          "Rider verification: official college email, university ID, vehicle details, and masked driving licence number.",
          "Trip coordination: area landmarks, departure windows, seat requests, and in-trip messages.",
        ],
      },
      {
        heading: "2. Zero Data Resale",
        points: [
          "Personal data and ride histories are never sold or rented to third parties.",
          "Phone numbers remain hidden from public listings until a trip is accepted.",
        ],
      },
    ],
  },
  community: {
    id: "community",
    title: "Community Guidelines",
    summary:
      "Punctuality, locked split pricing, and zero-tolerance safety rules.",
    sections: [
      {
        heading: "1. Punctuality & Fair Conduct",
        points: [
          "Arrive at the pickup landmark 5 minutes before departure.",
          "Never ask for or pay more than the locked fuel split.",
          "Commercial cab solicitation or spam is prohibited.",
        ],
      },
    ],
  },
};

function BrandLogo({
  size = "md",
  onClick,
}: {
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
}) {
  const sizeClass =
    size === "sm"
      ? "text-lg"
      : size === "lg"
        ? "text-6xl sm:text-8xl lg:text-[9.5rem]"
        : "text-xl sm:text-2xl";

  return (
    <a
      href="#weygo-opening"
      onClick={(e) => {
        if (onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`font-brand inline-flex items-center font-extrabold tracking-[-0.045em] select-none leading-none ${sizeClass}`}
      aria-label="weygo home"
    >
      <span className="text-white">wey</span>
      <span className="text-[#D8FF2A]">go</span>
    </a>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17L17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return open ? (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  ) : (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="4" x2="20" y1="7" y2="7" />
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="17" y2="17" />
    </svg>
  );
}

function StepBadgeIcon({ kind }: { kind: HowStep["kind"] }) {
  if (kind === "pin") {
    return (
      <svg className="h-4 w-4 text-[#D8FF2A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    );
  }
  if (kind === "shield") {
    return (
      <svg className="h-4 w-4 text-[#D8FF2A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 text-[#D8FF2A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    </svg>
  );
}

function QrBrandTile() {
  return (
    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-white/15 bg-[#050507] p-1.5">
      <div className="flex w-full items-center justify-between px-0.5">
        <span className="h-2.5 w-2.5 rounded-[2px] border border-white/80" />
        <span className="h-1 w-4 rounded-full bg-[#D8FF2A]" />
        <span className="h-2.5 w-2.5 rounded-[2px] border border-white/80" />
      </div>
      <span className="font-brand my-0.5 text-[10px] font-extrabold tracking-tight text-white">
        wey<span className="text-[#D8FF2A]">go</span>
      </span>
      <div className="flex w-full items-center justify-between px-0.5">
        <span className="h-2.5 w-2.5 rounded-[2px] border border-white/80" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
        <span className="h-2 w-2 rounded-[2px] border border-white/80" />
      </div>
    </div>
  );
}

export function App() {
  const [page, setPage] = useState<PageView>("home");
  const [selectedCity, setSelectedCity] = useState<CityRoute>(CITIES[0]);
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [carouselCity, setCarouselCity] = useState<CityRoute>(CITIES[0]);
  const [carouselMenuOpen, setCarouselMenuOpen] = useState(false);
  const [pickupWindow, setPickupWindow] = useState("Pickup now");
  const [pickupMenuOpen, setPickupMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pickup, setPickup] = useState(CITIES[0].defaultPickup);
  const [drop, setDrop] = useState(CITIES[0].defaultDrop);
  const [showSplitSummary, setShowSplitSummary] = useState(false);
  const [activeFeature, setActiveFeature] = useState<FeatureCardItem | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyDoc | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchEngine, setSearchEngine] = useState<SearchEngineId>("google");

  // Zero-bloat GPU 3D tilt (mouse on desktop, gyroscope on mobile)
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothRotateX = useSpring(tiltX, { stiffness: 180, damping: 24, mass: 0.6 });
  const smoothRotateY = useSpring(tiltY, { stiffness: 180, damping: 24, mass: 0.6 });

  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      const clampedX = Math.max(-18, Math.min(18, (e.beta - 45) * 0.45));
      const clampedY = Math.max(-22, Math.min(22, e.gamma * 0.55));
      tiltX.set(-clampedX);
      tiltY.set(clampedY);
    };
    if (typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", handleOrientation, true);
    }
    return () => {
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, [tiltX, tiltY]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    tiltX.set(-y * 22);
    tiltY.set(x * 26);
  };

  const handleHeroMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const cityPopoverRef = useRef<HTMLDivElement | null>(null);
  const pickupPopoverRef = useRef<HTMLDivElement | null>(null);
  const carouselPopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (cityPopoverRef.current && !cityPopoverRef.current.contains(target)) {
        setCityMenuOpen(false);
      }
      if (pickupPopoverRef.current && !pickupPopoverRef.current.contains(target)) {
        setPickupMenuOpen(false);
      }
      if (carouselPopoverRef.current && !carouselPopoverRef.current.contains(target)) {
        setCarouselMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function navigateTo(nextPage: PageView, sectionId?: string) {
    setMobileMenuOpen(false);
    setCityMenuOpen(false);
    setPickupMenuOpen(false);
    setCarouselMenuOpen(false);
    setPage(nextPage);

    window.requestAnimationFrame(() => {
      if (nextPage === "faq") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (sectionId) {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function handleSelectCity(city: CityRoute) {
    setSelectedCity(city);
    setCarouselCity(city);
    setPickup(city.defaultPickup);
    setDrop(city.defaultDrop);
    setCityMenuOpen(false);
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    const engine =
      SEARCH_ENGINES.find((item) => item.id === searchEngine) ?? SEARCH_ENGINES[0];
    window.open(engine.url(trimmed), "_blank", "noopener,noreferrer");
  }
  const marqueeLoop = [...COLLAGE_ITEMS, ...COLLAGE_ITEMS];
  const appLaunchHref = `${WEYGO_APP_URL}/?city=${encodeURIComponent(
    selectedCity.id
  )}&pickup=${encodeURIComponent(pickup)}&drop=${encodeURIComponent(drop)}&window=${encodeURIComponent(
    pickupWindow
  )}`;

  return (
    <div className="min-h-screen bg-[#050507] text-white antialiased selection:bg-[#D8FF2A] selection:text-black">
      {/* Floating Pill Navbar */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-white/12 bg-[#0B0D10]/92 px-4 py-2.5 backdrop-blur-md sm:px-6">
          <BrandLogo size="md" onClick={() => navigateTo("home", "weygo-opening")} />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 text-xs text-white/85 lg:flex xl:text-[13px]"
          >
            <a
              href="#weygo-opening"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("home", "weygo-opening");
              }}
              className="rounded-full px-2.5 py-1.5 transition hover:bg-white/[0.06] hover:text-[#D8FF2A]"
            >
              Search
            </a>
            <a
              href="#hero-ride"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("home", "hero-ride");
              }}
              className="rounded-full px-2.5 py-1.5 transition hover:bg-white/[0.06] hover:text-[#D8FF2A]"
            >
              Split Ride
            </a>
            <a
              href="#modes"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("home", "modes");
              }}
              className="rounded-full px-2.5 py-1.5 transition hover:bg-white/[0.06] hover:text-[#D8FF2A]"
            >
              Offer Seat
            </a>
            <a
              href="#how"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("home", "how");
              }}
              className="rounded-full px-2.5 py-1.5 transition hover:bg-white/[0.06] hover:text-[#D8FF2A]"
            >
              How it works
            </a>
            <a
              href="#earn"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("home", "earn");
              }}
              className="rounded-full px-2.5 py-1.5 transition hover:bg-white/[0.06] hover:text-[#D8FF2A]"
            >
              Earn Fuel
            </a>
            <a
              href="#rules"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("home", "rules");
              }}
              className="rounded-full px-2.5 py-1.5 transition hover:bg-white/[0.06] hover:text-[#D8FF2A]"
            >
              Safety
            </a>
            <button
              type="button"
              onClick={() => navigateTo("faq")}
              className={`rounded-full px-2.5 py-1.5 transition hover:bg-white/[0.06] hover:text-[#D8FF2A] ${
                page === "faq" ? "font-semibold text-[#D8FF2A]" : ""
              }`}
            >
              FAQ
            </button>
            <a
              href={WEYGO_APK_URL}
              target="_blank"
              rel="noreferrer"
              className="ml-1 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/90 transition hover:border-white/30 hover:text-white"
            >
              Android APK
            </a>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <a
              href={WEYGO_APP_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-full px-3 py-1.5 text-xs font-medium text-white/85 transition hover:text-white"
            >
              Log in
            </a>
            <a
              href={appLaunchHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full bg-[#D8FF2A] px-4 py-1.5 text-xs font-bold text-black transition hover:bg-[#e5ff6b]"
            >
              Sign up
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] p-2 text-white transition hover:border-white/30 hover:bg-white/[0.08] lg:hidden"
          >
            <MenuIcon open={mobileMenuOpen} />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="mx-auto mt-2 max-w-6xl overflow-hidden rounded-2xl border border-white/12 bg-[#0B0D10] lg:hidden"
            >
              <div className="space-y-1 px-4 py-3 text-sm">
                {[
                  { label: "Search", target: "weygo-opening", view: "home" as const },
                  { label: "Split Ride", target: "hero-ride", view: "home" as const },
                  { label: "Offer Seat", target: "modes", view: "home" as const },
                  { label: "How it works", target: "how", view: "home" as const },
                  { label: "Earn Fuel", target: "earn", view: "home" as const },
                  { label: "Safety", target: "rules", view: "home" as const },
                  { label: "FAQ", target: undefined, view: "faq" as const },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => navigateTo(item.view, item.target)}
                    className="block w-full rounded-lg px-3 py-2 text-left text-white/85 transition hover:bg-white/[0.06] hover:text-[#D8FF2A]"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="flex items-center gap-2 pt-2">
                  <a
                    href={WEYGO_APK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-white/15 px-3 py-2 text-center text-xs font-semibold text-white"
                  >
                    Android APK
                  </a>
                  <a
                    href={WEYGO_APP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 rounded-full border border-white/15 px-4 py-2 text-center text-xs font-semibold text-white"
                  >
                    Log in
                  </a>
                  <a
                    href={appLaunchHref}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 rounded-full bg-[#D8FF2A] px-4 py-2 text-center text-xs font-bold text-black"
                  >
                    Sign up
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence mode="wait">
        {page === "faq" ? (
          <motion.main
            key="page-faq"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16"
          >
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#D8FF2A] uppercase">
                  Help &amp; Safety
                </p>
                <h1 className="font-brand mt-1 text-4xl font-bold tracking-[-0.04em] text-white sm:text-5xl">
                  FAQ
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-white/70 sm:text-base">
                  Everything about peer fuel splitting, campus &amp; licence
                  verification, landmark pickups, and direct UPI settlement.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo("home", "weygo-opening")}
                className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#D8FF2A]/60 hover:text-[#D8FF2A]"
              >
                ← Back to home
              </button>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0D10]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-white/[0.03]"
                    >
                      <span className="text-sm font-semibold text-white sm:text-base">
                        {item.q}
                      </span>
                      <ChevronDownIcon open={isOpen} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-white/[0.06] px-5 py-4 text-sm leading-relaxed text-white/75">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.main>
        ) : (
          <motion.main
            key="page-home"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            ﻿{/* Calm Atmospheric Hero: Clean Spacing + Radiant weygo + Search */}
          <section
            id="weygo-opening"
            onMouseMove={handleHeroMouseMove}
            onMouseLeave={handleHeroMouseLeave}
            style={{ perspective: '1000px' }}
            className="relative isolate flex min-h-[74vh] w-full flex-col items-center justify-center overflow-hidden px-6 pt-10 pb-16 text-center"
          >
            {/* Ambient Radial Aura */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
              <div className="absolute left-1/2 top-[36%] h-[380px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(216,255,42,0.14)_0%,rgba(120,160,20,0.05)_45%,transparent_72%)] blur-3xl" />
            </div>

            {/* Monumental weygo Wordmark with Safe Descender Clearance */}
            <motion.div
              style={{
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
                transformStyle: 'preserve-3d',
              }}
              className="relative select-none will-change-transform font-brand text-[clamp(4.5rem,16.5vw,13.5rem)] font-bold leading-[1.02] tracking-[-0.045em]"
            >
              <span className="inline-block bg-gradient-to-b from-white via-[#F4F4F5] to-[#A1A1AA] bg-clip-text pr-[0.06em] pb-[0.14em] text-transparent">wey</span>
              <span className="relative inline-block">
                <span className="-ml-[0.06em] inline-block bg-gradient-to-b from-[#F2FF94] via-[#D8FF2A] to-[#9ACC00] bg-clip-text pr-[0.08em] pb-[0.14em] text-transparent drop-shadow-[0_0_36px_rgba(216,255,42,0.28)]">go</span>
              </span>
            </motion.div>

            {/* Clearly Separated Tagline */}
            <p className="mt-2 max-w-xl text-xs font-semibold uppercase tracking-[0.24em] text-[#A1A1AA] sm:text-sm">
              Same campus. Same route. Split the fuel.
            </p>

            {/* Clean Search Bar + Engine Switcher */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 w-full max-w-2xl rounded-2xl border border-white/[0.12] bg-white/[0.03] p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition focus-within:border-[#D8FF2A]/45"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search the web with ${SEARCH_ENGINES.find((e) => e.id === searchEngine)?.label ?? 'Google'}...`}
                  className="w-full flex-1 bg-transparent px-4 py-2.5 text-sm text-white placeholder-[#71717A] outline-none sm:text-base"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[#D8FF2A] px-6 py-2.5 text-sm font-bold text-black transition hover:bg-[#e5ff6b]"
                >
                  Search
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 border-t border-white/[0.08] pt-2.5">
                {SEARCH_ENGINES.map((engine) => (
                  <button
                    key={engine.id}
                    type="button"
                    onClick={() => setSearchEngine(engine.id)}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                      searchEngine === engine.id
                        ? 'bg-[#D8FF2A] text-black font-semibold'
                        : 'text-[#A1A1AA] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {engine.label}
                  </button>
                ))}
              </div>
            </form>
          </section>


            {/* Split the fuel. Same daily route. */}
            <section id="hero-ride" className="border-b border-white/[0.08] py-12 sm:py-16">
              <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
                  <div className="lg:col-span-5">
                    <div ref={cityPopoverRef} className="relative flex items-center gap-2.5 text-xs">
                      <span className="h-2 w-2 rounded-full bg-[#D8FF2A]" />
                      <span className="font-medium text-white">{selectedCity.name}</span>
                      <button
                        type="button"
                        onClick={() => setCityMenuOpen((prev) => !prev)}
                        className="text-white/70 underline underline-offset-4 transition hover:text-[#D8FF2A]"
                      >
                        Change city
                      </button>

                      <AnimatePresence initial={false}>
                        {cityMenuOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            className="absolute top-7 left-0 z-30 w-64 rounded-2xl border border-white/15 bg-[#0C0F13] p-1.5 shadow-2xl"
                          >
                            {CITIES.map((city) => {
                              const active = city.id === selectedCity.id;
                              return (
                                <button
                                  key={city.id}
                                  type="button"
                                  onClick={() => handleSelectCity(city)}
                                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                                    active
                                      ? "bg-[#D8FF2A] font-bold text-black"
                                      : "text-white/85 hover:bg-white/[0.06]"
                                  }`}
                                >
                                  <span>{city.name}</span>
                                  <span className={active ? "text-black/80" : "text-white/45"}>
                                    {city.eta}
                                  </span>
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <h1 className="font-brand mt-4 text-4xl leading-[1.03] font-extrabold tracking-[-0.04em] text-white sm:text-5xl">
                      Split the fuel.
                      <br />
                      Same daily route.
                    </h1>

                    <div ref={pickupPopoverRef} className="relative mt-5 inline-block">
                      <button
                        type="button"
                        onClick={() => setPickupMenuOpen((prev) => !prev)}
                        className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#0B0D10] px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:border-white/25"
                      >
                        <span className="h-2 w-2 rounded-full bg-[#D8FF2A]" />
                        <span>{pickupWindow}</span>
                        <ChevronDownIcon open={pickupMenuOpen} />
                      </button>

                      <AnimatePresence initial={false}>
                        {pickupMenuOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            className="absolute left-0 z-30 mt-2 w-52 rounded-2xl border border-white/15 bg-[#0C0F13] p-1.5 shadow-2xl"
                          >
                            {["Pickup now", "Morning 8:00 AM", "Evening 5:30 PM", "Schedule ahead"].map(
                              (slot) => (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => {
                                    setPickupWindow(slot);
                                    setPickupMenuOpen(false);
                                  }}
                                  className={`block w-full rounded-xl px-3 py-2 text-left text-xs transition ${
                                    pickupWindow === slot
                                      ? "bg-[#D8FF2A] font-bold text-black"
                                      : "text-white/85 hover:bg-white/[0.06]"
                                  }`}
                                >
                                  {slot}
                                </button>
                              )
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#0B0D10] px-4 py-3">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#D8FF2A]" />
                        <input
                          type="text"
                          value={pickup}
                          onChange={(e) => setPickup(e.target.value)}
                          aria-label="Pickup landmark"
                          className="w-full bg-transparent text-sm font-semibold text-white outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#0B0D10] px-4 py-3">
                        <span className="h-2.5 w-2.5 shrink-0 bg-white" />
                        <input
                          type="text"
                          value={drop}
                          onChange={(e) => setDrop(e.target.value)}
                          aria-label="Drop destination"
                          className="w-full bg-transparent text-sm font-semibold text-white outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {selectedCity.popularPickups.slice(0, 3).map((spot) => (
                        <button
                          key={spot}
                          type="button"
                          onClick={() => setPickup(spot)}
                          className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                            pickup === spot
                              ? "border-[#D8FF2A] bg-[#D8FF2A]/15 text-[#D8FF2A]"
                              : "border-white/10 bg-[#0B0D10] text-white/70 hover:border-white/25 hover:text-white"
                          }`}
                        >
                          {spot}
                        </button>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setShowSplitSummary((prev) => !prev)}
                        className="rounded-xl bg-[#D8FF2A] px-5 py-2.5 text-xs font-bold text-black transition hover:bg-[#e5ff6b]"
                      >
                        See split prices
                      </button>
                      <a
                        href={WEYGO_APP_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-white/65 transition hover:text-white"
                      >
                        Log in to check your activity
                      </a>
                    </div>

                    {showSplitSummary && (
                      <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[#0B0D10] px-4 py-2.5 text-xs text-white/80">
                        <span>
                          Bike split: <strong className="text-[#D8FF2A]">{selectedCity.bikeSplit}</strong>
                        </span>
                        <span>
                          Car split: <strong className="text-[#D8FF2A]">{selectedCity.carSplit}</strong>
                        </span>
                        <span>
                          Est. time: <strong className="text-white">{selectedCity.eta}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7">
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D10]">
                        <img
                          src={MEDIA.heroTopLeft}
                          alt="Two-wheeler commuters riding together in city traffic"
                          loading="eager"
                          decoding="async"
                          className="h-48 w-full object-cover sm:h-56"
                        />
                      </div>
                      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D10]">
                        <img
                          src={MEDIA.heroTopRight}
                          alt="College students walking together near campus gate"
                          loading="eager"
                          decoding="async"
                          className="h-48 w-full object-cover sm:h-56"
                        />
                      </div>
                      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D10]">
                        <img
                          src={MEDIA.heroBottomLeft}
                          alt="Scooter commuters sharing a morning ride"
                          loading="eager"
                          decoding="async"
                          className="h-48 w-full object-cover sm:h-56"
                        />
                      </div>
                      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D10]">
                        <img
                          src={MEDIA.heroBottomRight}
                          alt="Commuters sharing a car ride together"
                          loading="eager"
                          decoding="async"
                          className="h-48 w-full object-cover sm:h-56"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#0B0D10] px-5 py-4">
                      <div>
                        <p className="font-brand text-base font-bold text-white">
                          Ready to travel?
                        </p>
                        <p className="text-xs text-white/65">
                          Lock your daily 8 AM class or office ride ahead of time.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPickupWindow("Schedule ahead");
                          setShowSplitSummary(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-[#D8FF2A]"
                      >
                        <span>Schedule ahead</span>
                        <ArrowRightIcon />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Explore what you can do with weygo (6 cards) */}
            <section id="modes" className="border-b border-white/[0.08] py-14 sm:py-16">
              <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <h2 className="font-brand text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                    Explore what you can do with{" "}
                    <span className="text-white">wey</span>
                    <span className="text-[#D8FF2A]">go</span>
                  </h2>
                  <p className="text-xs text-white/60">
                    0% commission · Verified 18+ campus &amp; city commuters
                  </p>
                </div>

                <div className="mt-8 grid gap-4 md:grid-cols-3">
                  {FEATURE_CARDS.map((card) => (
                    <div
                      key={card.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0B0D10] p-6"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-brand text-lg font-bold text-white">
                            {card.title}
                          </h3>
                          <span className="shrink-0 rounded-full border border-[#D8FF2A]/25 bg-[#D8FF2A]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#D8FF2A]">
                            {card.badge}
                          </span>
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-white/70 sm:text-sm">
                          {card.desc}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs">
                        <button
                          type="button"
                          onClick={() => setActiveFeature(card)}
                          className="font-semibold text-white transition hover:text-[#D8FF2A]"
                        >
                          Details
                        </button>
                        <span className="text-white/50">{card.tag}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* How to split a ride */}
            <section id="how" className="border-b border-white/[0.08] py-14 sm:py-16">
              <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <h2 className="font-brand text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                  How to split a ride
                </h2>
                <div className="mt-2.5 h-1 w-12 rounded-full bg-[#D8FF2A]" />

                <div className="mt-8 grid gap-5 md:grid-cols-3">
                  {HOW_STEPS.map((item) => (
                    <div key={item.step} className="space-y-3">
                      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D10]">
                        <img
                          src={item.img}
                          alt={item.step}
                          loading="eager"
                          decoding="async"
                          className="h-48 w-full object-cover"
                        />
                      </div>
                      <div className="inline-flex rounded-lg border border-white/10 bg-[#0B0D10] p-2">
                        <StepBadgeIcon kind={item.kind} />
                      </div>
                      <h3 className="font-brand text-lg font-bold text-white">
                        {item.step}
                      </h3>
                      <p className="text-xs leading-relaxed text-white/70 sm:text-sm">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  <a
                    href={appLaunchHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#D8FF2A] px-5 py-2.5 text-sm font-bold text-black transition hover:bg-[#e5ff6b]"
                  >
                    <ArrowRightIcon />
                  </a>
                </div>
              </div>
            </section>

            {/* Planning your next daily split? + RIDE LIKE A LOCAL */}
            <section className="border-b border-white/[0.08] py-14 sm:py-16">
              <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <h2 className="font-brand text-4xl leading-[1.04] font-extrabold tracking-[-0.03em] text-white">
                    Planning your next daily split?
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-white/70">
                    From 8 AM lectures along NH-44 to evening tech-park returns,
                    skip crowded buses and cut solo fuel bills in half with
                    verified peers on your corridor.
                  </p>

                  <div ref={carouselPopoverRef} className="relative mt-6 inline-block">
                    <button
                      type="button"
                      onClick={() => setCarouselMenuOpen((prev) => !prev)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B0D10] px-4 py-2 text-xs font-semibold text-white transition hover:border-white/30"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#D8FF2A]" />
                      <span>{carouselCity.shortName}</span>
                      <ChevronDownIcon open={carouselMenuOpen} />
                    </button>

                    <AnimatePresence initial={false}>
                      {carouselMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          className="absolute left-0 z-30 mt-2 w-56 rounded-2xl border border-white/15 bg-[#0C0F13] p-1.5 shadow-2xl"
                        >
                          {CITIES.map((city) => (
                            <button
                              key={city.id}
                              type="button"
                              onClick={() => {
                                setCarouselCity(city);
                                setCarouselMenuOpen(false);
                              }}
                              className={`block w-full rounded-xl px-3 py-2 text-left text-xs transition ${
                                carouselCity.id === city.id
                                  ? "bg-[#D8FF2A] font-bold text-black"
                                  : "text-white/85 hover:bg-white/[0.06]"
                              }`}
                            >
                              {city.name}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0B0D10] p-5 lg:col-span-8">
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-white/60 uppercase">
                    Ride like a local
                  </p>
                  <div className="mt-4 overflow-hidden">
                    <div className="weygo-marquee-track gap-4">
                      {marqueeLoop.map((card, i) => (
                        <div
                          key={`${card.tag}-${i}`}
                          className="relative h-60 w-64 shrink-0 overflow-hidden rounded-2xl border border-white/10"
                        >
                          <img
                            src={card.img}
                            alt={card.tag}
                            loading="eager"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4">
                            <p className="text-sm font-bold text-white">{card.tag}</p>
                            <p className="mt-0.5 text-xs text-white/75">{card.meta}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Share your empty seat with weygo */}
            <section id="earn" className="border-b border-white/[0.08] py-14 sm:py-16">
              <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
                <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0B0D10] lg:col-span-6">
                  <img
                    src={MEDIA.earnRider}
                    alt="Smiling Indian college friends sharing empty seats with their car"
                    loading="eager"
                    decoding="async"
                    className="h-72 w-full object-cover contrast-[1.06] saturate-[0.9] sm:h-80"
                  />
                </div>

                <div className="lg:col-span-6">
                  <p className="text-[11px] font-semibold tracking-[0.22em] text-white/55 uppercase">
                    Offset your daily fuel
                  </p>
                  <h2 className="font-brand mt-2 text-4xl leading-[1.05] font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
                    Share your empty seat with{" "}
                    <span className="text-white">wey</span>
                    <span className="text-[#D8FF2A]">go</span>
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">
                    Already riding your bike or driving to campus every morning? List
                    your empty seat on your schedule, recover up to 60% of your
                    monthly fuel cost, and keep 100% of the split with 0%
                    commission.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <a
                      href={appLaunchHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#D8FF2A] px-5 py-3 text-xs font-bold text-black transition hover:bg-[#e5ff6b]"
                    >
                      <span>Offer a seat</span>
                      <ArrowRightIcon />
                    </a>
                    <a
                      href="#founder-story"
                      className="text-xs font-semibold text-white/80 underline underline-offset-4 transition hover:text-[#D8FF2A]"
                    >
                      Read founder story
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* It's easier in the apps */}
            <section className="border-b border-white/[0.08] py-14 sm:py-16">
              <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <h2 className="font-brand text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                  It&apos;s easier in the apps
                </h2>
                <div className="mt-2.5 h-1 w-12 rounded-full bg-[#D8FF2A]" />

                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  <a
                    href={WEYGO_APP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B0D10] p-6 transition hover:border-white/25"
                  >
                    <div className="flex items-center gap-4">
                      <QrBrandTile />
                      <div>
                        <h3 className="font-brand text-lg font-bold text-white">
                          Open the weygo Web App
                        </h3>
                        <p className="mt-1 text-xs text-white/65">
                          Instant browser access on iOS &amp; Android—no install
                          required
                        </p>
                      </div>
                    </div>
                    <ArrowRightIcon />
                  </a>

                  <a
                    href={WEYGO_APK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B0D10] p-6 transition hover:border-white/25"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#050507] text-[#D8FF2A]">
                        ↓
                      </div>
                      <div>
                        <h3 className="font-brand text-lg font-bold text-white">
                          Download weygo Android APK
                        </h3>
                        <p className="mt-1 text-xs text-white/65">
                          Fast route alerts, live Trip Safety Pass, and one-tap seat
                          requests
                        </p>
                      </div>
                    </div>
                    <ArrowRightIcon />
                  </a>
                </div>
              </div>
            </section>

            {/* Founder Story */}
            <section id="founder-story" className="border-b border-white/[0.08] py-14 sm:py-16">
              <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="text-[11px] font-semibold tracking-[0.22em] text-[#D8FF2A] uppercase">
                    Founder story
                  </p>
                  <h2 className="font-brand mt-2 text-2xl font-bold text-white">
                    Manav Dutta
                  </h2>
                  <p className="mt-1 text-xs text-white/60">
                    Founder, <span className="font-semibold text-white">wey</span>
                    <span className="font-semibold text-[#D8FF2A]">go</span> ·
                    Bengaluru
                  </p>
                </div>

                <div className="lg:col-span-8">
                  <h3 className="font-brand text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">
                    Same apartment. Same campus. Zero clue.
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
                    When my bike went in for a week, daily public transit and solo
                    rides burned straight through my pocket money. Then I spotted
                    someone from my own apartment on campus—riding the exact same
                    route every morning. We started splitting fuel, my commute cost
                    dropped overnight, and we built{" "}
                    <span className="font-semibold text-white">wey</span>
                    <span className="font-semibold text-[#D8FF2A]">go</span> so
                    students never miss the empty seat right next door.
                  </p>
                </div>
              </div>
            </section>

            {/* Transparent Rules */}
            <section id="rules" className="py-14 sm:py-16">
              <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.22em] text-[#D8FF2A] uppercase">
                      Transparent rules
                    </p>
                    <h2 className="font-brand mt-1 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                      Clear standards for every trip.
                    </h2>
                  </div>
                  <p className="text-xs text-white/60">
                    18+ verified · BIS helmets · Landmark pickups · 0% commission
                  </p>
                </div>

                <div className="mt-8 divide-y divide-white/10 border-t border-b border-white/10">
                  {(Object.keys(POLICY_DOCS) as PolicyDocId[]).map((key) => {
                    const doc = POLICY_DOCS[key];
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setActivePolicy(doc)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:bg-white/[0.02]"
                      >
                        <div>
                          <h3 className="font-brand text-base font-bold text-white sm:text-lg">
                            {doc.title}
                          </h3>
                          <p className="mt-1 text-xs text-white/65 sm:text-sm">
                            {doc.summary}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-white/85">
                          <span>Read</span>
                          <ArrowUpRightIcon />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
{/* Full Footer matching previous deploy */}
                <footer className="border-t border-white/[0.08] bg-[#050507] pt-14">
                  <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="flex flex-wrap items-start justify-between gap-6 border-b border-white/[0.08] pb-10">
                      <div>
                        <BrandLogo size="md" onClick={() => navigateTo("home", "weygo-opening")} />
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-white/65">
                          Campus-verified peer commute &amp; fuel splitting across
                          Bengaluru. 0% commission.
                        </p>
                      </div>
                      <a
                        href={appLaunchHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#D8FF2A] px-5 py-2.5 text-sm font-bold text-black transition hover:bg-[#e5ff6b]"
                      >
                        <span>Open Web App</span>
                        <ArrowUpRightIcon />
                      </a>
                    </div>

                    <div className="grid grid-cols-2 gap-8 py-12 text-xs sm:grid-cols-4">
                      <div>
                        <p className="font-semibold tracking-[0.18em] text-white/55 uppercase">
                          Commute
                        </p>
                        <ul className="mt-4 space-y-2.5 text-white/75">
                          <li>
                            <button
                              type="button"
                              onClick={() => navigateTo("home", "hero-ride")}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Split Ride
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => navigateTo("home", "modes")}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Offer Seat
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => navigateTo("home", "how")}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              How it works
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => navigateTo("home", "earn")}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Earn Fuel
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => navigateTo("faq")}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              FAQ
                            </button>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <p className="font-semibold tracking-[0.18em] text-white/55 uppercase">
                          Routes
                        </p>
                        <ul className="mt-4 space-y-2.5 text-white/75">
                          <li>
                            <button
                              type="button"
                              onClick={() => {
                                setPickup("Yelahanka New Town");
                                setDrop("Presidency University, Rajan Kunte");
                                navigateTo("home", "hero-ride");
                              }}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Yelahanka &#8596; Presidency
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => {
                                setPickup("Rajan Kunte Circle");
                                setDrop("Presidency University, Rajan Kunte");
                                navigateTo("home", "hero-ride");
                              }}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Rajan Kunte &#8596; Campus
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => {
                                setPickup("Hebbal Flyover");
                                setDrop("Presidency University, Rajan Kunte");
                                navigateTo("home", "hero-ride");
                              }}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Hebbal &#8596; Campus
                            </button>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <p className="font-semibold tracking-[0.18em] text-white/55 uppercase">
                          Safety &amp; Legal
                        </p>
                        <ul className="mt-4 space-y-2.5 text-white/75">
                          <li>
                            <button
                              type="button"
                              onClick={() => setActivePolicy(POLICY_DOCS.safety)}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Safety &amp; Verification
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => setActivePolicy(POLICY_DOCS.terms)}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Terms &amp; Conditions
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => setActivePolicy(POLICY_DOCS.privacy)}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Privacy Policy
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => setActivePolicy(POLICY_DOCS.community)}
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Community Guidelines
                            </button>
                          </li>
                        </ul>
                      </div>

                      <div>
                        <p className="font-semibold tracking-[0.18em] text-white/55 uppercase">
                          App &amp; Company
                        </p>
                        <ul className="mt-4 space-y-2.5 text-white/75">
                          <li>
                            <a
                              href={WEYGO_APP_URL}
                              target="_blank"
                              rel="noreferrer"
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Web App
                            </a>
                          </li>
                          <li>
                            <a
                              href={WEYGO_APK_URL}
                              target="_blank"
                              rel="noreferrer"
                              className="transition hover:text-[#D8FF2A]"
                            >
                              Android APK
                            </a>
                          </li>
                          <li className="text-white/55">Operated by Humansense</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-hidden border-t border-white/[0.06] px-4 pt-6 pb-2 sm:px-6">
                    <div className="mx-auto flex max-w-6xl items-end justify-center select-none">
                      <span className="font-brand text-[clamp(4.5rem,21vw,16.5rem)] leading-[0.82] font-extrabold tracking-[-0.055em] text-white">
                        wey
                      </span>
                      <span className="font-brand relative inline-flex items-end text-[clamp(4.5rem,21vw,16.5rem)] leading-[0.82] font-extrabold tracking-[-0.055em] text-[#D8FF2A]">
                        go
                        <span
                          aria-hidden="true"
                          className="ml-2 mb-[0.08em] inline-flex items-center"
                        >
                          <span className="h-1 w-5 border-t-2 border-dotted border-[#D8FF2A]" />
                          <span className="h-[0.18em] w-[0.18em] rounded-[2px] bg-[#D8FF2A]" />
                        </span>
                      </span>
                    </div>
                  </div>
                </footer>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Feature Details Modal */}
      <AnimatePresence>
        {activeFeature && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveFeature(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0B0D10] p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#D8FF2A]/15 px-3 py-1 text-xs font-semibold text-[#D8FF2A]">
                  {activeFeature.tag}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveFeature(null)}
                  className="text-xs text-white/60 hover:text-white"
                >
                  Close
                </button>
              </div>
              <h3 className="font-brand mt-4 text-2xl font-bold text-white">
                {activeFeature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                {activeFeature.details}
              </p>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                <span className="text-white/60">
                  Estimate: <strong className="text-white">{activeFeature.splitEstimate}</strong>
                </span>
                <a
                  href={appLaunchHref}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-[#D8FF2A] px-4 py-2 font-bold text-black"
                >
                  Open in weygo
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Policy Modal */}
      <AnimatePresence>
        {activePolicy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePolicy(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0B0D10] p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-widest text-[#D8FF2A] uppercase">
                    Transparent rules
                  </p>
                  <h3 className="font-brand mt-1 text-2xl font-bold text-white">
                    {activePolicy.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePolicy(null)}
                  className="text-xs text-white/60 hover:text-white"
                >
                  Close
                </button>
              </div>

              <div className="mt-5 space-y-5">
                {activePolicy.sections.map((sec) => (
                  <div
                    key={sec.heading}
                    className="rounded-xl border border-white/10 bg-[#050507] p-4"
                  >
                    <h4 className="text-sm font-bold text-[#D8FF2A]">
                      {sec.heading}
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-white/75">
                      {sec.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D8FF2A]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
