import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { useRevealOnScroll } from "@temu-janji/shared";

function RevealHarness({ enabled = true }: { enabled?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useRevealOnScroll({ containerRef: ref, enabled });

  return (
    <div ref={ref} data-testid="reveal-root">
      <section data-reveal="" data-testid="reveal-item-1">
        Bagian Pertama
      </section>
      <section data-reveal="" data-testid="reveal-item-2">
        Bagian Kedua
      </section>
    </div>
  );
}

describe("useRevealOnScroll", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("mengamati elemen di luar viewport dengan IntersectionObserver dan memicu reveal sekali saat terlihat", () => {
    let observerCallback: IntersectionObserverCallback | null = null;
    const observeMock = vi.fn();
    const unobserveMock = vi.fn();
    const disconnectMock = vi.fn();

    class MockIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb;
      }
      observe = observeMock;
      unobserve = unobserveMock;
      disconnect = disconnectMock;
      takeRecords = () => [];
      root = null;
      rootMargin = "";
      thresholds = [];
    }

    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    // Simulasikan elemen kedua berada di bawah viewport
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        const isSecond = this.getAttribute("data-testid") === "reveal-item-2";
        return {
          top: isSecond ? 1400 : 100,
          bottom: isSecond ? 1600 : 300,
          left: 0,
          right: 360,
          width: 360,
          height: 200,
          x: 0,
          y: isSecond ? 1400 : 100,
          toJSON: () => ({}),
        };
      },
    );

    render(<RevealHarness />);

    const root = screen.getByTestId("reveal-root");
    const item1 = screen.getByTestId("reveal-item-1");
    const item2 = screen.getByTestId("reveal-item-2");

    expect(root.getAttribute("data-reveal-motion")).toBe("ready");
    expect(item1.getAttribute("data-reveal-state")).toBe("visible");
    expect(item2.getAttribute("data-reveal-state")).toBeNull();
    expect(observeMock).toHaveBeenCalledTimes(1);
    expect(observeMock).toHaveBeenCalledWith(item2);

    // Simulasikan item2 masuk viewport
    observerCallback!(
      [
        {
          isIntersecting: true,
          target: item2,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    );

    expect(item2.getAttribute("data-reveal-state")).toBe("visible");
    expect(unobserveMock).toHaveBeenCalledWith(item2);
  });

  it("langsung menampilkan seluruh elemen bila IntersectionObserver tidak tersedia (fallback aman)", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    render(<RevealHarness />);

    const root = screen.getByTestId("reveal-root");
    expect(root.getAttribute("data-reveal-motion")).toBeNull();
    expect(
      screen.getByTestId("reveal-item-1").getAttribute("data-reveal-state"),
    ).toBe("visible");
    expect(
      screen.getByTestId("reveal-item-2").getAttribute("data-reveal-state"),
    ).toBe("visible");
  });

  it("menghormati prefers-reduced-motion dengan langsung menampilkan seluruh elemen tanpa animasi", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    render(<RevealHarness />);

    const root = screen.getByTestId("reveal-root");
    expect(root.getAttribute("data-reveal-motion")).toBeNull();
    expect(
      screen.getByTestId("reveal-item-1").getAttribute("data-reveal-state"),
    ).toBe("visible");
    expect(
      screen.getByTestId("reveal-item-2").getAttribute("data-reveal-state"),
    ).toBe("visible");
  });
});
