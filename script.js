const copyButton = document.querySelector("[data-copy-ip]");
const copyLabel = document.querySelector("[data-copy-label]");
const copyStatus = document.querySelector("[data-copy-status]");
const serverAddress = "play.glitchmc.qd.je";

copyButton.addEventListener("click", async () => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(serverAddress);
    } else {
      const temporaryInput = document.createElement("textarea");
      temporaryInput.value = serverAddress;
      temporaryInput.setAttribute("readonly", "");
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";
      document.body.append(temporaryInput);
      temporaryInput.select();
      const copied = document.execCommand("copy");
      temporaryInput.remove();
      if (!copied) throw new Error("Clipboard copy was denied");
    }
    copyLabel.textContent = "COPIED!";
    copyStatus.textContent = "SERVER IP COPIED TO CLIPBOARD";
  } catch (error) {
    copyStatus.textContent = "COPY FAILED — SELECT THE SERVER ADDRESS ABOVE";
    copyStatus.setAttribute("role", "alert");
  }

  window.setTimeout(() => {
    copyLabel.textContent = "COPY IP";
    copyStatus.removeAttribute("role");
  }, 2400);
});

const storeTabs = Array.from(document.querySelectorAll(".store__tab"));
const storePanels = new Map(
  Array.from(document.querySelectorAll(".store__panel"), (panel) => [panel.id, panel]),
);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let revealObserver = null;

function selectStoreTab(selectedTab, moveFocus = false) {
  for (const tab of storeTabs) {
    const isSelected = tab === selectedTab;
    const panel = storePanels.get(tab.getAttribute("aria-controls"));
    if (!panel) throw new Error(`Missing panel for store tab "${tab.id}"`);

    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    panel.hidden = !isSelected;

    if (isSelected) {
      if (!prefersReducedMotion) {
        panel.classList.remove("is-entering");
        window.requestAnimationFrame(() => panel.classList.add("is-entering"));
      }
      if (revealObserver) {
        panel.querySelectorAll(".store-item").forEach((item, index) => {
          item.style.setProperty("--reveal-delay", `${index * 70}ms`);
          revealObserver.observe(item);
        });
      }
    }
  }

  if (moveFocus) selectedTab.focus();
}

storeTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectStoreTab(tab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % storeTabs.length;
        break;
      case "ArrowLeft":
        nextIndex = (index - 1 + storeTabs.length) % storeTabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = storeTabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectStoreTab(storeTabs[nextIndex], true);
  });
});

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  revealObserver = new window.IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
  );

  document
    .querySelectorAll(
      ".founders__heading, .founder-card, .store__heading, .store__purchase, .store__tabs, .store-item",
    )
    .forEach((target) => {
      target.classList.add("scroll-reveal");
      if (target.classList.contains("store-item")) {
        const panel = target.closest(".store__panel");
        const cards = Array.from(panel.querySelectorAll(".store-item"));
        target.style.setProperty("--reveal-delay", `${cards.indexOf(target) * 70}ms`);
      }
      revealObserver.observe(target);
    });
}

if (!prefersReducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".store-item, .founder-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
      const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty("--tilt-x", `${(-vertical * 6).toFixed(1)}deg`);
      card.style.setProperty("--tilt-y", `${(horizontal * 8).toFixed(1)}deg`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  });

  const cursorGlow = document.createElement("span");
  cursorGlow.className = "cursor-glow";
  cursorGlow.setAttribute("aria-hidden", "true");
  document.body.append(cursorGlow);

  let cursorFrame = 0;
  let cursorX = 0;
  let cursorY = 0;

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      cursorX = event.clientX - 12;
      cursorY = event.clientY - 12;
      cursorGlow.classList.add("is-visible");

      if (!cursorFrame) {
        cursorFrame = window.requestAnimationFrame(() => {
          cursorGlow.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
          cursorFrame = 0;
        });
      }
    },
    { passive: true },
  );

  document.addEventListener("pointerover", (event) => {
    cursorGlow.classList.toggle("is-interactive", Boolean(event.target.closest?.("a, button")));
  });
  document.documentElement.addEventListener("pointerleave", () => {
    cursorGlow.classList.remove("is-visible", "is-interactive");
  });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    if (prefersReducedMotion) return;
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (!target) return;

    target.classList.remove("page-transition");
    window.requestAnimationFrame(() => {
      target.classList.add("page-transition");
      target.addEventListener(
        "animationend",
        () => target.classList.remove("page-transition"),
        { once: true },
      );
    });
  });
});
