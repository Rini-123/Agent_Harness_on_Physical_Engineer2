"use client";

import { useEffect, useRef, useState } from "react";

const navigation = [
  { name: "Overview", href: "#overview", mark: "01" },
  { name: "Tasks", href: "#tasks", mark: "02" },
  { name: "Runs & Progress", href: "#runs", mark: "03" },
  { name: "Evaluation", href: "#evaluation", mark: "04" },
  { name: "Failure Analysis", href: "#failures", mark: "05" },
  { name: "Artifacts & Verification", href: "#artifacts", mark: "06" },
];

export default function ActiveSectionNav() {
  const [activeSection, setActiveSection] = useState("overview");
  const navigatedSection = useRef<string | null>(null);

  useEffect(() => {
    const sections = navigation
      .map((item) => document.querySelector(item.href))
      .filter((section): section is Element => section !== null);
    const sectionVisibility = new Map<Element, { isVisible: boolean; top: number }>(
      sections.map((section) => [section, { isVisible: false, top: 0 }]),
    );
    let observer: IntersectionObserver | undefined;
    let observerInset: number | undefined;
    let scrollFrame = 0;

    const getObserverInset = () => Math.min(100, Math.round(window.innerHeight * 0.1));

    const updateActiveSection = () => {
      const inset = getObserverInset();
      const visibleBottom = window.innerHeight - inset;

      sections.forEach((section) => {
        const bounds = section.getBoundingClientRect();
        sectionVisibility.set(section, {
          isVisible: bounds.bottom > inset && bounds.top < visibleBottom,
          top: bounds.top,
        });
      });

      const navigatedTarget = navigatedSection.current
        ? document.getElementById(navigatedSection.current)
        : null;
      if (navigatedTarget) {
        const bounds = navigatedTarget.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
          return;
        }
        navigatedSection.current = null;
      }

      const activeCandidate = sections.reduce<Element | null>((candidate, section) => {
        const visibility = sectionVisibility.get(section);
        if (!visibility?.isVisible) {
          return candidate;
        }

        if (!candidate) {
          return section;
        }

        const candidateVisibility = sectionVisibility.get(candidate);
        if (
          candidateVisibility &&
          Math.abs(visibility.top - inset) <
            Math.abs(candidateVisibility.top - inset)
        ) {
          return section;
        }

        return candidate;
      }, null);

      if (activeCandidate) {
        setActiveSection((current) =>
          current === activeCandidate.id ? current : activeCandidate.id,
        );
      }
    };

    const observeSections = () => {
      const inset = getObserverInset();
      if (observer && observerInset === inset) {
        updateActiveSection();
        return;
      }

      observer?.disconnect();
      observerInset = inset;
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const current = sectionVisibility.get(entry.target);
            if (current) {
              sectionVisibility.set(entry.target, {
                ...current,
                isVisible: entry.isIntersecting,
              });
            }
          });
          updateActiveSection();
        },
        {
          rootMargin: `-${inset}px 0px -${inset}px 0px`,
          threshold: [0, 0.25, 0.5, 0.75, 1],
        },
      );

      sections.forEach((section) => observer?.observe(section));
      updateActiveSection();
    };

    const scheduleActiveSectionUpdate = () => {
      if (scrollFrame) {
        return;
      }
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        updateActiveSection();
      });
    };

    observeSections();
    window.addEventListener("resize", observeSections);
    window.addEventListener("scroll", scheduleActiveSectionUpdate, { passive: true });

    return () => {
      window.removeEventListener("resize", observeSections);
      window.removeEventListener("scroll", scheduleActiveSectionUpdate);
      if (scrollFrame) {
        window.cancelAnimationFrame(scrollFrame);
      }
      observer?.disconnect();
    };
  }, []);

  return (
    <nav className="primary-nav" aria-label="Primary navigation">
      {navigation.map((item) => {
        const isActive = activeSection === item.href.slice(1);

        return (
          <a
            key={item.href}
            href={item.href}
            className={`nav-link${isActive ? " is-active" : ""}`}
            aria-current={isActive ? "location" : undefined}
            onClick={() => {
              const sectionId = item.href.slice(1);
              navigatedSection.current = sectionId;
              setActiveSection(sectionId);
            }}
          >
            <span className="nav-index">{item.mark}</span>
            <span>{item.name}</span>
          </a>
        );
      })}
    </nav>
  );
}
