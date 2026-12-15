/* The poster and stills stay fixed. Only abstract timelines and the atmosphere move. */
window.visuals = (() => {
  const $ = (s) => document.querySelector(s),
    hero = $("#embers"),
    map = $("#map"),
    h = hero.getContext("2d"),
    ctx = map.getContext("2d"),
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
    chapter = 0,
    beat = 0,
    b = 0,
    v = 0,
    quiet = matchMedia("(prefers-reduced-motion: reduce)").matches,
    dirty = true,
    t = 0,
    last = 0,
    raf = 0,
    showHero = true,
    showMap = false;
  function size(c, pen) {
    let d = Math.min(devicePixelRatio || 1, 1.75);
    c.width = Math.round(c.clientWidth * d);
    c.height = Math.round(c.clientHeight * d);
    pen.setTransform(d, 0, 0, d, 0, 0);
  }
  function resize() {
    size(hero, h);
    size(map, ctx);
    wake();
  }
  if (window.ResizeObserver) {
    let r = new ResizeObserver(resize);
    r.observe(hero);
    r.observe(map);
  } else window.addEventListener("resize", resize);
  if (window.IntersectionObserver) {
    let r = new IntersectionObserver((entries) => {
      for (let e of entries) {
        if (e.target === hero) showHero = e.isIntersecting;
        else showMap = e.isIntersecting;
      }
      wake();
    });
    r.observe(hero);
    r.observe(map);
  } else showMap = true;
  $("#home").addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || quiet) return;
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  });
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
        h.shadowColor = "#2aff95";
        h.shadowBlur = 8;
        h.beginPath();
        h.ellipse(x, py, rad * 0.62, rad * 1.85, 0.4 + Math.sin(t * 0.2 + q) * 0.46, 0, tau);
        h.fill();
        h.shadowBlur = 0;
      } else h.fillRect(x, py, rad, rad);
    }
    h.restore();
  }
  const mix = (a, b, f) => a + (b - a) * f,
    cl = (x) => Math.max(0, Math.min(x, 1));
  function chart() {
    let w = map.clientWidth,
      H = map.clientHeight;
    if (!w || !H) return;
    ctx.clearRect(0, 0, w, H);
    ctx.save();
    ctx.translate(w * 0.5, H * 0.5);
    let z = Math.min(w / 400, H / 115);
    ctx.scale(z, z);
    let c = guide[chapter].color,
      r = b / 3,
      p = t * 0.58;
    function dot(x, y, s, col = c, alpha = 1, blur = 10) {
      ctx.globalAlpha = cl(alpha);
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = blur * z;
      ctx.beginPath();
      ctx.arc(x, y, s, 0, tau);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    function line(points, col = c, alpha = 0.4, width = 1) {
      ctx.strokeStyle = col;
      ctx.globalAlpha = cl(alpha);
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let j = 0; j < points.length; j += 2) ctx.lineTo(points[j], points[j + 1]);
      ctx.stroke();
    }
    function oval(x, y, rx, ry, col = c, alpha = 0.44, turn = 0) {
      ctx.strokeStyle = col;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, turn, 0, tau);
      ctx.stroke();
    }
    function thread(x, y, X, Y, a, k = 1, wave = 0, col = c) {
      let A = [];
      const calc = (f) => [
        mix(x, X, f),
        mix(y, Y, f * f * (3 - 2 * f)) + wave * Math.sin(f * Math.PI) * Math.sin(f * 6 + p + k),
      ];
      for (let i = 0; i <= 40; i++) A.push(...calc(i / 40));
      line(A, col, a, 1.25);
      dot(...calc((p * 0.33 + k * 1.37) % 1), 1.8, col, a + 0.2, 5);
    }
    for (let i = 0; i < 76; i++)
      dot(
        (motes[i][0] - 0.5) * 380,
        (motes[i][1] - 0.5) * 106,
        1,
        "#aedbc1",
        0.06 + 0.08 * Math.abs(Math.sin(p * 0.6 + i)),
        0,
      );
    function point(x, y, col = c, s = 4) {
      oval(x, y, s + 7 + Math.sin(p * 2 + x) * 2, s + 7 + Math.sin(p * 2 + x) * 2, col, 0.36);
      dot(x, y, s, col);
      dot(x, y, s * 0.52, "#fff", 0.82, 0);
    }
    function orb(x, y, radius, col, phase) {
      for (let i = 0; i < 9; i++)
        oval(
          x,
          y,
          radius * (0.07 + 0.93 * Math.abs(Math.cos(i * 0.33 + phase))),
          radius,
          col,
          i === 8 ? 0.69 : 0.25,
          -0.38,
        );
      oval(x, y, radius, radius, col, 0.85);
      for (let i = 0; i < 44; i++) {
        let a = i * 2.4 + phase;
        dot(x + Math.sin(a) * radius * 1.23, y + Math.cos(a) * radius * 1.23, 1.15, col, 0.28, 2);
      }
    }
    if (chapter === 0) {
      for (let i = 0; i < 6; i++) {
        let y = (i - 2.5) * 17,
          arrive = cl((r * 5 - i * 0.5) * 0.45),
          x = 145;
        thread(-147, y, x, 0, 0.14 + arrive * 0.55, i, 8);
        point(-147, y, arrive > 0.05 ? c : "#68736c", 2.7);
      }
      orb(132, 0, 10 + r * 29, c, p);
      point(132, 0);
    } else if (chapter === 1) {
      for (let i = 0; i < 6; i++) {
        let side = i < 3 ? -1 : 1,
          j = (i % 3) - 1,
          Y = side * (6 + 33 * r) + j * 8;
        thread(-165, (i - 2.5) * 6, 150, Y, 0.63, i, 6, i < 3 ? "#ff9572" : c);
        point(150, Y, i < 3 ? "#ff9572" : c, 2.6);
      }
      point(-165, 0);
      line([-6, -33, -12, -7, 6, 2, -6, 32], "#bbcfde", 0.6 * r, 2);
    } else if (chapter === 2) {
      let colors = ["#aa72ff", "#4aabff", "#ff5860", "#ffa249", "#55f889", "#ffdf55"];
      for (let i = 0; i < 6; i++) {
        let a = (i * tau) / 6 + p * 0.23,
          x = (i - 2.5) * 56 * (1 - r) + r * 41 * Math.cos(a),
          y = Math.sin(a) * 41 * r;
        point(x, y, colors[i], 6);
        oval(x, y, 13, 16, colors[i], 0.45, a);
      }
      for (let j = 0; j < 100; j++) {
        let x = (j % 10) * 10 - 45 + (j % 2 ? 109 : -109),
          y = Math.floor(j / 10) * 9 - 42;
        dot(x, y, 1.45, c, (j % 2 ? 0.65 : 1 - cl((r - 0.7) * 3.5)) * cl((r - 0.55) * 4), 2);
      }
    } else if (chapter === 3) {
      thread(-165, 26, 165, 26, 0.62);
      [0, 1, 2, 3].forEach((i) => {
        let x = -150 + 60 * i;
        thread(103, 26, x, -32, 0.16 + 0.43 * cl(b), i, 7);
        point(x, -32, c, 3);
      });
      point(103, 26);
      if (r > 0.6) thread(144, 26, -146, -30, cl((b - 2) * 0.85), 6, 36, "#ffba77");
    } else if (chapter === 4) {
      for (let j = -14; j <= 14; j++) {
        let y = j * 3.45 * cl((b - Math.abs(j) * 0.043) * 0.77);
        let start = -175 + Math.abs(j) * 6;
        thread(
          start,
          0,
          169,
          y,
          0.25 + Math.abs(j % 4) * 0.12,
          j + 15,
          r * (13 + Math.cos(j * 1.2) * 7),
        );
        dot(169, y, 1.65);
      }
      point(-167, 0);
      point(-47, 0);
    } else if (chapter === 5) {
      let x = 97 - 69 * cl(1 - Math.abs(b - 1));
      orb(-x, 0, 42, c, p * 0.5);
      orb(x, 0, 42, "#68caff", -p * 0.5);
      thread(-x, 0, x, 0, 0.65, 1, 13);
      point(mix(-x, x, r), 0);
    } else if (chapter === 6) {
      for (let i = 0; i < 4; i++) {
        let x = (i - 1.5) * 86,
          col = ["#95caff", "#ffd77e", "#d795ff", "#50e5cb"][i];
        orb(x, 0, cl(b - i + 1) * 22 + 3, col, p + i);
        if (i > 0) thread(x - 59, 0, x - 27, 0, 0.45, i, 3, col);
      }
    } else if (chapter === 7) {
      for (let i = 0; i < 6; i++) {
        let a = (i * tau) / 6 + p * 0.29,
          rx = 145 - 107 * cl(b / 2);
        point(Math.cos(a) * rx, 38 * Math.sin(a), c, 3);
        thread(Math.cos(a) * rx, 38 * Math.sin(a), 0, 0, 0.36, i, 8);
      }
      let x = cl(b - 2) * 115;
      orb(x, 0, 13 + 20 * cl(b - 2), "#99ceff", p);
      point(0, 0);
    } else if (chapter === 8) {
      for (let j = 0; j < 4; j++) {
        let a = p * 0.25 + (j * tau) / 4;
        point(Math.sin(a) * 80, Math.cos(a) * 40);
        oval(0, 0, 83, 43, c, 0.15);
        thread(Math.sin(a) * 80, Math.cos(a) * 40, 0, 0, 0.32, j, 14);
      }
      point(0, 0, "#ffce89", 2 + cl(b) * 6);
      if (b > 2) {
        point(158, 0, "#67e497");
        thread(158, 0, 0, 0, b - 2, 3, 9, "#67e497");
      }
    } else {
      for (let i = -1; i <= 1; i++) {
        let X = i * (126 - 62 * r),
          col = ["#82b3ff", c, "#f0c57e"][i + 1];
        orb(X, 0, 33 + 6 * r, col, i + p * 0.26);
        if (i) thread(X, 0, 0, 0, 0.52, i + 3, 17, col);
      }
    }
    ctx.restore();
  }
  function frame(n) {
    raf = 0;
    let dt = Math.min(0.045, (n - last) / 1000 || 0.016);
    if (dt < 0.015 && !dirty) {
      raf = requestAnimationFrame(frame);
      return;
    }
    last = n;
    if (!quiet) t += dt;
    if (!quiet) {
      let step = dt / 3;
      for (let i = 0; i < 3; i++) {
        v += (240 * (beat - b) - 29 * v) * step;
        b = Math.max(0, Math.min(3, b + v * step));
        vx += (35 * (mx - dx) - 10 * vx) * step;
        vy += (35 * (my - dy) - 10 * vy) * step;
        dx += vx * step;
        dy += vy * step;
      }
    } else b = beat;
    if (showHero) dust();
    if (showMap) chart();
    dirty = false;
    if (!quiet && (showHero || showMap) && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", wake);
  resize();
  return {
    set(index, progress, manual = false) {
      if (chapter !== index || manual) {
        v = 0;
        b = progress;
      }
      chapter = index;
      beat = progress;
      wake();
    },
    quiet(q) {
      quiet = q;
      wake();
    },
  };
})();
