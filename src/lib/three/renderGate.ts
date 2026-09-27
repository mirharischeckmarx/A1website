/**
 * Render gating for imperative rAF / WebGL loops.
 *
 * A gate answers one question for an animation loop: "should I draw right now?"
 * It is `false` while the container is scrolled offscreen (IntersectionObserver)
 * or the tab is hidden (visibilitychange). It also tracks the user's
 * `prefers-reduced-motion` setting, live.
 *
 * Framework-free on purpose so it can be created inside an existing
 * `useEffect` alongside three.js setup code and torn down in its cleanup.
 */

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export interface RenderGate {
  /** Container intersects the viewport (plus rootMargin). */
  readonly inView: boolean;
  /** Container is in view AND the document is visible. */
  readonly active: boolean;
  /** User prefers reduced motion. */
  readonly reducedMotion: boolean;
  /** Subscribe to any change of `active` / `reducedMotion`. Returns an unsubscribe fn. */
  subscribe(listener: () => void): () => void;
  /** Remove all observers/listeners. Safe to call more than once. */
  dispose(): void;
}

export interface RenderGateOptions {
  /** IntersectionObserver rootMargin; pre-warms slightly before entering view. */
  rootMargin?: string;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : false;
}

/**
 * Low-power heuristic: narrow viewport or few CPU cores.
 * Used to cap pixel ratio and trim particle/geometry counts.
 */
export function isLowPowerDevice(): boolean {
  if (typeof window === "undefined") return false;
  const narrow = window.innerWidth < 768;
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined;
  return narrow || (typeof cores === "number" && cores > 0 && cores <= 4);
}

/** devicePixelRatio capped at 1.5 on low-power devices, `desktopCap` otherwise. */
export function cappedPixelRatio(desktopCap = 2): number {
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  return Math.min(dpr, isLowPowerDevice() ? 1.5 : desktopCap);
}

export function createRenderGate(target: Element, options: RenderGateOptions = {}): RenderGate {
  const listeners = new Set<() => void>();
  // Assume visible until the observer reports otherwise, so first paint is never blank.
  let inView = true;
  let docVisible = typeof document === "undefined" ? true : !document.hidden;
  let reducedMotion = prefersReducedMotion();
  let disposed = false;

  const emit = () => {
    if (disposed) return;
    listeners.forEach((l) => l());
  };

  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        const next = entry.isIntersecting;
        if (next !== inView) {
          inView = next;
          emit();
        }
      },
      { rootMargin: options.rootMargin ?? "100px 0px" },
    );
    io.observe(target);
  }

  const onVisibility = () => {
    const next = !document.hidden;
    if (next !== docVisible) {
      docVisible = next;
      emit();
    }
  };
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);

  let mql: MediaQueryList | null = null;
  const onMotion = (e: MediaQueryListEvent) => {
    if (e.matches !== reducedMotion) {
      reducedMotion = e.matches;
      emit();
    }
  };
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    mql = window.matchMedia(REDUCED_MOTION_QUERY);
    mql.addEventListener?.("change", onMotion);
  }

  return {
    get inView() {
      return inView;
    },
    get active() {
      return inView && docVisible;
    },
    get reducedMotion() {
      return reducedMotion;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      listeners.clear();
      io?.disconnect();
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibility);
      mql?.removeEventListener?.("change", onMotion);
    },
  };
}

export interface RenderLoop {
  readonly gate: RenderGate;
  /**
   * Request a redraw outside the continuous loop — e.g. after a resize or a
   * user interaction while reduced motion is on. No-op while gated off.
   */
  invalidate(): void;
  /** Stop the loop and dispose the gate. */
  dispose(): void;
}

/**
 * Drive `frame` with requestAnimationFrame only while the gate is active.
 *
 * - Offscreen / hidden tab: no rAF is scheduled at all.
 * - Reduced motion: renders a single static frame when (re)entering view and
 *   on `invalidate()`, never continuously.
 *
 * `frame(time)` receives the rAF timestamp (ms).
 */
export function startRenderLoop(
  target: Element,
  frame: (time: number) => void,
  options: RenderGateOptions = {},
): RenderLoop {
  const gate = createRenderGate(target, options);
  let rafId = 0;
  let running = false;
  let disposed = false;

  const tick = (time: number) => {
    rafId = 0;
    if (disposed || !gate.active) {
      running = false;
      return;
    }
    frame(time);
    if (gate.reducedMotion) {
      running = false;
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  const schedule = () => {
    if (disposed || rafId) return;
    if (!gate.active) return;
    running = !gate.reducedMotion;
    rafId = requestAnimationFrame(tick);
  };

  const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    running = false;
  };

  const unsubscribe = gate.subscribe(() => {
    if (!gate.active) {
      stop();
      return;
    }
    // Became active, or motion preference flipped: (re)start or draw one still.
    if (!running) {
      stop();
      schedule();
    }
  });

  schedule();

  return {
    gate,
    invalidate() {
      // In continuous mode the next tick will pick up changes anyway.
      if (running) return;
      schedule();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      unsubscribe();
      gate.dispose();
    },
  };
}
