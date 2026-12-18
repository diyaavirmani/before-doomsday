"use strict";
const $ = (q) => document.querySelector(q),
  $$ = (q) => Array.from(document.querySelectorAll(q));
const icons = {
  clock: '<circle cx="12" cy="12" r="9.25"/><path d="M12 6.8V12l3.5 2.2"/>',
  adjust:
    '<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  grid: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><rect x="14" y="14" width="6.5" height="6.5" rx="1"/>',
  play: '<path fill="currentColor" stroke-width="1.2" d="M6.5 3.6q0-1.2 1-.55l13 8.35q.9.6 0 1.2l-13 8.35q-1 .65-1-.55Z"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 7v3"/>',
  prev: '<path d="M5 5v14M19 5v14L8 12Z" fill="currentColor"/>',
  next: '<path d="M19 5v14M5 5v14l11-7Z" fill="currentColor"/>',
  rewind: '<path d="M4 10a8 8 0 1 1 .5 6M4 4v6h6"/>',
  list: '<path d="M3 6h1m5 0h12M3 12h1m5 0h12M3 18h1m5 0h12"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  voice: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
};
const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name] +
  "</svg>";
$$("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const num = (n) => String(n).padStart(2, "0"),
  timecode = (n) => num(Math.floor(n / 60)) + ":" + num(Math.floor(n % 60)),
  bound = (v, min, max) => Math.max(min, Math.min(v, max));
const thumbnail = (n) => "media/covers/" + n + ".webp",
  asset = (n) => "media/" + n + ".webp",
  story = $("#story"),
  bar = $("#player"),
  dialog = $("#modal"),
  rail = $("#strip"),
  seek = $("#seek"),
  shortPlay = $("#shortPlay");
const KEY = "rewind:doomsday:v1",
  reduce = matchMedia("(prefers-reduced-motion: reduce)"),
  mobile = matchMedia("(max-width:700px)");
let saved = {},
  persistent = true;
try {
  saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
} catch {
  persistent = false;
}
const prefs = Object.assign(
    { motion: true, vibrate: false, voice: false, scale: 1, speed: 1 },
    saved.prefs,
  ),
  answered = saved.answered || {},
  seen = saved.seen || {};
let cursor = bound(Number(saved.cursor) || 0, 0, 3600),
  playing = false,
  current = -1,
  isStory = false,
  quiet = false,
  pending = false,
  saveId,
  toastID,
  freezeUntil = 0,
  anchor = null,
  reading = null,
  lastTick = 0,
  dragSeek = false,
  scrollTask = 0,
  viewMode = "cover";
const chOf = (i) => Math.floor(i / 5),
  offset = (i) => chOf(i) * 360 + 80 * (i % 5),
  duration = (i) => (i % 5 === 4 ? 40 : 80),
  indexAt = (t) => bound(Math.floor(t / 360) * 5 + Math.min(4, Math.floor((t % 360) / 80)), 0, 49);
const stages = guide.flatMap((ch, n) =>
  [...ch.scenes, { title: "Quick check" }].map((s, k) => ({ ...s, n, k })),
);
function save() {
  clearTimeout(saveId);
  if (!persistent) return;
  const p = pages[current];
  let loc = p && isStory ? (scrollY + inset() - p.offsetTop) / p.offsetHeight : null;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ cursor, answered, seen, prefs, loc, view: viewMode, rail: rail.scrollLeft }),
    );
  } catch {
    persistent = false;
  }
}
function later() {
  clearTimeout(saveId);
  saveId = setTimeout(save, 240);
}
function hint(text) {
  const el = $("#toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastID);
  toastID = setTimeout(() => el.classList.remove("show"), 2700);
}
function tap(ms = 9) {
  if (prefs.vibrate && navigator.vibrate) navigator.vibrate(ms);
}
let entrance = [];
function applyPrefs() {
  quiet = reduce.matches || !prefs.motion;
  document.documentElement.dataset.motion = quiet ? "off" : "on";
  if (quiet) entrance.forEach(effect => effect.cancel());
  document.documentElement.style.setProperty("--scale", prefs.scale);
  $(".pace").textContent = prefs.speed + "×";
  $(".pace").setAttribute("aria-label", "Playback speed " + prefs.speed + " times, change speed");
}
applyPrefs();
reduce.addEventListener?.("change", applyPrefs);
const jumpButton = (i, label, cls = "link") =>
  '<button class="' + cls + '" data-jump="' + i + '">' + label + "</button>";
const clipButton = (n) =>
  '<button class="outline" data-clip="' + n + '">' + icon("play") + "Official trailer</button>";
function renderCards() {
  rail.innerHTML = guide
    .map(
      (ch, n) =>
        '<button class="card" data-jump="' +
        n * 5 +
        '" aria-label="Chapter ' +
        (n + 1) +
        ", " +
        ch.title +
        '"><img alt="" draggable="false" decoding="async" fetchpriority="low" src="' +
        thumbnail(ch.cover) +
        '"><span class="num">' +
        num(n + 1) +
        "</span><strong>" +
        ch.title +
        '</strong><span class="viewed"></span></button>',
    )
    .join("");
}
renderCards();
const cards = $$(".card");
let pages = [], paragraphs = [];
// The overview and standalone film player don't need the 50 reading sections.
function ensureReader() {
  if (pages.length) return;
  $("#pages").innerHTML = stages
    .map(({ n, k, title, body }, i) => {
      let ch = guide[n],
        html =
          '<article tabindex="-1" class="scene' +
          (k === 4 ? " quiz" : "") +
          '" id="scene-' +
          i +
          '" aria-labelledby="title-' +
          i +
          '"><div class="cap">' +
          (k === 4 ? "QUICK CHECK" : "SCENE " + num(k + 1) + " / 04") +
          '<span class="dim">' +
          (k === 4 ? num(n + 1) + " / 10" : ch.years) +
          '</span></div><h3 id="title-' +
          i +
          '">' +
          (k === 4 ? ch.question : title) +
          "</h3>";
      if (k === 4)
        html +=
          '<div class="choices">' +
          ch.choices
            .map(
              (item, j) =>
                '<button data-choice="' +
                j +
                '" data-n="' +
                n +
                '"><span>' +
                ["A", "B", "C"][j] +
                "</span>" +
                item +
                "</button>",
            )
            .join("") +
          '</div><p class="response" role="status"></p><div class="ctas">' +
          jumpButton(i + 1, n === 9 ? "Finish recap" : "Next chapter", "solid") +
          clipButton(n) +
          '</div><div class="mini"><button data-source="' +
          n +
          '">' +
          icon("book") +
          " Chapter sources</button></div>";
      else
        html +=
          body
            .split("\n\n")
            .map((p) => "<p>" + p + "</p>")
            .join("") +
          '<div class="mini"><button data-watch="' + n + '" data-cut="' + k + '">' + icon("play") +
          ' Watch scene</button><button data-speak="' +
          i +
          '">' +
          icon("voice") +
          ' Listen</button><button data-faces="' +
          (n * 4 + k) +
          '">' +
          icon("grid") +
          ' Who’s who</button><button data-panel="terms">' +
          icon("book") +
          " Glossary</button></div>";
      return html + "</article>";
    })
    .join("");
  pages = $$(".scene");
  paragraphs = pages.map(page => {
    let total = 0;
    const parts = Array.from(page.querySelectorAll("p:not(.response)"), el => {
      total += el.textContent.length;
      return { el, end: total };
    });
    return { parts, total };
  });
  guide.forEach((_, n) => result(n));
}
const still = $("#still");
function showStill(n, s) {
  const ch = guide[n], src = asset(ch.imgs[s]);
  if (still.getAttribute("src") === src) return;
  // A new scene may be opened offline before its full-size art was cached.
  still.onerror = () => {
    still.onerror = null;
    still.src = thumbnail(ch.cover);
    still.alt = "Cover for " + ch.title;
  };
  still.src = src;
  still.alt = "Still for " + ch.scenes[s].title;
}
function prepareReader() {
  ensureReader();
  if (!still.hasAttribute("src")) showStill(0, 0);
}
if ("IntersectionObserver" in window) {
  const firstView = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    firstView.disconnect();
    prepareReader();
  });
  firstView.observe(story);
} else prepareReader();
function markCard(i) {
  const count = [0, 1, 2, 3, 4].filter(j => seen[i * 5 + j]).length;
  cards[i].lastElementChild.style.width = 20 * count + "%";
}
function result(n) {
  let sel = answered[n],
    ch = guide[n];
  if (!Number.isInteger(sel)) return;
  let p = pages[n * 5 + 4];
  p.querySelectorAll("[data-choice]").forEach((btn, i) => {
    btn.classList.toggle("right", i === ch.correct);
    btn.classList.toggle("wrong", sel === i && i !== ch.correct);
    btn.setAttribute("aria-pressed", sel === i);
    btn.firstChild.innerHTML =
      i === ch.correct ? icon("check") : i === sel ? icon("x") : ["A", "B", "C"][i];
  });
  p.querySelector(".response").textContent =
    (sel === ch.correct ? "Exactly. " : "The answer is " + ch.choices[ch.correct] + ". ") + ch.answer;
}
function progress() {
  let total = Object.keys(answered).length,
    right = guide.filter((ch, n) => answered[n] === ch.correct).length;
  $("#score").textContent = total
    ? right + " of " + total + " answered correctly. Revisit any of the ten questions below."
    : "Keep the ten key takeaways handy for the ride to the cinema.";
  $("#start span").textContent = Cinema.read() ? "Resume recap" : "Watch recap";
}
cards.forEach((_, n) => markCard(n));
progress();
function railControls() {
  const w = cards[1].offsetLeft - cards[0].offsetLeft,
    left = rail.scrollLeft;
  const first = left < 2, last = left + rail.clientWidth >= rail.scrollWidth - 2;
  const prev = $("#prev"), next = $("#next");
  if (prev.disabled !== first) prev.disabled = first;
  if (next.disabled !== last) next.disabled = last;
  const number = num(1 + bound(Math.round(left / w), 0, 9));
  if ($("#railnum").textContent !== number) $("#railnum").textContent = number;
}
let drag = null,
  stopClick = false;
function shiftRail(amount) {
  let w = cards[1].offsetLeft - cards[0].offsetLeft;
  rail.scrollBy({ left: w * amount, behavior: quiet ? "instant" : "smooth" });
}
rail.addEventListener(
  "scroll",
  () => {
    railControls();
    later();
  },
  { passive: true },
);
rail.addEventListener("pointerdown", (e) => {
  stopClick = false;
  if (e.pointerType !== "mouse" || e.button !== 0) return;
  drag = {
    x: e.clientX,
    y: e.clientY,
    sl: rail.scrollLeft,
    t: e.timeStamp,
    last: e.clientX,
    v: 0,
    id: e.pointerId,
    owned: false,
  };
});
rail.addEventListener("pointermove", (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  let delta = drag.x - e.clientX;
  if (!drag.owned) {
    if (Math.abs(delta) < 7) return;
    if (Math.abs(delta) < Math.abs(e.clientY - drag.y)) {
      drag = null;
      return;
    }
    rail.setPointerCapture(e.pointerId);
    rail.classList.add("dragging");
    drag.owned = stopClick = true;
  }
  drag.v = 0.65 * drag.v + (0.35 * (drag.last - e.clientX)) / Math.max(4, e.timeStamp - drag.t);
  drag.t = e.timeStamp;
  drag.last = e.clientX;
  rail.scrollLeft = drag.sl + delta;
});
function release(e) {
  if (!drag) return;
  let d = drag;
  drag = null;
  if (!d.owned) return;
  let w = cards[1].offsetLeft - cards[0].offsetLeft,
    vel = e.type === "pointerup" && e.timeStamp - d.t < 90 ? bound(d.v, -2, 2) : 0,
    left = rail.scrollLeft;
  rail.classList.remove("dragging");
  rail.scrollTo({
    left: Math.round((left + vel * 155) / w) * w,
    behavior: quiet ? "instant" : "smooth",
  });
  if (rail.hasPointerCapture(d.id)) rail.releasePointerCapture(d.id);
  setTimeout(() => (stopClick = false), 100);
}
for (let type of ["pointerup", "pointercancel", "lostpointercapture"])
  rail.addEventListener(type, release);
rail.addEventListener(
  "click",
  (e) => {
    if (stopClick && e.detail) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
rail.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    cards[bound(cards.indexOf(e.target) + (e.key === "ArrowRight" ? 1 : -1), 0, 9)].focus();
  }
});
railControls();
function inset() {
  return $("#top").offsetHeight + (mobile.matches ? $(".stage").offsetHeight : 0);
}
function avail() {
  return Math.max(60, innerHeight - inset() - bar.offsetHeight);
}
// Animate the reading column once per scene. Never move or resize the film still.
function revealScene(i) {
  entrance.forEach(effect => effect.cancel());
  if (quiet || dragSeek || !Element.prototype.animate) return;
  const parts = pages[i].querySelectorAll(".cap, h3, p:not(.response), .choices");
  entrance = Array.from(parts, (el, index) => el.animate(
    [{ opacity: .62, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
    { duration: 260, delay: index * 30, fill: "backwards", easing: "ease-out" },
  ));
}
function activate(i, animate = true) {
  if (current === i) return;
  if (current >= 0) pages[current].classList.remove("active");
  if (reading !== i) stopVoice();
  current = i;
  let { n, k } = stages[i],
    ch = guide[n],
    s = Math.min(k, 3);
  pages[i].classList.add("active");
  if ($("#chtitle").textContent !== ch.title) {
    $("#chno").textContent = "Chapter " + num(n + 1) + " / 10";
    $("#chtitle").textContent = ch.title;
    $("#nowlabel").textContent = num(n + 1) + " · " + ch.title;
    shortPlay.setAttribute("aria-label", "Play animated chapter for " + ch.title + " with English narration and captions");
  }
  showStill(n, s);
  $("#nowtitle").textContent = stages[i].title;
  if (animate) revealScene(i);
  if (!seen[i]) {
    seen[i] = true;
    markCard(n);
  }
}
let displayedSecond = -1;
function updateTime() {
  const t = Math.floor(cursor);
  if (!dragSeek && +seek.value !== t) seek.value = t;
  if (t === displayedSecond) return;
  displayedSecond = t;
  const elapsed = timecode(t);
  seek.style.setProperty("--pos", t / 36 + "%");
  seek.setAttribute("aria-valuetext", elapsed + " of 60:00");
  $("#time").textContent = elapsed + " / 60:00";
}
function setView(which) {
  if (which !== "cover") {
    stopIntro?.();
    ensureReader();
  }
  viewMode = which;
  isStory = which === "story";
  bar.hidden = !isStory;
  $("#top").classList.toggle("solidbg", scrollY > 30 || isStory);
  $("#homeNav").toggleAttribute("aria-current", !isStory);
  $("#chapterNav").toggleAttribute("aria-current", isStory);
  $(isStory ? "#chapterNav" : "#homeNav").setAttribute("aria-current", "page");
}
function sync() {
  pending = false;
  if (dialog.open || dragSeek) return;
  if (playing) return;
  if (performance.now() < freezeUntil) {
    $("#top").classList.toggle("solidbg", scrollY > 30 || isStory);
    return;
  }
  let y = scrollY + $("#top").offsetHeight;
  if (y + innerHeight * .2 >= story.offsetTop) ensureReader();
  let which =
    y + innerHeight * 0.2 < story.offsetTop
      ? "cover"
      : y + innerHeight * 0.24 >= $("#outro").offsetTop
        ? "end"
        : "story";
  if (which !== viewMode) {
    setView(which);
    if (which !== "story") {
      stopVoice();
      progress();
    }
  }
  $("#top").classList.toggle("solidbg", scrollY > 30 || isStory);
  if (isStory) {
    const top = inset(), yStart = scrollY + top;
    const room = Math.max(60, innerHeight - top - bar.offsetHeight);
    const line = yStart + room * 0.42;
    let lo = 0,
      hi = 49;
    while (lo < hi) {
      let m = (lo + hi + 1) >> 1;
      if (line >= pages[m].offsetTop) lo = m;
      else hi = m - 1;
    }
    if (
      current >= 0 &&
      Math.abs(lo - current) === 1 &&
      Math.abs(pages[Math.max(lo, current)].offsetTop - line) < 9
    )
      lo = current;
    // Read layout before changing the chapter image or text. Manual scrolling
    // already moves the story, so skip the separate scene entrance here.
    const pg = pages[lo];
    const fraction = (yStart - pg.offsetTop) / Math.max(pg.offsetHeight - room * 0.55, 1);
    cursor = offset(lo) + duration(lo) * bound(fraction, 0, 0.999);
    activate(lo, false);
    updateTime();
  } else if (which === "end") {
    cursor = 3600;
  }
  later();
}
function schedule() {
  if (!pending && !playing && !dialog.open && !dragSeek) {
    pending = true;
    requestAnimationFrame(sync);
  }
}
window.addEventListener("scroll", schedule, { passive: true });
let restoredWidth = innerWidth;
window.addEventListener("resize", () => {
  railControls();
  if (playing) {
    restoredWidth = innerWidth;
    return;
  }
  if (isStory && current >= 0 && Math.abs(restoredWidth - innerWidth) >= 2) {
    let page = pages[current],
      part = bound((cursor - offset(current)) / duration(current), 0, 1);
    freezeUntil = performance.now() + 180;
    cancelAnimationFrame(scrollTask);
    scrollTo(0, page.offsetTop - inset() + part * Math.max(0, page.offsetHeight - avail()));
  } else if (!dialog.open) schedule();
  restoredWidth = innerWidth;
});
function animateScroll(y, immediate = false) {
  cancelAnimationFrame(scrollTask);
  let from = scrollY,
    delta = y - from,
    start = performance.now();
  if (quiet || immediate || Math.abs(delta) > innerHeight * 1.55) {
    freezeUntil = start + 65;
    window.scrollTo(0, y);
    return;
  }
  freezeUntil = start + 410;
  function step(now) {
    let f = Math.min(1, (now - start) / 360);
    scrollTo(0, from + delta * (1 - (1 - f) ** 4));
    if (f < 1) scrollTask = requestAnimationFrame(step);
  }
  scrollTask = requestAnimationFrame(step);
}
function pause() {
  if (playing) {
    freezeUntil = performance.now() + 80;
    stopVoice();
  }
  playing = false;
  document.body.classList.remove("playing");
  $("#play").setAttribute("aria-label", "Play guided reading");
  $("#play").innerHTML = icon("play");
  clearTimeout(anim);
  save();
}
function interrupt() {
  if (dialog.open) return;
  freezeUntil = 0;
  cancelAnimationFrame(scrollTask);
  if (playing) pause();
}
function go(i, auto = false, at = offset(i), instant = false) {
  if (dialog.open) closePanel();
  cancelAnimationFrame(scrollTask);
  stopVoice();
  pause();
  if (i >= 50) {
    finish();
    return;
  }
  i = bound(i, 0, 49);
  const entering = !isStory;
  setView("story");
  cursor = bound(at, offset(i), offset(i) + duration(i) - 0.001);
  activate(i);
  updateTime();
  pages[i].focus({ preventScroll: true });
  let h = pages[i].offsetHeight;
  animateScroll(
    pages[i].offsetTop - inset() + Math.max(0, h - avail()) * ((cursor - offset(i)) / duration(i)),
    entering || instant || auto,
  );
  later();
  if (auto) play();
}
function finish() {
  pause();
  setView("end");
  cursor = 3600;
  progress();
  $("#outro").focus({ preventScroll: true });
  animateScroll($("#outro").offsetTop - $("#top").offsetHeight, true);
  later();
}
function home() {
  closePanel();
  interrupt();
  stopVoice();
  setView("cover");
  progress();
  animateScroll(0, true);
  $(".wordmark").focus({ preventScroll: true });
  later();
}
let anim = 0,
  focusP = null,
  voicedStep = -1;
function play() {
  stopVoice();
  cancelAnimationFrame(scrollTask);
  clearTimeout(anim);
  if (!isStory || cursor >= 3600) {
    go(indexAt(cursor >= 3600 ? 0 : cursor), true, cursor >= 3600 ? 0 : cursor, true);
    return;
  }
  playing = true;
  document.body.classList.add("playing");
  $("#play").setAttribute("aria-label", "Pause guided reading");
  $("#play").innerHTML = icon("pause");
  lastTick = performance.now();
  focusP?.classList.remove("lit");
  focusP = null;
  voicedStep = -1;
  tick(lastTick);
}
function tick(now) {
  if (!playing) return;
  const previous = cursor;
  cursor += bound((now - lastTick) / 1000, 0, 1) * prefs.speed;
  lastTick = now;
  if (cursor >= 3600) {
    finish();
    return;
  }
  const i = indexAt(cursor),
    pg = pages[i],
    elapsed = cursor - offset(i),
    fraction = elapsed / duration(i);
  let changed = i !== current;
  if (changed) {
    activate(i);
    pg.focus({ preventScroll: true });
  }
  const { parts, total } = paragraphs[i];
  const chars = bound((elapsed - 3) / 75, 0, 1) * total;
  const lit = parts.find(part => chars <= part.end)?.el ?? null;
  if (prefs.voice && voicedStep !== i) {
    voicedStep = i;
    speak(i, true, elapsed);
  }
  if (lit !== focusP) {
    focusP?.classList.remove("lit");
    lit?.classList.add("lit");
    focusP = lit;
  }
  // Guided reading spans an hour. Only move when a new pixel is due.
  const a = avail(), top = pg.offsetTop - inset(), range = Math.max(0, pg.offsetHeight - a);
  let y = top + range * bound((fraction - .08) / .79, 0, 1);
  if (quiet && lit) y = top + bound(lit.offsetTop - pg.offsetTop - a * .22, 0, range);
  if (quiet && !lit) y = top + (fraction < .5 ? 0 : range);
  const target = Math.round(y);
  if (Math.abs(scrollY - target) >= .5) window.scrollTo(0, target);
  updateTime();
  if (Math.floor(cursor / 5) !== Math.floor(previous / 5)) later();
  // Scroll through the middle 79% of a scene, with a pause at either end.
  const msPerPixel = duration(i) * .79 * 1000 / (Math.max(range, 1) * prefs.speed);
  const interval = quiet || !range ? 200 : bound(msPerPixel, 32, 160);
  anim = setTimeout(() => tick(performance.now()), interval);
}
for (let type of ["touchstart", "wheel", "pointerdown"])
  window.addEventListener(
    type,
    (e) => {
      if (!e.target.closest("#player,button,a,input,dialog,select")) interrupt();
    },
    { passive: true },
  );
window.addEventListener("pagehide", save);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pause();
    stopVoice();
    if (ac?.state === "running") ac.suspend();
  } else if (soundOn) ac?.resume().catch(() => {});
});
let autoRestore = false;
seek.addEventListener("pointerdown", () => {
  autoRestore = playing;
  pause();
  dragSeek = true;
});
seek.addEventListener("input", () => {
  if (!dragSeek) {
    autoRestore = playing;
    pause();
  }
  dragSeek = true;
  cursor = +seek.value;
  let i = indexAt(cursor);
  activate(i);
  updateTime();
  scrollTo(
    0,
    pages[i].offsetTop -
      inset() +
      (Math.max(0, pages[i].offsetHeight - avail()) * (cursor - offset(i))) / duration(i),
  );
});
function seekDone() {
  if (!dragSeek) return;
  dragSeek = false;
  freezeUntil = performance.now() + 100;
  if (cursor >= 3600) finish();
  else if (autoRestore) play();
  later();
}
for (let evt of ["change", "pointerup", "pointercancel", "blur"]) seek.addEventListener(evt, seekDone);
let soundOn = false,
  ac = null,
  volume;
function toggleSound() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      volume = ac.createGain();
      volume.gain.value = 0;
      volume.connect(ac.destination);
      [55, 82.41, 110, 130.81, 164.81, 220.6, 329.62].forEach((f, n) => {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          l = ac.createOscillator(),
          depth = ac.createGain();
        o.frequency.value = f;
        l.frequency.value = 0.027 + n * 0.006;
        g.gain.value = 0.08 / (n + 1);
        depth.gain.value = g.gain.value * 0.78;
        l.connect(depth).connect(g.gain);
        o.connect(g).connect(volume);
        o.start();
        l.start();
      });
    }
    soundOn = !soundOn;
    ac.resume().catch(() => {
      soundOn = false;
      soundUI();
      hint("Sound unavailable in this browser");
    });
    volume.gain.setTargetAtTime(soundOn ? 0.56 : 0, ac.currentTime, 0.14);
    soundUI();
  } catch {
    hint("Sound unavailable in this browser");
  }
}
function soundUI() {
  $(".sound").setAttribute("aria-pressed", soundOn);
  $("#soundText").textContent = soundOn ? "Sound on" : "Sound off";
}
let voiceToken = 0;
function stopVoice() {
  if (reading === null) return;
  const b = $('[data-speak="' + reading + '"]');
  if (b) b.innerHTML = icon("voice") + " Listen";
  voiceToken++;
  reading = null;
  window.speechSynthesis?.cancel();
}
function speak(i, guided = false, elapsed = 0) {
  if (!("speechSynthesis" in window)) {
    hint("Narration is unavailable. Read the story below.");
    return;
  }
  const was = reading;
  stopVoice();
  if (!guided) {
    pause();
    if (was === i) return;
  }
  const s = stages[i],
    token = ++voiceToken;
  reading = i;
  const btn = $('[data-speak="' + i + '"]');
  if (btn) btn.innerHTML = icon("pause") + " Stop listening";
  let parts = s.body
    ? [s.title, ...s.body.split(/(?<=[.!?])\s+/)]
    : [s.title, guide[s.n].question, ...guide[s.n].choices];
  if (guided && elapsed > 4) {
    let remain = parts.join(" ").length * (elapsed / duration(i));
    while (parts.length > 1 && remain > parts[0].length) {
      remain -= parts.shift().length + 1;
    }
  }
  function say() {
    if (voiceToken !== token) return;
    if (!parts.length) {
      stopVoice();
      return;
    }
    const line = parts.shift().replace(/\bThanos\b/g, "Thannoss");
    const utter = new SpeechSynthesisUtterance(line);
    // Use the same short /æ/ as in the recorded English narration.
    utter.lang = "en-US";
    const voices = speechSynthesis.getVoices().filter(v => v.localService && /^en[-_]/.test(v.lang));
    const voice = voices.find(v => /^en[-_]US$/i.test(v.lang)) || voices[0];
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    }
    utter.rate = (guided ? 0.88 : 0.94) * prefs.speed;
    utter.onend = say;
    utter.onerror = () => {
      if (voiceToken === token) {
        stopVoice();
        if (guided) {
          prefs.voice = false;
          applyPrefs();
        }
        hint("No speech voice available. The full text is here.");
      }
    };
    speechSynthesis.speak(utter);
  }
  say();
}

const inside = $("#inside");
const ext = (url, text, cls = "") =>
  '<a class="' + cls + '" href="' + url + '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
const names = {
  chapters: "Chapters",
  people: "Characters",
  terms: "Glossary",
  settings: "Your experience",
  review: "Ten things to remember",
  sources: "Sources & artwork",
  menu: "Explore",
};
// Keep names and definitions readable if the image is unavailable offline.
inside.addEventListener("error", event => {
  if (event.target.matches?.(".portrait, .person img, [data-person] img")) event.target.hidden = true;
}, true);
const galleries = { people, terms };
let galleryTop = 0,
  filter = "",
  query = "",
  lastPanel,
  refocus;
const specialLook = { id: "X1aFkAkFASk", start: 94, end: 103 };
let film, disposePreview, youtubeReady, stopIntro;
function loadYouTube() {
  if (window.YT?.Player) return Promise.resolve();
  if (!youtubeReady) {
    youtubeReady = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      window.onYouTubeIframeAPIReady = resolve;
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = () => {
        youtubeReady = null;
        script.remove();
        reject();
      };
      document.head.append(script);
    });
  }
  return youtubeReady;
}

// Show the official embed once per tab, after the cover has painted. Keep the
// poster and replay button available until YouTube confirms actual playback.
function startIntro() {
  const screen = $("#introScreen"), box = $("#introFilm");
  const connection = navigator.connection;
  if (viewMode !== "cover" || dialog.open || scrollY > 30 || quiet || document.hidden ||
      !navigator.onLine || connection?.saveData || /2g/.test(connection?.effectiveType) ||
      box.getBoundingClientRect().bottom > innerHeight) return;
  try {
    if (sessionStorage.getItem("rewind.intro")) return;
    sessionStorage.setItem("rewind.intro", "1");
  } catch { /* Private storage is optional. */ }

  let player, closed = false;
  const abort = new AbortController();
  const { signal } = abort;
  const skip = $("#skipIntro");
  let timer = setTimeout(stop, 6500);
  function stop() {
    if (closed) return;
    const focused = box.contains(document.activeElement);
    closed = true;
    clearTimeout(timer);
    abort.abort();
    box.setAttribute("inert", "");
    player?.destroy();
    screen.replaceChildren();
    stopIntro = null;
    if (focused) $(".preview").focus({ preventScroll: true });
  }
  stopIntro = stop;
  skip.addEventListener("click", stop, { signal });
  reduce.addEventListener?.("change", stop, { signal });
  window.addEventListener("scroll", () => { if (scrollY > 30) stop(); }, { passive: true, signal });
  window.addEventListener("pagehide", stop, { signal });
  document.addEventListener("visibilitychange", stop, { signal });
  document.addEventListener("keydown", e => { if (e.key === "Escape") stop(); }, { signal });
  loadYouTube().then(() => {
    if (closed) return;
    const target = document.createElement("div");
    screen.append(target);
    player = new YT.Player(target, {
      host: "https://www.youtube-nocookie.com",
      width: "100%", height: "100%",
      videoId: specialLook.id,
      playerVars: {
        start: specialLook.start, end: specialLook.end, playsinline: 1,
        rel: 0, origin: location.origin,
      },
      events: {
        onReady({target}) {
          if (closed) return;
          target.mute();
          target.playVideo();
        },
        onStateChange({data, target}) {
          if (closed) return;
          if (data === YT.PlayerState.ENDED) return stop();
          if (data === YT.PlayerState.PLAYING) {
            if (quiet || dialog.open || viewMode !== "cover") return stop();
            clearTimeout(timer);
            box.removeAttribute("inert");
            const remaining = specialLook.end - Math.max(specialLook.start, target.getCurrentTime());
            timer = setTimeout(stop, Math.max(0, remaining * 1000));
          } else if (data === YT.PlayerState.PAUSED && !box.hasAttribute("inert")) {
            clearTimeout(timer);
          }
        },
        onAutoplayBlocked: stop,
        onError: stop,
      },
    });
  }).catch(stop);
}
function watchPreview(frame) {
  let player, closed = false;
  const status = $("#previewStatus");
  let timeout = setTimeout(unavailable, 8000);
  function clearDeadline() {
    clearTimeout(timeout);
    timeout = null;
  }
  function unavailable() {
    if (closed) return;
    dispose();
    frame.remove();
    status.textContent = "The preview couldn’t play here.";
    status.classList.add("unavailable");
  }
  function dispose() {
    if (closed) return;
    closed = true;
    clearDeadline();
    player?.destroy();
  }
  function checkState({target, data}) {
    if (closed) return;
    const state = data ?? target.getPlayerState();
    if (state === YT.PlayerState.BUFFERING) {
      // A manual start after blocked autoplay needs a fresh deadline.
      if (timeout === null) timeout = setTimeout(unavailable, 8000);
      status.textContent = "Loading the preview…";
    } else if ([YT.PlayerState.PLAYING, YT.PlayerState.PAUSED, YT.PlayerState.ENDED].includes(state)) {
      clearDeadline();
      status.textContent = "";
    }
  }
  loadYouTube().then(() => {
    if (closed) return;
    player = new YT.Player(frame, {events: {
      onReady: checkState,
      onStateChange: checkState,
      onAutoplayBlocked() {
        if (closed) return;
        clearDeadline();
        status.textContent = "Marvel Entertainment · 1:34–1:43";
      },
      onError: unavailable,
    }});
  }).catch(unavailable);
  return dispose;
}
function closePanel() {
  if (!dialog.open) return;
  disposePreview?.();
  disposePreview = null;
  if (film) {
    film.destroy();
    film = null;
    dialog.classList.remove("cinema");
    if (soundOn && ac) volume.gain.setTargetAtTime(0.56, ac.currentTime, 0.14);
    progress();
  }
  inside.innerHTML = "";
  dialog.close();
  if (location.hash === "#glossary") history.replaceState(null, "", location.pathname + location.search);
  refocus?.focus({ preventScroll: true });
  later();
}
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  closePanel();
});
dialog.addEventListener("click", (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    closePanel();
});
function srcs(n) {
  let ch = guide[n];
  return (
    '<div class="links">' +
    [
      ...ch.sources,
      {
        label: ch.clip.by + " · Official trailer",
        url: "https://www.youtube.com/watch?v=" + ch.clip.id,
      },
    ]
      .map((s) => ext(s.url, s.label))
      .join("") +
    "</div>"
  );
}
function openPanel(type, n, back = false) {
  if (!dialog.open) {
    stopIntro?.();
    pause();
    stopVoice();
    refocus = document.activeElement;
    cancelAnimationFrame(scrollTask);
  }
  lastPanel = type;
  let html = "",
    title = names[type];
  if (type === "menu")
    html =
      '<button class="row" data-action="home">Overview</button>' +
      ["chapters", "people", "terms", "settings", "sources"]
        .map((t) => '<button class="row" data-panel="' + t + '">' + names[t] + "</button>")
        .join("");
  if (type === "chapters") html = watchlist.menu();
  const entries = galleries[type];
  if (entries) {
    if (!back) {
      filter = "All";
      query = "";
    }
    const kind = type === "people" ? "person" : "term";
    const prompt = type === "people" ? "Find a name or alias" : "Find a term or search its meaning";
    const groups = ["All", ...new Set(entries.map((entry) => entry[2]))];
    html =
      `<input class="search" type="search" aria-label="Search ${title}" placeholder="${prompt}">
       <div class="filters" role="group" aria-label="Filter ${title}">` +
      groups.map(group =>
        `<button data-filter="${group}" aria-pressed="${group === filter}">${group}</button>`
      ).join("") +
      '</div><div id="results">' +
      entries.map(([name, caption, , pic], i) =>
        `<button class="person" data-${kind}="${i}">
           <img alt="" loading="lazy" decoding="async" src="${asset(pic)}">
           <strong>${name}</strong><small>${caption}</small>
         </button>`
      ).join("") +
      '</div><p class="notice" role="status" hidden>No matches. Try another search or category.</p>';
  }
  if (type === "faces") {
    faceIdx = n;
    title = "Who’s who";
    html =
      '<p class="cap">' +
      guide[Math.floor(n / 4)].scenes[n % 4].title +
      "</p>" +
      faces[n]
        .map((idx) => {
          let [name, alias, group, pic] = people[idx];
          return (
            '<button class="row" data-person="' +
            idx +
            '"><img src="' +
            asset(pic) +
            '" alt=""><span><strong>' +
            name +
            "</strong><small>" +
            alias +
            " · " +
            group +
            "</small></span></button>"
          );
        })
        .join("") +
      '<button class="link" data-panel="people">All characters</button>';
  }
  if (type === "person" || type === "term") {
    const isTerm = type === "term";
    const [name, alias, group, pic, ch, s, info, alt = ""] = (isTerm ? terms : people)[n];
    title = name;
    html =
      '<img class="portrait" src="' +
      asset(pic) +
      '" alt="' + alt + '"><div class="cap">' +
      group +
      "</div><h3>" +
      alias +
      '</h3><p class="copy">' +
      info +
      '</p><div class="ctas">' +
      jumpButton(ch * 5 + s, "Read scene", "solid") +
      (isTerm
        ? '<button data-action="glossary" class="outline">Back to glossary</button>'
        : '<button data-action="cast" class="outline">Back to characters</button>') +
      "</div>";
  }
  if (type === "settings") {
    html =
      '<p class="copy">Play takes you through ten chapters in one hour at normal speed. Scroll or tap the story to pause. Use Listen beneath a scene for narration on supported devices.</p>' +
      '<label class="option"><span><strong>Text size</strong><small>Story and reference text</small></span><select data-pref="scale">' +
      [1, 1.15, 1.3, 1.55]
        .map(
          (v, j) =>
            '<option value="' +
            v +
            '" ' +
            (v === prefs.scale ? "selected" : "") +
            ">" +
            ["Default", "Large", "Larger", "Largest"][j] +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      '<label class="option"><span><strong>Reading pace</strong><small>At 0.75× the reading takes 80 minutes</small></span><select data-pref="speed">' +
      [0.75, 1, 1.25, 1.5]
        .map(
          (v) =>
            '<option value="' +
            v +
            '" ' +
            (v === prefs.speed ? "selected" : "") +
            ">" +
            v +
            "×</option>",
        )
        .join("") +
      "</select></label>" +
      '<label class="option"><span><strong>Motion</strong><small>' +
      (reduce.matches ? "Reduced by your device settings" : "Video intro, animated scenes and transitions") +
      '</small></span><input type="checkbox" data-pref="motion" ' +
      (!quiet ? "checked " : "") +
      (reduce.matches ? "disabled" : "") +
      "></label>" +
      ("speechSynthesis" in window
        ? '<label class="option"><span><strong>Narrate guided reading</strong><small>Read scenes aloud during play with your browser’s English voice. Sound controls the ambient music separately.</small></span><input type="checkbox" data-pref="voice" ' +
          (prefs.voice ? "checked" : "") +
          "></label>"
        : "") +
      (navigator.vibrate
        ? '<label class="option"><span><strong>Haptics</strong><small>Light taps when you choose an answer or explore a chapter</small></span><input type="checkbox" data-pref="vibrate" ' +
          (prefs.vibrate ? "checked" : "") +
          "></label>"
        : "") +
      '<div class="option"><div><strong>' +
      (persistent ? "Progress saved on this device" : "Session only") +
      "</strong><small>" +
      (persistent
        ? "Reopen the guide here to pick up where you stopped."
        : "Your browser blocked local storage.") +
      " " +
      $("#net").textContent +
      '</small></div></div><div class="mini"><button data-panel="sources">Sources & artwork</button><button data-action="restart">Restart journey</button></div>';
  }
  if (type === "sources") {
    html =
      '<p class="copy">An independent fan guide. The recap covers earlier films, shows and public promotional material. The last chapter separates Marvel’s announcements from questions for the cinema.</p><h3>Reading and viewing</h3>' +
      guide
        .map(
          (ch, i) =>
            "<details><summary>" + num(i + 1) + " · " + ch.title + "</summary>" + srcs(i) + "</details>",
        )
        .join("") +
      '<details><summary>Stills and key art</summary><p>Characters and film imagery belong to their respective owners. Cover artwork via HDQWalls. Illustrations include promotional images and fan art.</p><div class="links">' +
      ext("https://luma.com/codexlivedel", "Starry background · Luma") +
      Object.entries(credits)
        .map(([key, url]) => {
          let idx = guide.findIndex((ch) => ch.imgs.includes(key)),
            ch = guide[idx];
          return ext(
            url,
            (key === "doom5"
              ? "Cover · Doctor Doom"
              : idx < 0
                ? guide.find((c) => c.cover === key)?.title ||
                  people.find((p) => p[3] === key)?.[0] ||
                  terms.find((t) => t[3] === key)?.[0] ||
                  "Supplementary still"
                : ch.scenes[ch.imgs.indexOf(key)].title) +
              " · " +
              new URL(url).hostname.replace("www.", ""),
          );
        })
        .join("") +
      '</div></details><details><summary>Type and audio</summary><div class="links">' +
      ext("media/anton-OFL.txt", "Anton · SIL Open Font License") +
      ext("media/sans-OFL.txt", "DM Sans · SIL Open Font License") +
      "</div><p>Original ambient sound generated on this device. Listen uses your browser’s speech service. The animated chapters feature original artwork, synthesised effects and synthetic English narration.</p></details>";
  }
  if (type === "source") {
    title = guide[n].title;
    html = srcs(n);
  }
  if (type === "review") {
    html =
      '<p class="copy">A pocket guide to the choices that matter. Includes spoilers for earlier stories.</p>' +
      guide
        .map(
          (c, i) =>
            "<details><summary>" +
            num(i + 1) +
            " · " +
            c.title +
            '</summary><p class="copy">' +
            c.answer +
            "</p>" +
            jumpButton(i * 5, "Revisit chapter") +
            "</details>",
        )
        .join("");
  }
  if (type === "short") {
    if (!n) n = { n: bound(chOf(current), 0, guide.length - 1) };
    title = guide[n.n].title;
    dialog.classList.add("cinema");
  }
  if (type === "clip" || type === "preview") {
    // Replay remains available when the automatic intro was skipped or blocked.
    const preview = type === "preview";
    const v = preview
      ? { id: specialLook.id, title: "Doomsday · Special look", by: "Marvel Entertainment" }
      : clips[n];
    title = v.title;
    const params = new URLSearchParams({rel: "0"});
    if (preview) {
      params.set("start", specialLook.start);
      params.set("end", specialLook.end);
      params.set("playsinline", "1");
      params.set("autoplay", "1");
      params.set("enablejsapi", "1");
      params.set("origin", location.origin);
    }
    html =
      (navigator.onLine
        ? '<iframe class="video" title="Official Marvel video" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/' +
          v.id +
          "?" + params +
          '" allowfullscreen></iframe>'
        : "<p>You’re offline. Reconnect to watch this video.</p>") +
      (preview && navigator.onLine
        ? '<p id="previewStatus" role="status">Loading the nine-second clip from Marvel Entertainment…</p>'
        : "") +
      '<div class="mini">' +
      ext("https://www.youtube.com/watch?v=" + v.id + (preview ? "&t=" + specialLook.start + "s" : ""),
        preview ? "Open on YouTube at 1:34 ↗" : "Watch on YouTube · " + v.by, preview ? "outline" : "link") +
      "</div>";
  }
  $("#panelTitle").textContent = title;
  inside.innerHTML = html;
  if (entries) {
    $(".search").value = query;
    results();
  }
  if (!dialog.open) dialog.showModal();
  if (type === "preview" && inside.querySelector("iframe")) {
    disposePreview = watchPreview(inside.querySelector("iframe"));
  }
  if (type === "short") {
    if (soundOn && ac) volume.gain.setTargetAtTime(0, ac.currentTime, 0.045);
    film = Cinema.mount(inside, { ...n, quiet });
  }
  dialog.scrollTop = 0;
  $(".dialogHead button").focus({ preventScroll: true });
  if (entries && back) {
    dialog.scrollTop = galleryTop;
    $("#results").children[n]?.focus({ preventScroll: true });
  }
}
function results() {
  // Keep the existing image elements while typing or switching categories.
  const q = query.toLowerCase().trim();
  const cards = $("#results").children;
  let matches = 0;
  galleries[lastPanel].forEach(([name, caption, group, , , , info], i) => {
    const fields = [name, caption, group];
    if (lastPanel === "terms") fields.push(info);
    const show = (filter === "All" || group === filter) && fields.join(" ").toLowerCase().includes(q);
    cards[i].hidden = !show;
    if (show) matches++;
  });
  $("#inside .notice").hidden = matches > 0;
}
inside.addEventListener("input", (e) => {
  if (e.target.matches(".search")) {
    query = e.target.value;
    results();
  }
});
inside.addEventListener("change", (e) => {
  let el = e.target;
  if (!el.dataset.pref) return;
  let p = pages[current],
    ratio = isStory ? (scrollY + inset() - p.offsetTop) / p.offsetHeight : 0;
  prefs[el.dataset.pref] = el.type === "checkbox" ? el.checked : +el.value;
  applyPrefs();
  if (isStory) scrollTo(0, p.offsetTop - inset() + ratio * p.offsetHeight);
  save();
  tap();
});
let entryIdx = 0,
  faceIdx = -1;
document.addEventListener("click", (e) => {
  let el = e.target.closest("button,a");
  if (!el) return;
  const d = el.dataset;
  if (el.getAttribute("href") === "#home") {
    e.preventDefault();
    home();
    return;
  }
  if (d.action || d.jump || d.panel || d.choice) tap();
  if (d.watch !== undefined) {
    const id = d.watch;
    const n = id === "quick" ? 3 : Number(id) || 0;
    const mark = id === "resume" && Cinema.read();
    openPanel("short", {
      n, t: episodes[n].scenes[Number(d.cut) || 0].at, ...mark,
      quick: id === "quick", all: id === "all" || id === "resume"
    });
    return;
  }
  if (d.panel) {
    faceIdx = -1;
    openPanel(d.panel);
    return;
  }
  if (d.faces !== undefined) {
    openPanel("faces", +d.faces);
    return;
  }
  if (d.jump !== undefined) {
    e.preventDefault();
    go(+d.jump);
    return;
  }
  if (d.clip !== undefined) {
    openPanel("clip", +d.clip);
    return;
  }
  if (d.person !== undefined || d.term !== undefined) {
    if (galleries[lastPanel]) galleryTop = dialog.scrollTop;
    entryIdx = Number(d.term ?? d.person);
    openPanel(d.term !== undefined ? "term" : "person", entryIdx);
    return;
  }
  if (d.source !== undefined) {
    openPanel("source", +d.source);
    return;
  }
  if (d.filter) {
    filter = d.filter;
    $$("[data-filter]").forEach((item) => item.setAttribute("aria-pressed", item === el));
    results();
    return;
  }
  if (d.speak !== undefined) {
    speak(+d.speak);
    return;
  }
  if (d.choice !== undefined) {
    pause();
    answered[d.n] = +d.choice;
    result(+d.n);
    progress();
    save();
    let response = el.closest("article").querySelector(".response");
    if (response.getBoundingClientRect().bottom > innerHeight - bar.offsetHeight - 8)
      response.scrollIntoView({ behavior: quiet ? "instant" : "smooth", block: "center" });
    return;
  }
  switch (d.action) {
    case "home":
      home();
      break;
    case "close":
      closePanel();
      break;
    case "glossary":
      openPanel("terms", entryIdx, true);
      break;
    case "cast":
      if (faceIdx >= 0) openPanel("faces", faceIdx);
      else openPanel("people", entryIdx, true);
      break;
    case "sound":
      toggleSound();
      break;
    case "start":
      if (cursor >= 3599) cursor = 0;
      go(indexAt(cursor), true, cursor, true);
      break;
    case "read":
      go(0);
      break;
    case "restart":
      go(0, true, 0, true);
      break;
    case "right":
      shiftRail(1);
      break;
    case "left":
      shiftRail(-1);
      break;
    case "pause":
      playing ? pause() : play();
      break;
    case "back":
      go(Math.max(0, current - 1), playing);
      break;
    case "forward":
      go(current + 1, playing);
      break;
    case "speed": {
      let speeds = [0.75, 1, 1.25, 1.5];
      prefs.speed = speeds[(speeds.indexOf(prefs.speed) + 1) % speeds.length];
      applyPrefs();
      if (playing && prefs.voice) {
        stopVoice();
        voicedStep = -1;
      }
      hint("Pace " + prefs.speed + "× · " + Math.round(60 / prefs.speed) + " min total");
      later();
      break;
    }
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && dialog.open) {
    e.preventDefault();
    closePanel();
    return;
  }
  if (
    dialog.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.closest("input,button,a,select,summary")
  )
    return;
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(e.key)) interrupt();
  if (!isStory) return;
  if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) playing ? pause() : play();
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    go(Math.max(0, current + (e.key === "ArrowLeft" ? -1 : 1)), playing);
  }
  if (e.key === "Escape") {
    interrupt();
    stopVoice();
  }
});
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
function restore() {
  if (saved.rail) rail.scrollLeft = saved.rail;
  const hash = location.hash.match(/^#scene-(\d+)$/);
  if (hash && +hash[1] < 50) go(+hash[1], false, offset(+hash[1]), true);
  else if (saved.view === "story" && cursor < 3600 && location.hash !== "#home") {
    ensureReader();
    let t = cursor,
      i = indexAt(t),
      pg = pages[i];
    setView("story");
    activate(i);
    updateTime();
    freezeUntil = performance.now() + 140;
    scrollTo(0, pg.offsetTop - inset() + pg.offsetHeight * (saved.loc || 0));
  } else if (saved.view === "end" && location.hash !== "#home") finish();
  else {
    setView("cover");
    window.scrollTo(0, 0);
  }
  railControls();
}
restore();
// A shared glossary link opens directly over the reader or overview.
window.addEventListener("hashchange", () => {
  if (location.hash === "#glossary" && !dialog.open) openPanel("terms");
});
if (location.hash === "#glossary") openPanel("terms");
else if (viewMode === "cover" && !quiet) {
  const scheduleIntro = () => {
    if (window.requestIdleCallback) requestIdleCallback(startIntro, { timeout: 1500 });
    else setTimeout(startIntro, 250);
  };
  if (document.readyState === "complete") scheduleIntro();
  else window.addEventListener("load", scheduleIntro, { once: true });
}
document.fonts?.ready.then(() => {
  railControls();
  if (saved.view === "story" && isStory && !playing && saved.cursor === cursor) restore();
});
let cached = false;
function reportNet() {
  $("#net").textContent = cached
    ? "Offline guide ready · Open scenes and play chapters online to save their media."
    : navigator.onLine
      ? "Trailers need internet"
      : "Offline · trailers unavailable";
}
reportNet();
window.addEventListener("offline", reportNet);
window.addEventListener("online", reportNet);
if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
  // Don't compete with the first visible chapter while filling the offline cache.
  const cacheGuide = () => navigator.serviceWorker
    .register("./sw.js", {updateViaCache: "none"})
    .then(() => navigator.serviceWorker.ready)
    .then((reg) => {
      reg.active?.postMessage("status");
    })
    .catch(() => {});
  if (document.readyState === "complete") cacheGuide();
  else window.addEventListener("load", cacheGuide, { once: true });
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data === "available") {
      cached = true;
      reportNet();
    }
  });
}
