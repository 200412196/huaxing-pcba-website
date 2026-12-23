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

  /* Factory weather chip — Open-Meteo, no API key, cached 30 min */
  const weatherNode = document.querySelector("[data-factory-weather]");
  if (weatherNode && "fetch" in window) {
    const WEATHER_KEY = "danta-weather-v1";
    const WEATHER_TTL = 30 * 60 * 1000;
    const weatherLine = (temp, humidity) => {
      let mood;
      if (humidity >= 70) mood = "湿度偏高，除湿机在加班";
      else if (humidity <= 40) mood = "空气干燥，静电防护在线";
      else mood = "湿度正好，贴片正舒服";
      return `龙岗车间 · ${Math.round(temp)}°C · 湿度 ${Math.round(humidity)}% · ${mood}`;
    };
    const paintWeather = (data) => {
      weatherNode.textContent = weatherLine(data.temperature, data.humidity);
      weatherNode.title = "实时天气来自 Open-Meteo";
      weatherNode.hidden = false;
    };
    let cached = null;
    try {
      cached = JSON.parse(window.localStorage.getItem(WEATHER_KEY) || "null");
    } catch (err) {
      cached = null;
    }
    if (cached && typeof cached.temperature === "number" && Date.now() - cached.at < WEATHER_TTL) {
      paintWeather(cached);
    } else {
      const controller = "AbortController" in window ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), 6500) : null;
      fetch("https://api.open-meteo.com/v1/forecast?latitude=22.72&longitude=114.25&current=temperature_2m,relative_humidity_2m&timezone=Asia%2FShanghai", controller ? { signal: controller.signal } : {})
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error("weather " + response.status))))
        .then((payload) => {
          const current = payload && payload.current;
          if (!current || typeof current.temperature_2m !== "number") return;
          const data = { temperature: current.temperature_2m, humidity: current.relative_humidity_2m, at: Date.now() };
          try {
            window.localStorage.setItem(WEATHER_KEY, JSON.stringify(data));
          } catch (err) {}
          paintWeather(data);
        })
        .catch(() => {})
        .finally(() => window.clearTimeout(timer));
    }
  }

  /* Hero circuit network — tiny canvas, mouse-reactive, desktop only */
  const netCanvas = document.getElementById("circuit-net");
  if (netCanvas && netCanvas.getContext && finePointer && !reduceMotion && window.innerWidth > 900) {
    const ctx = netCanvas.getContext("2d");
    const hero = netCanvas.closest(".hero") || netCanvas.parentElement;
    const pointer = { x: -9999, y: -9999, active: false };
    let nodes = [];
    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = 0;
    let visible = true;

    const seedNodes = () => {
      const count = Math.max(26, Math.min(64, Math.round((width * height) / 26000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        r: Math.random() < 0.18 ? 2.4 : 1.6,
        copper: Math.random() < 0.24,
        pulse: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      netCanvas.width = Math.round(width * dpr);
      netCanvas.height = Math.round(height * dpr);
      netCanvas.style.width = width + "px";
      netCanvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes();
    };

    const draw = (time) => {
      rafId = 0;
      if (!visible) return;
      const step = lastTime ? Math.min(40, time - lastTime) : 16;
      lastTime = time;
      ctx.clearRect(0, 0, width, height);
      const link = 132;
      const cursor = 170;

      for (const node of nodes) {
        node.x += node.vx * (step / 16);
        node.y += node.vy * (step / 16);
        if (node.x < -20) node.x = width + 20;
        if (node.x > width + 20) node.x = -20;
        if (node.y < -20) node.y = height + 20;
        if (node.y > height + 20) node.y = -20;
        if (pointer.active) {
          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < cursor && dist > 0.01) {
            const push = (1 - dist / cursor) * 0.55;
            node.x += (dx / dist) * push;
            node.y += (dy / dist) * push;
          }
        }
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = dx * dx + dy * dy;
          if (dist > link * link) continue;
          const alpha = (1 - Math.sqrt(dist) / link) * 0.3;
          ctx.strokeStyle = a.copper || b.copper
            ? `rgba(233, 161, 91, ${alpha.toFixed(3)})`
            : `rgba(201, 243, 106, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        if (pointer.active) {
          const dx = a.x - pointer.x;
          const dy = a.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < cursor) {
            const alpha = (1 - dist / cursor) * 0.42;
            ctx.strokeStyle = `rgba(201, 243, 106, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      for (const node of nodes) {
        node.pulse += step * 0.0016;
        const glow = 0.72 + Math.sin(node.pulse) * 0.22;
        ctx.fillStyle = node.copper
          ? `rgba(233, 161, 91, ${glow.toFixed(3)})`
          : `rgba(201, 243, 106, ${glow.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (!rafId && visible) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    start();
    window.addEventListener("resize", () => {
      resize();
      if (!rafId) start();
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }, { threshold: 0.05 });
      observer.observe(hero);
    }

    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      pointer.active = false;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        start();
      }
    });
  }

})();
