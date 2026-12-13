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
    let observer: IntersectionObserver | undefined;

    const observeSections = () => {
      observer?.disconnect();
      const inset = Math.min(100, Math.round(window.innerHeight * 0.1));
      observer = new IntersectionObserver(
        (entries) => {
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

          const visibleSections = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visibleSections[0]) {
            setActiveSection(visibleSections[0].target.id);
          }
        },
        {
          rootMargin: `-${inset}px 0px -${inset}px 0px`,
          threshold: [0, 0.25, 0.5, 0.75, 1],
        },
      );

      sections.forEach((section) => observer?.observe(section));
    };

    const clearNavigationSelectionWhenOffscreen = () => {
      const navigatedTarget = navigatedSection.current
        ? document.getElementById(navigatedSection.current)
        : null;
      if (!navigatedTarget) {
        return;
      }

      const bounds = navigatedTarget.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
        navigatedSection.current = null;
      }
    };

    observeSections();
    window.addEventListener("resize", observeSections);
    window.addEventListener("scroll", clearNavigationSelectionWhenOffscreen, { passive: true });

    return () => {
      window.removeEventListener("resize", observeSections);
      window.removeEventListener("scroll", clearNavigationSelectionWhenOffscreen);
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
