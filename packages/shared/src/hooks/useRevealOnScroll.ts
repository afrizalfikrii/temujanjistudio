import { useEffect, type RefObject } from "react";

export interface UseRevealOnScrollOptions {
  /** Container root yang berisi elemen `[data-reveal]`. */
  containerRef: RefObject<HTMLElement | null>;
  /** Aktifkan pengamatan scroll (misalnya setelah cover undangan dibuka). Default: true. */
  enabled?: boolean;
  /** Selector elemen target reveal di dalam container. Default: "[data-reveal]". */
  selector?: string;
  /** Threshold IntersectionObserver. Default: 0.12. */
  threshold?: number;
  /** Root margin IntersectionObserver. Default: "0px 0px -6% 0px". */
  rootMargin?: string;
}

function revealElement(el: Element) {
  el.setAttribute("data-reveal-state", "visible");
}

function revealAll(container: HTMLElement, selector: string) {
  container.removeAttribute("data-reveal-motion");
  const targets = container.querySelectorAll(selector);
  targets.forEach(revealElement);
}

/**
 * Hook ringan berbasis IntersectionObserver untuk memicu animasi reveal sekali
 * saat elemen masuk viewport, dengan fallback aman bila IntersectionObserver
 * tidak tersedia atau pengguna mengaktifkan `prefers-reduced-motion`.
 */
export function useRevealOnScroll({
  containerRef,
  enabled = true,
  selector = "[data-reveal]",
  threshold = 0.12,
  rootMargin = "0px 0px -6% 0px",
}: UseRevealOnScrollOptions) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (
      prefersReducedMotion ||
      typeof IntersectionObserver === "undefined"
    ) {
      revealAll(container, selector);
      return;
    }

    if (!enabled) {
      return;
    }

    const targets = Array.from(container.querySelectorAll(selector));
    if (targets.length === 0) return;

    container.setAttribute("data-reveal-motion", "ready");

    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight || 800;

    const pendingTargets: Element[] = [];
    for (const el of targets) {
      if (el.getAttribute("data-reveal-state") === "visible") continue;
      const rect = el.getBoundingClientRect();
      // Elemen yang sudah berada di dalam atau di atas viewport langsung tampil.
      if (rect.top <= viewportHeight * 0.96 && rect.bottom >= 0) {
        revealElement(el);
      } else {
        pendingTargets.push(el);
      }
    }

    if (pendingTargets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin },
    );

    for (const el of pendingTargets) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [containerRef, enabled, selector, threshold, rootMargin]);
}
