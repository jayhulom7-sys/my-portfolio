const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  const closeMenu = () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!navLinks.classList.contains("open")) return;
    if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
}

const themeToggle = document.querySelector(".theme-toggle");
if (themeToggle) {
  const themeLabel = themeToggle.querySelector(".theme-label");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  const setNightMode = (enabled, persist = false) => {
    document.body.classList.toggle("night-mode", enabled);
    themeToggle.setAttribute("aria-pressed", String(enabled));
    themeToggle.setAttribute("aria-label", `Switch to ${enabled ? "day" : "night"} mode`);
    if (themeLabel) themeLabel.textContent = enabled ? "Day mode" : "Night mode";
    if (themeColor) themeColor.setAttribute("content", enabled ? "#080d18" : "#f4f2eb");

    if (persist) {
      try {
        localStorage.setItem("portfolio-theme", enabled ? "night" : "day");
      } catch (error) {
        console.warn("Theme preference could not be saved:", error);
      }
    }
  };

  try {
    setNightMode(localStorage.getItem("portfolio-theme") === "night");
  } catch (error) {
    console.warn("Theme preference could not be loaded:", error);
    setNightMode(false);
  }

  themeToggle.addEventListener("click", () => {
    setNightMode(!document.body.classList.contains("night-mode"), true);
  });
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const contactForm = document.querySelector("#contact-form");
const contactFormStatus = document.querySelector("#contact-form-status");
const contactSubmit = contactForm?.querySelector(".contact-submit");
const contactSubmitLabel = contactForm?.querySelector(".contact-submit-label");

if (contactForm && contactFormStatus && contactSubmit && contactSubmitLabel) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    contactFormStatus.hidden = false;
    contactFormStatus.dataset.state = "";
    contactFormStatus.textContent = "Sending your message...";
    contactSubmit.disabled = true;
    contactSubmitLabel.textContent = "Sending...";
    contactForm.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(contactForm.action, {
        method: contactForm.method,
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });
      const result = await response.json();

      if (!response.ok || (result.success !== "true" && result.success !== true)) {
        throw new Error(result.message || "The form service could not accept your message.");
      }

      contactFormStatus.dataset.state = "success";
      contactFormStatus.textContent = "Successfully sent! Thank you for getting in touch.";
      contactForm.reset();
    } catch (error) {
      console.error("Contact form submission failed:", error);
      contactFormStatus.dataset.state = "error";
      contactFormStatus.textContent = "Sorry, your message could not be sent. Please try again later.";
    } finally {
      contactSubmit.disabled = false;
      contactSubmitLabel.textContent = "Send Message";
      contactForm.removeAttribute("aria-busy");
    }
  });
}

const portrait = document.querySelector(".portrait-overlay");
const heroPortraitSlot = document.getElementById("hero-portrait-slot");
const aboutPortraitSlot = document.getElementById("about-portrait-slot");

if (portrait && heroPortraitSlot && aboutPortraitSlot) {
  let portraitFrame = 0;
  const reducePortraitMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const updatePortraitPosition = () => {
    portraitFrame = 0;
    const heroRect = heroPortraitSlot.getBoundingClientRect();
    const aboutRect = aboutPortraitSlot.getBoundingClientRect();
    const transitionEnd = aboutRect.top + window.scrollY;
    const progress = Math.max(0, Math.min(1, window.scrollY / transitionEnd));
    const positionProgress = reducePortraitMotion.matches ? Number(progress >= 0.5) : progress;
    const lerp = (start, end) => start + (end - start) * positionProgress;

    portrait.style.left = `${lerp(heroRect.left, aboutRect.left)}px`;
    portrait.style.top = `${lerp(heroRect.top, aboutRect.top)}px`;
    portrait.style.width = `${lerp(heroRect.width, aboutRect.width)}px`;
    portrait.classList.toggle("is-about", progress >= 0.5);
  };

  const schedulePortraitUpdate = () => {
    if (!portraitFrame) portraitFrame = window.requestAnimationFrame(updatePortraitPosition);
  };

  window.addEventListener("scroll", schedulePortraitUpdate, { passive: true });
  window.addEventListener("resize", schedulePortraitUpdate);
  window.addEventListener("load", schedulePortraitUpdate, { once: true });
  updatePortraitPosition();
}

const projectFilters = [...document.querySelectorAll(".project-filter")];
const projectCards = [...document.querySelectorAll(".project-card")];
const projectCount = document.querySelector(".project-count");
const crmDetail = document.querySelector(".crm-detail");
const emailDetail = document.querySelector(".email-detail");
const projectGrid = document.querySelector(".project-grid");
const projectsMore = document.querySelector(".projects-more");
const moreProjectsToggle = document.querySelector(".projects-more-toggle");
const moreProjectsHeading = document.querySelector(".more-projects-heading");
const crmFilter = document.querySelector('.project-filter[data-filter="crm"]');
const emailFilter = document.querySelector('.project-filter[data-filter="email"]');
const crmImageCount = crmDetail.querySelectorAll(".crm-workflow-gallery img").length;
const emailImageCount = emailDetail.querySelectorAll(".email-gallery-group:not([aria-hidden]) figure:not([aria-hidden]) img").length;
let activeProjectFilter = "all";
let moreProjectsExpanded = false;
let crmDetailsOpen = false;
let emailDetailsOpen = false;

const renderProjects = () => {
  const showCrmDetails = crmDetailsOpen && activeProjectFilter === "crm";
  const showEmailDetails = emailDetailsOpen && activeProjectFilter === "email";
  const showProjectDetails = showCrmDetails || showEmailDetails;
  let visibleCount = 0;

  projectCards.forEach((card) => {
    const categories = card.dataset.categories.split(/\s+/);
    const inExpandedSet = moreProjectsExpanded || !card.dataset.extra;
    const matchesFilter = activeProjectFilter === "all" || categories.includes(activeProjectFilter);
    const visible = inExpandedSet && matchesFilter;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  moreProjectsHeading.hidden = !moreProjectsExpanded || showProjectDetails;
  crmDetail.hidden = !showCrmDetails;
  emailDetail.hidden = !showEmailDetails;
  projectGrid.hidden = showProjectDetails;
  projectsMore.hidden = showProjectDetails;
  moreProjectsToggle.textContent = moreProjectsExpanded ? "Show Fewer Projects" : "View More Projects";
  moreProjectsToggle.setAttribute("aria-expanded", String(moreProjectsExpanded));
  projectCount.textContent = showCrmDetails
    ? `Showing ${crmImageCount} CRM workflow images`
    : showEmailDetails
      ? `Showing ${emailImageCount} email design examples`
      : `Showing ${visibleCount} of ${projectCards.length} projects`;
};

const closeCrmDetails = () => {
  crmDetailsOpen = false;
  renderProjects();
  crmFilter.focus();
};

const closeEmailDetails = () => {
  emailDetailsOpen = false;
  renderProjects();
  emailFilter.focus();
};

projectFilters.forEach((button) => {
  button.addEventListener("click", () => {
    activeProjectFilter = button.dataset.filter;
    crmDetailsOpen = activeProjectFilter === "crm";
    emailDetailsOpen = activeProjectFilter === "email";

    projectFilters.forEach((filterButton) => {
      const active = filterButton === button;
      filterButton.classList.toggle("active", active);
      filterButton.setAttribute("aria-pressed", String(active));
    });

    renderProjects();
  });
});

moreProjectsToggle.addEventListener("click", () => {
  moreProjectsExpanded = !moreProjectsExpanded;
  renderProjects();
});

crmDetail.querySelector(".crm-detail-close").addEventListener("click", closeCrmDetails);
emailDetail.querySelector(".email-detail-close").addEventListener("click", closeEmailDetails);
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!crmDetail.hidden) closeCrmDetails();
  else if (!emailDetail.hidden) closeEmailDetails();
});

const sections = [...document.querySelectorAll("main section[id]")];
const navItems = [...document.querySelectorAll(".nav-links a")];
window.addEventListener("scroll", () => {
  let current = null;
  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 140) current = section;
  });
  if (!current) return;
  navItems.forEach((item) => item.classList.toggle("active", item.hash === `#${current.id}`));
});
