(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  if (reduced) document.body.classList.add("reduced");

  /* ----- cinematic intro hook: auto-progress, Enter, click, key, scroll ----- */
  var intro = document.getElementById("intro");
  var introDone = false;
  function dismissIntro() {
    if (introDone || !intro) return;
    introDone = true;
    /* sharp name first, then a light blur over the WHOLE screen for ~1s,
       then transition into the hero (joo correction 2026-12-17) */
    intro.classList.add("screen-blur");
    setTimeout(function () {
      intro.classList.add("done");
      document.body.classList.add("focus-pull");
      setTimeout(function () { document.body.classList.remove("focus-pull"); }, 1000);
      document.body.style.overflow = "";
      setTimeout(function () { if (intro.parentNode) intro.parentNode.removeChild(intro); }, 800);
      startHero();
    }, 1000);
  }
  if (intro) {
    if (reduced) {
      intro.parentNode.removeChild(intro);
      introDone = true;
    } else {
      document.body.style.overflow = "hidden";
      setTimeout(dismissIntro, 3200);
      var enterBtn = document.getElementById("introEnter");
      if (enterBtn) enterBtn.addEventListener("click", function (e) { e.stopPropagation(); dismissIntro(); });
      intro.addEventListener("click", dismissIntro);
      window.addEventListener("keydown", function onKey(e) {
        if (!introDone) { dismissIntro(); window.removeEventListener("keydown", onKey); }
      });
      window.addEventListener("wheel", function onWheel() {
        if (!introDone) { dismissIntro(); window.removeEventListener("wheel", onWheel); }
      }, { passive: true });
      window.addEventListener("touchmove", function onTouch() {
        if (!introDone) { dismissIntro(); window.removeEventListener("touchmove", onTouch); }
      }, { passive: true });
    }
  }

  /* ----- scroll reveal ----- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
  /* safety: never leave content hidden */
  setTimeout(function () {
    revealEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) el.classList.add("in");
    });
  }, 5000);

  /* ----- rotating roles (typing) ----- */
  var roles = ["Front-End Developer", "Java & C++ Programmer", "Robotics Builder", "Future AI Engineer", "Video Editor & Designer"];
  var roleEl = document.getElementById("roleText");
  var typingStarted = false;
  function startHero() {
    if (typingStarted || !roleEl) return;
    typingStarted = true;
    if (reduced) { roleEl.textContent = roles[0]; return; }
    var ri = 0, ci = roles[0].length, deleting = true;
    roleEl.textContent = roles[0];
    function tick() {
      var word = roles[ri];
      if (deleting) {
        ci--;
        roleEl.textContent = word.slice(0, ci);
        if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; setTimeout(tick, 320); return; }
        setTimeout(tick, 38);
      } else {
        word = roles[ri];
        ci++;
        roleEl.textContent = word.slice(0, ci);
        if (ci === word.length) { deleting = true; setTimeout(tick, 2100); return; }
        setTimeout(tick, 72);
      }
    }
    setTimeout(tick, 2200);
  }
  if (!intro || reduced) startHero();

  /* ----- animated counters ----- */
  var counters = document.querySelectorAll("[data-count]");
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (reduced) { el.textContent = target.toFixed(decimals); return; }
    var start = null, dur = 1500;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ----- marquee: duplicate for seamless loop ----- */
  var track = document.getElementById("marqueeTrack");
  if (track && !reduced) track.innerHTML += track.innerHTML;

  /* ----- project filter ----- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var projects = document.querySelectorAll(".project");
  var status = document.getElementById("filterStatus");
  var labels = { all: "all 8 projects", software: "3 software projects", web: "2 web & design projects", hardware: "3 hardware projects" };
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      var shown = 0;
      projects.forEach(function (card) {
        var show = f === "all" || card.getAttribute("data-cat") === f;
        card.classList.toggle("is-hidden", !show);
        if (show) { shown++; card.classList.add("in"); }
      });
      if (status) status.textContent = "Showing " + (labels[f] || shown + " projects");
    });
  });

  /* ----- mobile menu ----- */
  var burger = document.getElementById("burger");
  var navLinks = document.getElementById("navLinks");
  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----- scroll progress + active nav ----- */
  var bar = document.getElementById("progressBar");
  var sections = ["about", "skills", "projects", "certificates", "contact"].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var navAs = navLinks ? navLinks.querySelectorAll("a") : [];
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    var current = "";
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= 160) current = s.id; });
    navAs.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + current); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ----- lazy muted videos: play only in view ----- */
  var videos = document.querySelectorAll("[data-lazy-video]");
  if ("IntersectionObserver" in window && !reduced) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.play().catch(function () {}); }
        else { en.target.pause(); }
      });
    }, { threshold: 0.35 });
    videos.forEach(function (v) { vio.observe(v); });
  }

  /* ----- custom cursor ring + 3D tilt + parallax (fine pointer only) ----- */
  if (finePointer && !reduced) {
    var ring = document.querySelector(".cursor-ring");
    var dot = document.querySelector(".cursor-dot");
    var mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (dot) { dot.style.opacity = "1"; dot.style.transform = "translate(" + (mx - 3) + "px," + (my - 3) + "px)"; }
      if (ring) ring.style.opacity = "1";
    });
    (function cursorLoop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      if (ring) {
        var half = ring.offsetWidth / 2;
        ring.style.transform = "translate(" + (rx - half) + "px," + (ry - half) + "px)";
      }
      requestAnimationFrame(cursorLoop);
    })();
    document.querySelectorAll("a, button, .project, .skill-card").forEach(function (el) {
      el.addEventListener("mouseenter", function () { if (ring) ring.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { if (ring) ring.classList.remove("is-hover"); });
    });

    /* 3D tilt with glare */
    document.querySelectorAll(".project, .skill-card").forEach(function (card) {
      var glare = document.createElement("div");
      glare.className = "tilt-glare";
      card.appendChild(glare);
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.transform = "perspective(900px) rotateX(" + ((0.5 - py) * 9).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 11).toFixed(2) + "deg) translateY(-6px) scale(1.02)";
        card.style.setProperty("--gx", (px * 100) + "%");
        card.style.setProperty("--gy", (py * 100) + "%");
        card.style.setProperty("--mx", (px * 100) + "%");
        card.style.setProperty("--my", (py * 100) + "%");
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });

    /* magnetic buttons */
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        btn.style.transform = "translate(" + (dx * 7).toFixed(1) + "px," + (dy * 5 - 2).toFixed(1) + "px) scale(1.03)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });

    /* hero photo 3D parallax */
    var heroPhoto = document.querySelector(".hero-photo");
    var hero = document.querySelector(".hero");
    if (heroPhoto && hero) {
      hero.addEventListener("mousemove", function (e) {
        var px = e.clientX / window.innerWidth - 0.5;
        var py = e.clientY / window.innerHeight - 0.5;
        heroPhoto.style.transform = "rotateY(" + (px * 10).toFixed(2) + "deg) rotateX(" + (-py * 8).toFixed(2) + "deg)";
      });
      hero.addEventListener("mouseleave", function () { heroPhoto.style.transform = ""; });
    }
  }
})();

/* Living gradient: purple/blue glows drift with time and swap sides with scroll. */
(function () {
  var purple = document.querySelector(".glow-purple");
  var blue = document.querySelector(".glow-blue");
  if (!purple || !blue) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return; /* CSS gives a static, balanced gradient */
  var target = 0, current = 0, raf = null, running = false;
  function readScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }
  function frame(t) {
    if (!running) return;
    current += (target - current) * 0.045; /* smooth catch-up while scrolling */
    var vw = window.innerWidth / 100, vh = window.innerHeight / 100;
    var sway = Math.sin(t / 5200), sway2 = Math.cos(t / 6800);
    /* purple travels left -> right and down as you scroll; blue mirrors it */
    var px = (-4 + current * 58) * vw + sway * 3.2 * vw;
    var py = (current * 34) * vh + sway2 * 2.4 * vh;
    var bx = (4 - current * 58) * vw + sway2 * 3.2 * vw;
    var by = (-current * 34) * vh + sway * 2.4 * vh;
    purple.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px)";
    blue.style.transform = "translate(" + bx.toFixed(1) + "px," + by.toFixed(1) + "px)";
    /* hue balance shifts too: purple leads at top, blue takes over lower down */
    purple.style.opacity = (0.56 - current * 0.22 + sway * 0.04).toFixed(3);
    blue.style.opacity = (0.40 + current * 0.22 + sway2 * 0.04).toFixed(3);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!running && !document.hidden) { running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }
  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", readScroll);
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  readScroll(); current = target; start();
})();

/* v5: very light dust, button mouse-light, route rail */
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* light under the mouse on buttons */
  if (finePointer) {
    document.querySelectorAll(".btn, .btn-chip").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.setProperty("--bx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        btn.style.setProperty("--by", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      });
    });
  }

  /* route rail: fill + active stop */
  var railFill = document.getElementById("railFill");
  var railLinks = document.querySelectorAll(".route-rail a");
  if (railLinks.length) {
    var stops = ["map", "about", "skills", "projects", "certificates", "contact"]
      .map(function (id) { return document.getElementById(id); }).filter(Boolean);
    function railScroll() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (railFill) railFill.style.height = (p * 100) + "%";
      var current = "map";
      stops.forEach(function (s) { if (s.getBoundingClientRect().top <= window.innerHeight * 0.45) current = s.id; });
      railLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-rail") === current); });
    }
    window.addEventListener("scroll", railScroll, { passive: true });
    window.addEventListener("resize", railScroll);
    railScroll();
  }

  /* very light, simple dust: few, small, faint, slow */
  var canvas = document.getElementById("dust");
  if (!canvas || reduced) { if (canvas) canvas.style.display = "none"; return; }
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, parts = [], raf = null, running = false;
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    var count = W < 700 ? 16 : 34;
    parts = [];
    for (var i = 0; i < count; i++) {
      parts.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.6 + Math.random() * 0.9,
        a: 0.10 + Math.random() * 0.22,
        vy: -(0.05 + Math.random() * 0.10),
        ph: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.55 ? "196,181,253" : "147,197,253"
      });
    }
  }
  function frame(t) {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y += p.vy;
      p.x += Math.sin(t / 2400 + p.ph) * 0.08;
      if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
      var tw = 0.75 + 0.25 * Math.sin(t / 1600 + p.ph);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + p.hue + "," + (p.a * tw).toFixed(3) + ")";
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!running && !document.hidden) { running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  resize(); start();
})();
