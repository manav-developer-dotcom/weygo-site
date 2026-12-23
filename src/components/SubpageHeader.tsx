import { useState } from "react";

const PWA_URL = "https://weygo-pu.netlify.app";

const NAV_LINKS = [
  { label: "Search", href: "/", match: "/" },
  { label: "Split Ride", href: "/split-ride", match: "/split-ride" },
  { label: "Offer Seat", href: "/offer-seat", match: "/offer-seat" },
  { label: "How it works", href: "/how-it-works", match: "/how-it-works" },
  { label: "Split Fuel", href: "/earn-fuel", match: "/earn-fuel" },
  { label: "Safety", href: "/safety", match: "/safety" },
  { label: "FAQ", href: "/faq", match: "/faq" },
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

export default function SubpageHeader({ activePath }: { activePath: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#050505] px-4 pt-4 pb-2 sm:px-6" style={{ backdropFilter: "none", WebkitBackdropFilter: "none" }}>
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 rounded-full border border-white/15 bg-[#0b0c0e] px-5 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)] ">
        <a href="/" className="shrink-0">
          <WeygoLogo size="sm" />
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = link.match !== "/" && activePath === link.match;
            return (
              <a
                key={link.label}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition duration-200 ${
                  isActive
                    ? "bg-[#D8FF2A] font-semibold text-black"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <a
            href={PWA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-white/90 transition hover:border-white/35 hover:text-white"
          >
            Android APK
          </a>
          <a
            href={PWA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:text-[#D8FF2A]"
          >
            Log in
          </a>
          <a
            href={PWA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#D8FF2A] px-4 py-1.5 text-xs font-bold text-black transition hover:brightness-95"
          >
            Sign up
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white transition hover:border-[#D8FF2A]/60 xl:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="mx-auto mt-2 max-w-[1160px] rounded-3xl border border-white/15 bg-[#0b0c0e] p-4 xl:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = link.match !== "/" && activePath === link.match;
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#D8FF2A] font-semibold text-black"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
            <a
              href={PWA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Android APK
            </a>
            <a
              href={PWA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Log in
            </a>
            <a
              href={PWA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#D8FF2A] px-4 py-2 text-xs font-bold text-black"
            >
              Sign up
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
