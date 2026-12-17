/* The poster and stills stay fixed. Only the atmosphere moves here. */
window.visuals = (() => {
  const $ = (s) => document.querySelector(s),
    hero = $("#embers"),
    h = hero.getContext("2d"),
    tau = Math.PI * 2;
  let seed = 8823;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const motes = Array.from({ length: 180 }, () => [random(), random(), random(), random(), random()]);
  let mx = 0,
    my = 0,
    dx = 0,
    dy = 0,
    vx = 0,
    vy = 0,
    quiet = matchMedia("(prefers-reduced-motion: reduce)").matches,
    dirty = true,
    t = 0,
    last = 0,
    raf = 0,
    showHero = true;
  function size(c, pen) {
    let d = Math.min(devicePixelRatio || 1, 1.25);
    c.width = Math.round(c.clientWidth * d);
    c.height = Math.round(c.clientHeight * d);
    pen.setTransform(d, 0, 0, d, 0, 0);
  }
  function resize() {
    size(hero, h);
    wake();
  }
  if (window.ResizeObserver) {
    let r = new ResizeObserver(resize);
    r.observe(hero);
  } else window.addEventListener("resize", resize);
  if (window.IntersectionObserver) {
    let r = new IntersectionObserver((entries) => {
      for (let e of entries) {
        if (e.target === hero) showHero = e.isIntersecting;
      }
      wake();
    });
    r.observe(hero);
  }
  $("#home").addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || quiet) return;
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  });
  // Bake the small soft halo once instead of running shadow filters per ember.
  const halo=document.createElement("canvas");
  halo.width=halo.height=32;
  const pen=halo.getContext("2d");
  const light=pen.createRadialGradient(16,16,0,16,16,16);
  light.addColorStop(0,"#2aff95ac");
  light.addColorStop(1,"#2aff9500");
  pen.fillStyle=light;
  pen.fillRect(0,0,32,32);
  function dust() {
    let w = hero.clientWidth,
      H = hero.clientHeight;
    h.clearRect(0, 0, w, H);
    h.save();
    h.globalCompositeOperation = "lighter";
    for (let [a, y, s, q, k] of motes) {
      let x = a * w + Math.sin(y * 33 + t * 0.14) * 15 + dx * 18 * k,
        iy = (((y + 1 - t * (0.012 + 0.03 * s)) % 1) + 1) % 1,
        py = iy * H + dy * 12 * k;
      let fade =
        (0.14 + Math.max(0, Math.sin(t * 0.79 + q * 100)) * 0.66) *
        Math.min(1, iy * 8, (1 - iy) * 7) *
        (a < 0.41 ? 0.34 : 1);
      let rad = 0.35 + 1.45 * Math.pow(k, 4);
      h.globalAlpha = fade;
      h.fillStyle = q > 0.24 ? "#6dffb3" : "#e2ffa5";
      if (k > 0.87) {
        h.drawImage(halo, x - 8, py - 8, 16, 16);
        h.beginPath();
        h.ellipse(x, py, rad * 0.62, rad * 1.85, 0.4 + Math.sin(t * 0.2 + q) * 0.46, 0, tau);
        h.fill();
      } else h.fillRect(x, py, rad, rad);
    }
    h.restore();
  }
  function frame(n) {
    raf = 0;
    let dt = Math.min(0.045, (n - last) / 1000 || 0.016);
    if (dt < 0.015 && !dirty) {
      raf = requestAnimationFrame(frame);
      return;
    }
    last = n;
    if (!showHero || document.hidden) return;
    if (!quiet) t += dt;
    if (!quiet) {
      let step = dt / 3;
      for (let i = 0; i < 3; i++) {
        vx += (35 * (mx - dx) - 10 * vx) * step;
        vy += (35 * (my - dy) - 10 * vy) * step;
        dx += vx * step;
        dy += vy * step;
      }
    }
    if (showHero) dust();
    dirty = false;
    if (!quiet && showHero && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", wake);
  resize();
  return {
    quiet(q) {
      quiet = q;
      wake();
    },
  };
})();
