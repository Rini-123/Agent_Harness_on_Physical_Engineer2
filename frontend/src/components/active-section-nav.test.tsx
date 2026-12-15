import {
  act,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import ActiveSectionNav from "./active-section-nav";

const navigationItems = [
  { name: "Overview", href: "#overview" },
  { name: "Tasks", href: "#tasks" },
  { name: "Runs & Progress", href: "#runs" },
  { name: "Evaluation", href: "#evaluation" },
  { name: "Failure Analysis", href: "#failures" },
  { name: "Artifacts", href: "#artifacts" },
  { name: "Verification", href: "#verification" },
];

const sectionStarts: Record<string, number> = {
  tasks: 900,
  runs: 1500,
  evaluation: 2100,
  failures: 2700,
  artifacts: 3300,
  verification: 3900,
};

class MockIntersectionObserver {
  constructor(
    private readonly callback: IntersectionObserverCallback,
  ) {}

  observe() {
    this.callback(
      [],
      this as unknown as IntersectionObserver,
    );
  }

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
  it("renders all dashboard navigation links", () => {
    render(<ActiveSectionNav />);

    expect(
      screen.getByRole("navigation", {
        name: "Primary navigation",
      }),
    ).toBeInTheDocument();

    navigationItems.forEach(({ name, href }) => {
      expect(
        screen.getByRole("link", {
          name: new RegExp(name, "i"),
        }),
      ).toHaveAttribute("href", href);
    });
  });

  it("marks Overview as the initial active section", () => {
    render(<ActiveSectionNav />);

    expect(
      screen.getByRole("link", {
        name: /Overview/,
      }),
    ).toHaveAttribute("aria-current", "location");
  });

  it("updates the active section when a navigation link is clicked", () => {
    render(<ActiveSectionNav />);

    const verificationLink = screen.getByRole("link", {
      name: /Verification/,
    });

    fireEvent.click(verificationLink);

    expect(verificationLink).toHaveAttribute(
      "aria-current",
      "location",
    );

    expect(verificationLink).toHaveClass("is-active");

    expect(
      screen.getByRole("link", {
        name: /Overview/,
      }),
    ).not.toHaveAttribute("aria-current");
  });

  it("updates the active link while scrolling through all dashboard sections", async () => {
    let scrollPosition = 0;
    const frameCallbacks: FrameRequestCallback[] = [];

    vi.stubGlobal(
      "IntersectionObserver",
      MockIntersectionObserver,
    );

    vi.spyOn(
      window,
      "requestAnimationFrame",
    ).mockImplementation((callback) => {
      frameCallbacks.push(callback);
      return frameCallbacks.length;
    });

    vi.spyOn(
      window,
      "cancelAnimationFrame",
    ).mockImplementation(() => undefined);

    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 844,
    });

    Object.defineProperty(window, "scrollY", {
      configurable: true,
      get: () => scrollPosition,
    });

    Object.defineProperty(
      document.documentElement,
      "scrollHeight",
      {
        configurable: true,
        value: 5000,
      },
    );

    render(
      <>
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
          {Object.entries(sectionStarts).map(([id, start]) => (
            <section
              id={id}
              key={id}
              ref={(element) => {
                if (!element) return;

                element.getBoundingClientRect = () => {
                  const top = start - scrollPosition;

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

        <ActiveSectionNav />
      </>,
    );

    expect(
      screen.getByRole("link", {
        name: /Overview/,
      }),
    ).toHaveAttribute("aria-current", "location");

    for (const [id, start] of Object.entries(sectionStarts)) {
      scrollPosition = start - 130;

      await act(async () => {
        fireEvent.scroll(window);

        frameCallbacks
          .splice(0)
          .forEach((callback) => callback(0));
      });

      const item = navigationItems.find(
        (navigationItem) => navigationItem.href === `#${id}`,
      );

      expect(item).toBeDefined();

      expect(
        screen.getByRole("link", {
          name: new RegExp(item!.name, "i"),
        }),
      ).toHaveAttribute("aria-current", "location");
    }
  });

  it("includes a matching section target for every navigation link", () => {
    render(
      <>
        {navigationItems.map(({ href, name }) => (
          <section id={href.slice(1)} key={href}>
            {name}
          </section>
        ))}

        <ActiveSectionNav />
      </>,
    );

    navigationItems.forEach(({ href, name }) => {
      expect(
        document.getElementById(href.slice(1)),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("link", {
          name: new RegExp(name, "i"),
        }),
      ).toHaveAttribute("href", href);
    });
  });
});
