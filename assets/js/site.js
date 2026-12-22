/* 蛋挞！ — shared, dependency-free interactions. */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const header = document.querySelector("[data-header]");

  /* Sticky header state */
  if (header) {
    let headerScrolled = false;
    const setHeader = () => {
      const next = window.scrollY > 8;
      if (next === headerScrolled) return;
      headerScrolled = next;
      header.classList.toggle("is-scrolled", next);
    };
    setHeader();
    window.addEventListener("scroll", setHeader, { passive: true });
  }

  /* Mobile navigation */
  const navToggle = document.querySelector("[data-nav-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");

  if (navToggle && mobileMenu) {
    const setMenu = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      mobileMenu.classList.toggle("is-open", open);
      mobileMenu.hidden = !open;
      document.body.classList.toggle("menu-open", open);
      const label = navToggle.querySelector(".sr-only");
      if (label) label.textContent = open ? "Close menu" : "Open menu";
    };

    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") !== "true";
      setMenu(open);
    });

    mobileMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && navToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
      }
    });
  }

  /* Reveal on scroll — content is only hidden when JavaScript is available. */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -5% 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* Accessible tabs (used by the process lab) */
  document.querySelectorAll("[data-tabs]").forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length || !panels.length) return;

    const activate = (index, moveFocus = false) => {
      const next = (index + tabs.length) % tabs.length;
      tabs.forEach((tab, i) => {
        const selected = i === next;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (moveFocus) tabs[next].focus();
    };

    let current = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    /* The server-rendered markup already exposes the first tab and its panel;
       only touch the DOM here when a missing selection needs repairing. */
    if (current < 0) {
      current = 0;
      activate(current);
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(index));
      tab.addEventListener("keydown", (event) => {
        let target = null;
        switch (event.key) {
          case "ArrowRight":
          case "ArrowDown":
            target = index + 1;
            break;
          case "ArrowLeft":
          case "ArrowUp":
            target = index - 1;
            break;
          case "Home":
            target = 0;
            break;
          case "End":
            target = tabs.length - 1;
            break;
          default:
            return;
        }
        event.preventDefault();
        activate(target, true);
      });
    });
  });

  /* Spotlight border effect for bento cards */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-spotlight]").forEach((card) => {
      let frame = null;
      let px = 0;
      let py = 0;
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        px = event.clientX - rect.left;
        py = event.clientY - rect.top;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          card.style.setProperty("--mx", `${px}px`);
          card.style.setProperty("--my", `${py}px`);
          frame = null;
        });
      });
    });
  }

  /* Lightweight pointer parallax for the hero laboratory stage */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-parallax-zone]").forEach((zone) => {
      const layers = Array.from(zone.querySelectorAll("[data-parallax]"));
      if (!layers.length) return;
      let frame = null;
      let nx = 0;
      let ny = 0;

      const reset = () => {
        layers.forEach((layer) => {
          layer.style.transition = "transform 0.55s cubic-bezier(0.22, 0.61, 0.36, 1)";
          layer.style.transform = "translate3d(0, 0, 0)";
        });
      };

      zone.addEventListener("pointermove", (event) => {
        const rect = zone.getBoundingClientRect();
        nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          layers.forEach((layer) => {
            layer.style.transition = "none";
            const strength = Number(layer.dataset.parallax || 6);
            layer.style.transform = `translate3d(${(nx * strength).toFixed(2)}px, ${(ny * strength).toFixed(2)}px, 0)`;
          });
          frame = null;
        });
      });

      zone.addEventListener("pointerleave", reset);
    });
  }

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach((node) => {
    const year = String(new Date().getFullYear());
    if (node.textContent !== year) node.textContent = year;
  });

  /* Optional print buttons on resource guides */
  document.querySelectorAll("[data-print]").forEach((button) => {
    button.addEventListener("click", () => window.print());
  });
})();
