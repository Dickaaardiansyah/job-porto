document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const navbar = document.getElementById("navbar");
  const navLinks = document.getElementById("nav-links");
  const toggle = document.querySelector(".nav-toggle");
  const progress = document.querySelector(".scroll-indicator");

  // Bar progres scroll dan efek navbar (satu listener, dibatasi requestAnimationFrame)
  let ticking = false;
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) {
      progress.style.width = (window.scrollY / max) * 100 + "%";
    }
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 60);
    }
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true },
  );
  onScroll();

  // Menu mobile
  function closeMenu() {
    if (!navLinks || !toggle) return;
    navLinks.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka menu");
  }

  if (navLinks && toggle) {
    toggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
    });

    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // Animasi muncul saat di-scroll, dengan jeda bertahap per kelompok
  const revealEls = document.querySelectorAll(".reveal");
  document
    .querySelectorAll(".skills-grid, .projects-grid, .timeline")
    .forEach((group) => {
      group.querySelectorAll(".reveal").forEach((el, i) => {
        el.style.setProperty("--d", `${(i % 4) * 0.1}s`);
      });
    });

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  // Tandai menu sesuai bagian yang sedang dilihat
  if ("IntersectionObserver" in window && navLinks) {
    const links = [...navLinks.querySelectorAll('a[href^="#"]')];
    const byId = new Map(
      links.map((a) => [a.getAttribute("href").slice(1), a]),
    );
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => l.removeAttribute("aria-current"));
          const active = byId.get(entry.target.id);
          if (active) active.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    byId.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  // Efek mengetik pada nama (teks asli tetap ada untuk pembaca layar dan jika JS mati)
  const heroTitle = document.getElementById("hero-name");
  const typed = heroTitle ? heroTitle.querySelector(".typed") : null;
  if (typed && !reduceMotion) {
    const fullText = typed.textContent;
    let index = 0;
    typed.textContent = "";
    heroTitle.classList.add("typing");

    const step = () => {
      index += 1;
      typed.textContent = fullText.slice(0, index);
      if (index < fullText.length) {
        setTimeout(step, 90);
      } else {
        setTimeout(() => heroTitle.classList.remove("typing"), 1800);
      }
    };
    setTimeout(step, 500);
  }

  // Tahun di footer
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Form kontak (Formspree)
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");

  if (form && status) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      status.dataset.state = "";
      status.textContent = "Mengirim pesan...";

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });

        if (!response.ok) throw new Error("Gagal mengirim");

        form.reset();
        status.dataset.state = "ok";
        status.textContent = "Pesan terkirim. Saya akan membalas lewat email.";
      } catch (error) {
        status.dataset.state = "error";
        status.textContent =
          "Pesan belum terkirim. Coba lagi, atau kirim langsung ke dickaardiansyah994@gmail.com.";
      } finally {
        button.disabled = false;
      }
    });
  }
});
