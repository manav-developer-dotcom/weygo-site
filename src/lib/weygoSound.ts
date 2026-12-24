let audioCtx: AudioContext | null = null;
let lastPlayed = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a warm, subtle two-note chime strictly for the Weygo logo.
 */
export function playWeygoLogoSound(): void {
  const nowMs = Date.now();
  if (nowMs - lastPlayed < 300) return;
  lastPlayed = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.06, t);
  master.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  master.connect(ctx.destination);

  // Warm fundamental (F4 = 349.23 Hz)
  const osc1 = ctx.createOscillator();
  osc1.type = "sine";
  osc1.frequency.setValueAtTime(349.23, t);

  // Soft fifth (C5 = 523.25 Hz) arriving slightly after
  const osc2 = ctx.createOscillator();
  osc2.type = "sine";
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.001, t);
  g2.gain.exponentialRampToValueAtTime(0.45, t + 0.08);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  osc2.frequency.setValueAtTime(523.25, t + 0.06);

  osc1.connect(master);
  osc2.connect(g2);
  g2.connect(master);

  osc1.start(t);
  osc2.start(t + 0.06);
  osc1.stop(t + 0.56);
  osc2.stop(t + 0.56);
}

/**
 * Fires ONLY when clicking the Weygo logo (navbar logo, subpage logo, or hero wordmark).
 * Completely silent on all buttons, nav links, search, and other elements.
 */
export function initWeygoSound(): () => void {
  if (typeof document === "undefined") return () => {};

  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const logoEl = target.closest(
      'header a[href="/"], [aria-label*="weygo" i], [data-weygo-logo]'
    ) as HTMLElement | null;

    const text = (target.textContent || "").trim().toLowerCase();
    const isWordmark = text === "weygo" && !!target.closest("header, main, section");

    if (logoEl || isWordmark) {
      playWeygoLogoSound();
    }
  };

  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}
