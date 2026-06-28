// Năm hiện tại ở footer
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Dark/light toggle (lưu localStorage) =====
const toggle = document.getElementById("theme-toggle");
if (localStorage.getItem("theme") === "light") {
  document.documentElement.setAttribute("data-theme", "light");
  toggle.textContent = "☀️";
}
toggle.addEventListener("click", () => {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  if (isLight) {
    document.documentElement.removeAttribute("data-theme");
    toggle.textContent = "🌙";
    localStorage.setItem("theme", "dark");
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    toggle.textContent = "☀️";
    localStorage.setItem("theme", "light");
  }
});

// ===== Typing / rotating role text =====
const rotateEl = document.getElementById("rotate");
const words = ["backend systems", "APIs & services", "AWS infrastructure", "and lead projects"];
let wi = 0, ci = 0, deleting = false;
function typeLoop() {
  const word = words[wi];
  rotateEl.textContent = word.slice(0, ci);
  if (!deleting && ci < word.length) {
    ci++;
  } else if (deleting && ci > 0) {
    ci--;
  } else if (!deleting && ci === word.length) {
    deleting = true;
    return setTimeout(typeLoop, 1400);
  } else {
    deleting = false;
    wi = (wi + 1) % words.length;
  }
  setTimeout(typeLoop, deleting ? 50 : 100);
}
typeLoop();

// ===== Counter animate khi cuộn tới =====
function animateCounter(el) {
  const target = +el.dataset.target;
  const start = performance.now();
  const dur = 1200;
  function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(p * target);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ===== IntersectionObserver: reveal block + chạy bar + counter =====
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      e.target.querySelectorAll(".bar").forEach((b) => b.classList.add("run"));
      e.target.querySelectorAll(".num").forEach(animateCounter);
      io.unobserve(e.target);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".block").forEach((b) => io.observe(b));

// Counter ở hero (không nằm trong .block) chạy ngay khi vào màn hình
const heroIo = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll(".num").forEach(animateCounter);
      heroIo.unobserve(e.target);
    });
  },
  { threshold: 0.3 }
);
document.querySelectorAll(".counters").forEach((c) => heroIo.observe(c));

// ===== Scroll progress bar + back-to-top (gộp 1 listener) =====
const progress = document.getElementById("progress");
const toTop = document.getElementById("toTop");
function onScroll() {
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
  progress.style.width = scrolled * 100 + "%";
  toTop.classList.toggle("show", h.scrollTop > 400);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ===== Scrollspy: highlight menu theo section đang xem =====
const navLinks = [...document.querySelectorAll(".menu a")];
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("section[id]").forEach((s) => spy.observe(s));

// ===== Testimonials slider =====
(function () {
  const slider = document.getElementById("slider");
  if (!slider) return;
  const track = slider.querySelector(".slider-track");
  const slides = slider.querySelectorAll(".slide");
  const dotsWrap = document.getElementById("dots");
  let index = 0;

  // tạo dots
  slides.forEach((_, i) => {
    const d = document.createElement("button");
    d.className = "dot" + (i === 0 ? " active" : "");
    d.setAttribute("aria-label", "Go to slide " + (i + 1));
    d.addEventListener("click", () => go(i));
    dotsWrap.appendChild(d);
  });
  const dots = dotsWrap.querySelectorAll(".dot");

  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, k) => d.classList.toggle("active", k === index));
  }

  document.getElementById("prevBtn").addEventListener("click", () => { go(index - 1); reset(); });
  document.getElementById("nextBtn").addEventListener("click", () => { go(index + 1); reset(); });

  // auto-play, dừng khi hover
  let timer = setInterval(() => go(index + 1), 5000);
  function reset() { clearInterval(timer); timer = setInterval(() => go(index + 1), 5000); }
  slider.addEventListener("mouseenter", () => clearInterval(timer));
  slider.addEventListener("mouseleave", reset);

  // vuốt (swipe) trên mobile
  let startX = 0, dx = 0, swiping = false;
  slider.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX; dx = 0; swiping = true; clearInterval(timer);
  }, { passive: true });
  slider.addEventListener("touchmove", (e) => {
    if (swiping) dx = e.touches[0].clientX - startX;
  }, { passive: true });
  slider.addEventListener("touchend", () => {
    if (swiping && Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1));
    swiping = false; reset();
  });
})();

// ===== Tilt 3D khi rê chuột vào card (bỏ qua nếu giảm chuyển động / màn cảm ứng) =====
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasHover = window.matchMedia("(hover: hover)").matches;
if (!reduceMotion && hasHover) {
  const MAX = 9; // độ nghiêng tối đa (deg)
  document.querySelectorAll(".service, .card").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const rx = (e.clientX - r.left) / r.width;
      const ry = (e.clientY - r.top) / r.height;
      const px = rx - 0.5;
      const py = ry - 0.5;
      el.style.setProperty("--mx", rx * 100 + "%");
      el.style.setProperty("--my", ry * 100 + "%");
      el.style.transition = "transform 0.08s ease-out, box-shadow 0.25s, border-color 0.25s";
      el.style.transform =
        `rotateX(${-py * MAX}deg) rotateY(${px * MAX}deg) translateY(-8px) scale(1.02)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transition = "transform 0.4s ease, box-shadow 0.25s, border-color 0.25s";
      el.style.transform = "";
    });
  });
}
