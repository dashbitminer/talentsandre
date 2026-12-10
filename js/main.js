(() => {
  const header = document.getElementById("header");
  const nav = document.getElementById("siteNav");
  const toggle = document.getElementById("navToggle");
  const year = document.getElementById("year");

  if (year) year.textContent = String(new Date().getFullYear());

  /* Email cloaking — not present as plain text in HTML */
  const decodeEmail = (encoded) => {
    try {
      return atob(encoded).split("").reverse().join("");
    } catch {
      return "";
    }
  };

  const emailLink = document.getElementById("emailLink");
  const emailText = document.getElementById("emailText");
  if (emailLink) {
    let mail = "";

    const showEmail = () => {
      if (mail) return mail;
      mail = decodeEmail(emailLink.getAttribute("data-e") || "");
      if (!mail) return "";
      emailLink.href = "mailto:" + mail;
      if (emailText) emailText.textContent = mail;
      emailLink.removeAttribute("data-e");
      return mail;
    };

    emailLink.addEventListener("mouseenter", showEmail);
    emailLink.addEventListener("focus", showEmail);
    emailLink.addEventListener("click", (e) => {
      const address = showEmail();
      if (!address) {
        e.preventDefault();
        return;
      }
      if (!String(emailLink.getAttribute("href") || "").startsWith("mailto:")) {
        e.preventDefault();
        window.location.href = "mailto:" + address;
      }
    });
  }

  /* Sticky header state */
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile navigation */
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      setOpen(open);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* Scroll reveal */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Services carousel (mobile/tablet) */
  const carousel = document.querySelector("[data-carousel]");
  if (!carousel) return;

  const track = carousel.querySelector("[data-track]");
  const slides = track ? Array.from(track.children) : [];
  const prevBtn = carousel.querySelector("[data-prev]");
  const nextBtn = carousel.querySelector("[data-next]");
  const dotsWrap = carousel.querySelector("[data-dots]");
  let index = 0;

  if (!track || slides.length === 0) return;

  const goTo = (i) => {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((slide, n) => slide.classList.toggle("is-active", n === index));
    if (dotsWrap) {
      dotsWrap.querySelectorAll("button").forEach((dot, n) => {
        dot.classList.toggle("is-active", n === index);
        dot.setAttribute("aria-current", n === index ? "true" : "false");
      });
    }
  };

  if (dotsWrap) {
    slides.forEach((_, n) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Ir al servicio ${n + 1}`);
      if (n === 0) dot.classList.add("is-active");
      dot.addEventListener("click", () => goTo(n));
      dotsWrap.appendChild(dot);
    });
  }

  prevBtn?.addEventListener("click", () => goTo(index - 1));
  nextBtn?.addEventListener("click", () => goTo(index + 1));

  let startX = 0;
  let deltaX = 0;
  track.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
      deltaX = 0;
    },
    { passive: true }
  );
  track.addEventListener(
    "touchmove",
    (e) => {
      deltaX = e.touches[0].clientX - startX;
    },
    { passive: true }
  );
  track.addEventListener("touchend", () => {
    if (Math.abs(deltaX) < 40) return;
    goTo(deltaX < 0 ? index + 1 : index - 1);
  });

  goTo(0);
})();
