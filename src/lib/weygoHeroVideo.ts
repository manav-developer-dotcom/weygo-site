function mountCanvasFallback(host: HTMLElement, video: HTMLVideoElement): void {
  if (video.isConnected) {
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.remove();
  }

  if (host.querySelector("canvas[data-weygo-fallback='1']")) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("data-weygo-fallback", "1");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.opacity = "0.45";
  canvas.style.pointerEvents = "none";

  const ctx = canvas.getContext("2d");
  host.insertBefore(canvas, host.firstChild);

  const resize = () => {
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener("resize", resize, { passive: true });

  const streaks = [
    { x: 0.24, speed: 0.22, len: 140, color: "rgba(216, 255, 42, 0.35)" },
    { x: 0.46, speed: 0.31, len: 190, color: "rgba(255, 255, 255, 0.22)" },
    { x: 0.62, speed: -0.26, len: 160, color: "rgba(255, 120, 80, 0.25)" },
    { x: 0.78, speed: -0.19, len: 120, color: "rgba(216, 255, 42, 0.22)" },
  ];

  const start = performance.now();
  const draw = (now: number) => {
    const rect = host.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const elapsed = (now - start) / 1000;

    if (ctx) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, w, h);

      for (const s of streaks) {
        const span = h + s.len * 2;
        const travel = (((elapsed * s.speed * h) % span) + span) % span - s.len;
        const y = s.speed >= 0 ? travel : h - travel;
        const grad = ctx.createLinearGradient(0, y - s.len, 0, y + s.len);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(0.5, s.color);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(w * s.x - 2, y - s.len, 4, s.len * 2);
      }
    }

    window.requestAnimationFrame(draw);
  };

  window.requestAnimationFrame(draw);
}

function handleVideo(video: HTMLVideoElement): void {
  if (video.dataset.weygoGuarded === "1") return;
  video.dataset.weygoGuarded = "1";

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.disablePictureInPicture = true;
  video.controls = false;
  video.removeAttribute("controls");

  const host = (video.parentElement as HTMLElement | null) || video;
  let started = false;
  let fallbackTimer = 0;

  const markStarted = () => {
    started = true;
    if (fallbackTimer) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = 0;
    }
    const staleCanvas = host.querySelector("canvas[data-weygo-fallback='1']");
    if (staleCanvas) staleCanvas.remove();
  };

  const attemptPlay = () => {
    if (started || !video.isConnected) return;
    const p = video.play();
    if (p && typeof p.then === "function") {
      p.then(markStarted).catch(() => {
        // Leave timer to decide after cold-load grace period
      });
    }
  };

  video.addEventListener("playing", markStarted, { once: true });
  video.addEventListener("timeupdate", markStarted, { once: true });
  video.addEventListener("canplay", attemptPlay);
  video.addEventListener("loadeddata", attemptPlay);
  video.addEventListener(
    "error",
    () => {
      if (!started) mountCanvasFallback(host, video);
    },
    { once: true }
  );

  attemptPlay();

  // Cold-load grace period so first-time visitors see the real video instead of tripping early
  fallbackTimer = window.setTimeout(() => {
    if (started || !video.isConnected) return;
    if (!video.paused && video.readyState >= 2) {
      markStarted();
      return;
    }
    if (video.networkState === HTMLMediaElement.NETWORK_LOADING && video.readyState >= 1) {
      // Still downloading first frames; give one more grace check
      fallbackTimer = window.setTimeout(() => {
        if (!started && video.isConnected && (video.paused || video.currentTime === 0)) {
          mountCanvasFallback(host, video);
        }
      }, 2500);
      return;
    }
    mountCanvasFallback(host, video);
  }, 2600);
}

export function initWeygoHeroVideoGuard(): () => void {
  if (typeof document === "undefined") return () => {};

  document.querySelectorAll("video").forEach((v) => handleVideo(v as HTMLVideoElement));

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of Array.from(m.addedNodes)) {
        if (node instanceof HTMLVideoElement) {
          handleVideo(node);
        } else if (node instanceof HTMLElement) {
          node.querySelectorAll("video").forEach((v) => handleVideo(v as HTMLVideoElement));
        }
      }
    }
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
  return () => observer.disconnect();
}
