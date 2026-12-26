const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const url = (path) => encodeURI(base + path);
const seconds = (time) => time.split(":").reduce((total, part) => total * 60 + Number(part), 0);

$("#episodes").innerHTML = EPISODES.map((ep, e) => `
  <article>
    <div class="who"><h2>${ep.guest}</h2><p>${ep.label}</p></div>
    <div class="row clips">
      ${ep.clips.map((clip) => `
        <div class="clip">
          <button class="frame" type="button" aria-label="Play with sound: ${clip.title}">
            <video data-src="${url(ep.media + clip.file)}" poster="${url(ep.media + clip.poster)}" muted playsinline preload="none"></video>
            <span class="hint">Tap for sound</span>
            <span class="meter"><i></i></span>
          </button>
          <p>${clip.title}</p>
        </div>`).join("")}
    </div>
    <section class="film">
      <video controls playsinline preload="none" crossorigin="anonymous" src="${url(ep.media + ep.film.file)}" poster="${url(ep.media + ep.film.poster)}">
        <track kind="captions" srclang="en" label="English" src="${url(ep.media + ep.film.captions)}">
      </video>
      <div>
        <h3>The full conversation</h3>
        <p>${ep.film.length}</p>
        <p class="intro">${ep.intro}</p>
        <details class="chapters">
          <summary>Jump to a chapter</summary>
          <ol>${ep.film.chapters.map(([time, name]) => `<li><button type="button" data-time="${seconds(time)}"><span>${time}</span>${name}</button></li>`).join("")}</ol>
        </details>
      </div>
    </section>
    <section class="read">
      <h3>More moments to swipe through</h3>
      <div class="row">
        ${ep.carousels.map((item, c) => item.show === false ? "" : `
          <button class="tile" type="button" data-story="${e},${c}">
            <img src="${url(ep.media + item.folder)}/slide%201.jpg" alt="" loading="lazy"><span>${item.title}</span>
          </button>`).join("")}
      </div>
    </section>
  </article>`).join("");

$(".ask").addEventListener("click", () => $("#guest").scrollIntoView()); // not a # link: that would drop the key

/* Clips: the one in view plays silently. A tap turns the sound on, and it stays on for the next clip. */
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clips = $$(".clip");
let sound = false;
let current = null;

function hint(clip) {
  const video = $("video", clip);
  $(".hint", clip).textContent = video.paused ? "Play" : video.muted ? "Tap for sound" : "Pause";
}
// A paused clip keeps its download open, and after a few clips the next one cannot load. So let go of a clip that was left.
function release(clip) {
  const video = $("video", clip);
  video.pause();
  video.removeAttribute("src");
  video.load();
  clip.classList.remove("on");
}
function play(clip) {
  if (current && current !== clip) release(current);
  current = clip;
  clip.classList.add("on");
  const video = $("video", clip);
  if (!video.hasAttribute("src")) video.src = video.dataset.src;
  video.muted = !sound;
  video.play().catch((error) => {
    if (error.name !== "NotAllowedError") return; // the person already moved on to another clip
    video.muted = true;
    video.play().catch(() => {});
  });
}
const visible = new Map();
const watcher = new IntersectionObserver((entries) => {
  entries.forEach((entry) => visible.set(entry.target, entry.intersectionRatio));
  if ($("#reader").open) return;
  const next = clips.find((clip) => visible.get(clip) > 0.75);
  if (!next) {
    if (current) $("video", current).pause();
  } else if (!clips.includes(current) || !(visible.get(current) > 0.75) || $("video", current).paused) {
    if (!calm) play(next);
    else next.classList.add("on");
  }
}, { threshold: [0, 0.5, 0.76, 1] });

clips.forEach((clip, i) => {
  const video = $("video", clip);
  ["play", "pause", "volumechange"].forEach((name) => video.addEventListener(name, () => hint(clip)));
  video.addEventListener("timeupdate", () => { $(".meter i", clip).style.width = `${(video.currentTime / video.duration) * 100}%`; });
  video.addEventListener("ended", () => {
    const next = clip.nextElementSibling;
    if (!next) return;
    play(next);
    next.parentElement.scrollTo({ left: next.offsetLeft - clip.parentElement.firstElementChild.offsetLeft, behavior: "smooth" });
  });
  $(".frame", clip).addEventListener("click", () => {
    if (clip === current && !video.paused && !video.muted) return video.pause();
    if (!sound) video.currentTime = 0; // it was playing silently, so start the story again
    sound = true;
    play(clip);
  });
  hint(clip);
  watcher.observe(clip);
});

/* Full episode */
$$(".film").forEach((film) => {
  const video = $("video", film);
  video.addEventListener("play", () => { if (current) release(current); });
  $$("[data-time]", film).forEach((button) => button.addEventListener("click", () => {
    video.currentTime = Number(button.dataset.time);
    video.play();
    video.scrollIntoView({ block: "nearest" });
  }));
});

/* Carousels, full screen, with one shared music track */
const reader = $("#reader");
const slides = $(".slides", reader);
const music = $("#music");
let quiet = false;

const at = () => Math.round(slides.scrollLeft / slides.clientWidth);
function mark() {
  $$(".ticks i", reader).forEach((tick, i) => tick.classList.toggle("on", i <= at()));
  $(".prev", reader).disabled = at() === 0;
  $(".next", reader).disabled = at() === slides.children.length - 1;
}
function setMusic() {
  $(".sound", reader).textContent = quiet ? "Music off" : "Music on";
  if (quiet || !reader.open) music.pause();
  else music.play().catch(() => {});
}
const turn = (step) => slides.scrollTo({ left: (at() + step) * slides.clientWidth, behavior: calm ? "auto" : "smooth" });

$$("[data-story]").forEach((tile) => tile.addEventListener("click", () => {
  const [e, c] = tile.dataset.story.split(",");
  const item = EPISODES[e].carousels[c];
  const folder = url(EPISODES[e].media + item.folder);
  const numbers = Array.from({ length: item.slides }, (_, i) => i + 1);
  slides.innerHTML = numbers.map((n) => `<div><img src="${folder}/slide%20${n}.jpg" alt="${item.title}, slide ${n} of ${item.slides}"></div>`).join("");
  $(".ticks", reader).innerHTML = "<i></i>".repeat(item.slides);
  $$("video").forEach((video) => video.pause());
  reader.showModal();
  slides.scrollLeft = 0;
  slides.focus();
  mark();
  setMusic();
}));
slides.addEventListener("scroll", mark, { passive: true });
$(".prev", reader).addEventListener("click", () => turn(-1));
$(".next", reader).addEventListener("click", () => turn(1));
$(".sound", reader).addEventListener("click", () => { quiet = !quiet; setMusic(); });
$(".close", reader).addEventListener("click", () => reader.close());
reader.addEventListener("close", setMusic);
reader.addEventListener("keydown", (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (step) { event.preventDefault(); turn(step); }
});
