import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ActiveSectionNav from "@/components/active-section-nav";

const sectionIds = ["tasks", "runs", "evaluation", "failures", "artifacts"];
const sectionNames: Record<string, RegExp> = {
  tasks: /Tasks/,
  runs: /Runs & Progress/,
  evaluation: /Evaluation/,
  failures: /Failure Analysis/,
  artifacts: /Artifacts & Verification/,
};
const sectionStarts: Record<string, number> = {
  tasks: 900,
  runs: 1500,
  evaluation: 2100,
  failures: 2700,
  artifacts: 3300,
};

class MockIntersectionObserver {
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }

  observe() {}
  disconnect() {}
  unobserve() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("ActiveSectionNav", () => {
  it("updates the active link while scrolling through sections, including Artifacts", async () => {
    let scrollPosition = 0;
    const frameCallbacks: FrameRequestCallback[] = [];
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frameCallbacks.push(callback);
      return frameCallbacks.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => undefined);
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 844,
    });
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      get: () => scrollPosition,
    });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 0,
    });

    render(
      <>
        <ActiveSectionNav />
        <main
          id="overview"
          ref={(element) => {
            if (!element) return;
            element.getBoundingClientRect = () => ({
              x: 0,
              y: -scrollPosition,
              top: -scrollPosition,
              left: 0,
              right: 1000,
              bottom: 5000 - scrollPosition,
              width: 1000,
              height: 5000,
              toJSON: () => ({}),
            });
          }}
        >
          {sectionIds.map((id) => (
            <section
              id={id}
              key={id}
              ref={(element) => {
                if (!element) return;
                element.getBoundingClientRect = () => {
                  const top = sectionStarts[id] - scrollPosition;
                  return {
                    x: 0,
                    y: top,
                    top,
                    left: 0,
                    right: 1000,
                    bottom: top + 400,
                    width: 1000,
                    height: 400,
                    toJSON: () => ({}),
                  };
                };
              }}
            />
          ))}
        </main>
      </>,
    );

    fireEvent.click(screen.getByRole("link", { name: /Overview/ }));
    expect(screen.getByRole("link", { name: /Overview/ })).toHaveAttribute(
      "aria-current",
      "location",
    );

    for (const id of sectionIds) {
      scrollPosition = sectionStarts[id] - 130;
      await act(async () => {
        fireEvent.scroll(window);
        frameCallbacks.splice(0).forEach((callback) => callback(0));
      });
      expect(screen.getByRole("link", { name: sectionNames[id] })).toHaveAttribute(
        "aria-current",
        "location",
      );
    }

    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 3644,
    });
    scrollPosition = 2800;
    await act(async () => {
      fireEvent.scroll(window);
      frameCallbacks.splice(0).forEach((callback) => callback(0));
    });
    expect(
      screen.getByRole("link", { name: sectionNames.artifacts }),
    ).toHaveAttribute("aria-current", "location");
  });
});
