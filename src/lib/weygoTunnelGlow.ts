interface EmberMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  accent: boolean;
}

function createFilmGrainTile(size = 140): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const img = g.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = Math.random();
    const tone = r > 0.52 ? 248 : 12;
    const a = Math.floor(Math.pow(Math.random(), 2.4) * 34);
    d[i] = tone;
    d[i + 1] = tone;
    d[i + 2] = tone;
    d[i + 3] = a;
  }
  g.putImageData(img, 0, 0);
  return c;
}

function findFooterElement(): HTMLElement | null {
  const native = document.querySelector("footer");
  if (native) return native as HTMLElement;

  // Fallback if the footer is a <div> / <section> instead of <footer>
  const nodes = Array.from(document.querySelectorAll("section, div"));
  for (let i = nodes.length - 1; i >= 0; i--) {
    const el = nodes[i] as HTMLElement;
    const t = (el.textContent || "").toLowerCase();
    if (
      t.includes("weygo") &&
      (t.includes("community guidelines") || t.includes("earn fuel")) &&
      el.getBoundingClientRect().height >= 180
    ) {
      return el;
    }
  }
  return null;
}

export function initWeygoTunnelGlow(): () => void {
  if (typeof document === "undefined") return () => {};

  let activeFooter: HTMLElement | null = null;
  let canvas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let grainPattern: CanvasPattern | null = null;
  let rafId = 0;
  let ro: ResizeObserver | null = null;

  let width = 1280;
  let height = 560;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let targetReveal = 0;
  let reveal = 0;
  let pointerX = 0.5;
  let smoothPointerX = 0.5;
  let pointerActive = false;

  const motes: EmberMote[] = Array.from({ length: 36 }, (_, i) => ({
    x: Math.random(),
    y: 0.58 + Math.random() * 0.42,
    vx: (Math.random() - 0.5) * 0.00012,
    vy: -0.00006 - Math.random() * 0.00015,
    size: 0.8 + Math.random() * 1.5,
    alpha: 0.18 + Math.random() * 0.42,
    phase: i * 0.85,
    accent: i % 3 === 0,
  }));

  const resize = () => {
    if (!activeFooter || !canvas || !ctx) return;
    width = Math.max(1, activeFooter.clientWidth || window.innerWidth || 1280);
    height = Math.max(1, activeFooter.clientHeight || 560);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const updateReveal = () => {
    if (!activeFooter) return;
    const rect = activeFooter.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const visibleRatio = (vh - rect.top) / Math.max(1, Math.min(vh * 0.85, rect.height * 0.85));
    const clamped = Math.min(Math.max(visibleRatio, 0), 1);
    targetReveal = clamped < 0.04 ? 0 : Math.pow(clamped, 1.2);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!activeFooter) return;
    const rect = activeFooter.getBoundingClientRect();
    if (e.clientY >= rect.top && e.clientY <= rect.bottom && e.clientX >= rect.left && e.clientX <= rect.right) {
      pointerActive = true;
      pointerX = Math.min(Math.max((e.clientX - rect.left) / Math.max(1, rect.width), 0.18), 0.82);
    } else {
      pointerActive = false;
    }
  };

  const start = performance.now();
  const render = (now: number) => {
    if (canvas && ctx && activeFooter) {
      const t = (now - start) * 0.001;
      reveal += (targetReveal - reveal) * 0.12;

      const goalX = pointerActive ? pointerX : 0.5 + Math.sin(t * 0.25) * 0.04;
      smoothPointerX += (goalX - smoothPointerX) * 0.045;

      if (reveal < 0.01) {
        canvas.style.opacity = "0";
      } else {
        canvas.style.opacity = Math.min(1, 0.3 + reveal * 0.7).toFixed(3);
        ctx.clearRect(0, 0, width, height);

        ctx.save();
        ctx.globalCompositeOperation = "screen";

        const bandGrad = ctx.createLinearGradient(0, height * 0.32, 0, height);
        bandGrad.addColorStop(0, "rgba(5, 5, 5, 0)");
        bandGrad.addColorStop(0.45, `rgba(46, 58, 18, ${(0.32 * reveal).toFixed(3)})`);
        bandGrad.addColorStop(0.82, `rgba(154, 186, 48, ${(0.36 * reveal).toFixed(3)})`);
        bandGrad.addColorStop(1, `rgba(216, 255, 42, ${(0.42 * reveal).toFixed(3)})`);
        ctx.fillStyle = bandGrad;
        ctx.fillRect(0, 0, width, height);

        const rimX = width * smoothPointerX;
        const rimY = height * 1.03;
        const rimRx = width * 0.64;
        const rimRy = height * 0.44;

        ctx.translate(rimX, rimY);
        ctx.scale(rimRx, rimRy);
        const rimGrad = ctx.createRadialGradient(0, 0, 0.04, 0, 0, 1);
        rimGrad.addColorStop(0, `rgba(248, 255, 251, ${(0.48 * reveal).toFixed(3)})`);
        rimGrad.addColorStop(0.35, `rgba(216, 255, 42, ${(0.36 * reveal).toFixed(3)})`);
        rimGrad.addColorStop(0.72, `rgba(104, 130, 36, ${(0.18 * reveal).toFixed(3)})`);
        rimGrad.addColorStop(1, "rgba(5, 5, 5, 0)");
        ctx.fillStyle = rimGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (const m of motes) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < 0.54) {
            m.y = 0.99;
            m.x = Math.random();
          }
          if (m.x < 0) m.x = 1;
          if (m.x > 1) m.x = 0;

          const fadeY = Math.min(Math.max((m.y - 0.54) / 0.3, 0), 1);
          const driftX = (smoothPointerX - 0.5) * 0.045;
          const px = (m.x + driftX) * width;
          const py = m.y * height;
          const pulse = 0.65 + 0.35 * Math.sin(t * 1.4 + m.phase);
          const a = m.alpha * pulse * fadeY * reveal;

          const dot = ctx.createRadialGradient(px, py, 0, px, py, m.size * 3.6);
          if (m.accent) {
            dot.addColorStop(0, `rgba(216, 255, 42, ${a.toFixed(3)})`);
            dot.addColorStop(1, "rgba(216, 255, 42, 0)");
          } else {
            dot.addColorStop(0, `rgba(248, 255, 252, ${a.toFixed(3)})`);
            dot.addColorStop(1, "rgba(248, 255, 252, 0)");
          }
          ctx.fillStyle = dot;
          ctx.beginPath();
          ctx.arc(px, py, m.size * 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (grainPattern) {
          ctx.save();
          ctx.globalAlpha = 0.34 + reveal * 0.34;
          ctx.fillStyle = grainPattern;
          ctx.fillRect(0, height * 0.35, width, height * 0.65);
          ctx.restore();
        }
      }
    }

    rafId = window.requestAnimationFrame(render);
  };

  const attach = () => {
    const found = findFooterElement();
    if (!found || found === activeFooter) return;

    document
      .querySelectorAll("[data-weygo-tunnel-canvas], [data-weygo-tunnel-torch], [data-weygo-tunnel-glow]")
      .forEach((el) => el.remove());

    activeFooter = found;
    if (window.getComputedStyle(activeFooter).position === "static") {
      activeFooter.style.position = "relative";
    }
    activeFooter.style.overflow = "hidden";
    activeFooter.style.isolation = "isolate";

    canvas = document.createElement("canvas");
    canvas.setAttribute("data-weygo-tunnel-canvas", "footer-horizon");
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "1";
    canvas.style.opacity = "0";
    canvas.style.transition = "opacity 240ms cubic-bezier(0.22, 1, 0.36, 1)";
    activeFooter.appendChild(canvas);

    for (const child of Array.from(activeFooter.children)) {
      const el = child as HTMLElement;
      if (el === canvas) continue;
      if (window.getComputedStyle(el).position === "static") {
        el.style.position = "relative";
      }
      el.style.zIndex = "2";
    }

    ctx = canvas.getContext("2d");
    if (ctx) {
      const grainTile = createFilmGrainTile(140);
      grainPattern = ctx.createPattern(grainTile, "repeat");
    }

    ro?.disconnect();
    ro = new ResizeObserver(() => resize());
    ro.observe(activeFooter);

    resize();
    updateReveal();
  };

  const observer = new MutationObserver(() => attach());
  observer.observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("scroll", updateReveal, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  attach();
  rafId = window.requestAnimationFrame(render);

  return () => {
    window.cancelAnimationFrame(rafId);
    observer.disconnect();
    ro?.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", updateReveal);
    window.removeEventListener("pointermove", onPointerMove);
    canvas?.remove();
  };
}
