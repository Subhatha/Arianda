const $ = (id) => document.getElementById(id),
  main = document.querySelector("main"),
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let season = 0,
  outfit = 0,
  ctx,
  enabled = false,
  timer,
  meal,
  playing = false;
try {
  [season, outfit] = JSON.parse(localStorage.bunberry);
} catch {}
function save() {
  try {
    localStorage.bunberry = JSON.stringify([season, outfit]);
  } catch {}
}
function draw() {
  main.className = ["", "sunset", "night"][season];
  let w = main.clientWidth,
    h = main.clientHeight,
    u = Math.min(h, w * 1.6) / 800,
    seed = 89;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let s = "",
    add = (a) => (s += a),
    oval = (x, y, a, b, c) =>
      add(
        '<ellipse cx="' +
          x +
          '" cy="' +
          y +
          '" rx="' +
          a +
          '" ry="' +
          b +
          '" fill="' +
          c +
          '"/>',
      );
  oval(0.78 * w, 0.225 * h, 60 * u, 60 * u, "#fff6bd");
  oval(0.78 * w, 0.225 * h, 78 * u, 78 * u, "#fff7c337");
  for (let i = 0; i < 6; i++) {
    let x = [0.04, 0.26, 0.62, 0.94, 0.13, 0.86][i] * w,
      y = [0.25, 0.14, 0.32, 0.29, 0.43, 0.45][i] * h,
      k = u * [1.3, 0.65, 0.6, 1.3, 1, 1][i];
    add('<g opacity="' + (season == 2 ? 0.28 : 0.89) + '">');
    for (let [a, b, c, d] of [
      [0, 0, 120, 21],
      [-50, -18, 42, 30],
      [2, -32, 45, 51],
      [51, -18, 35, 34],
    ])
      oval(x + a * k, y + b * k, c * k, d * k, "#fffcf3");
    add("</g>");
  }
  for (let i = 0; i < (season == 2 ? 72 : 22); i++)
    add(
      '<use href="#star" transform="translate(' +
        r() * w +
        " " +
        r() * h * 0.5 +
        ") scale(" +
        u * (0.24 + r() * 0.65) +
        ')"/>',
    );
  for (let a of [0.04, 0.84])
    oval(w * a, h * 0.75, 0.57 * w, 0.28 * h, "var(--far)");
  for (let i = 0; i < 32; i++) {
    let x = (i * w) / 30;
    oval(
      x,
      h * (0.63 - 0.1 * Math.abs(x / w - 0.5)),
      u * 62,
      u * (30 + r() * 45),
      "var(--bush)",
    );
  }
  oval(w / 2, h * 1.02, w * 1.12, h * 0.45, "var(--grass)");
  function flower(x, y, k) {
    let c = ["#fffef1", "#ff9eb2", "#fffef1", "#ffbf70"][Math.floor(r() * 4)];
    add(
      '<g transform="translate(' +
        x +
        " " +
        y +
        ") scale(" +
        k +
        ") rotate(" +
        (r() * 50 - 25) +
        ')">',
    );
    oval(0, 8, 2, 12, "var(--leaf)");
    for (let j = 0; j < 5; j++)
      oval(8 * Math.sin(j * 1.257), 8 * Math.cos(j * 1.257), 6, 6, c);
    oval(0, 0, 5, 5, "#ffbf43");
    add("</g>");
  }
  for (let i = 0; i < w * 0.28; i++) {
    let x = r() * w,
      y = h * (0.59 + r() * 0.44),
      k = u * (y / h - 0.45) * 2.8;
    if (r() < 0.32) flower(x, y, k);
    else
      add(
        '<path d="M' +
          x +
          " " +
          y +
          "l" +
          -5 * k +
          " " +
          -6 * k +
          "m" +
          10 * k +
          " " +
          6 * k +
          "l" +
          5 * k +
          " " +
          -9 * k +
          '" fill="none" stroke="var(--leaf)" opacity=".55" stroke-width="' +
          3 * k +
          '" stroke-linecap="round"/>',
      );
  }
  let b = $("bun").offsetWidth;
  add(
    '<g transform="translate(' +
      w / 2 +
      " " +
      h * 0.69 +
      ") scale(" +
      b / 350 +
      " " +
      b / 600 +
      ') rotate(-4)"><rect x="-268" y="-89" width="536" height="210" rx="26" fill="#ad725c55"/><rect x="-268" y="-100" width="536" height="210" rx="26" fill="url(#check)" stroke="#fff9df" stroke-width="8"/></g>',
  );
  for (let side of [0, 1])
    for (let i = 0; i < 20; i++) {
      let x = r() * 0.22,
        y = h * (0.85 + x + r() * 0.14);
      oval(Math.abs(side - x) * w, y, 65 * u, 65 * u, "var(--bush)");
      flower(Math.abs(side - x) * w, y - 35 * u, u * (1 + r()));
    }
  for (let [x, y, a] of w < h
    ? [
        [0.12, 0.4, -20],
        [0.88, 0.49, 20],
      ]
    : [
        [0.28, 0.4, -20],
        [0.73, 0.49, 20],
      ]) {
    add(
      '<g transform="translate(' +
        w * x +
        " " +
        h * y +
        ") scale(" +
        u +
        ") rotate(" +
        a +
        ')"><g class="float">',
    );
    for (let j of [-1, 1]) {
      oval(j * 11, -8, 12, 15, "#ff97ac");
      oval(j * 8, 7, 9, 9, "#ffbac4");
    }
    oval(0, 0, 3, 10, "#925653");
    add("</g></g>");
  }
  $("world").innerHTML = s;
}
window.onresize = draw;
draw();
function tone(n = 0, music = false) {
  if (!enabled && !music) return;
  let o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime;
  o.frequency.value = 440 * 2 ** (n / 12);
  o.connect(g);
  g.connect(ctx.destination);
  g.gain.setValueAtTime(0.065, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.start();
  o.stop(t + 0.4);
}
$("sound").onclick = (e) => {
  ctx ??= new AudioContext();
  ctx.resume();
  enabled = !enabled;
  e.currentTarget.setAttribute("aria-pressed", enabled);
  $("waves").setAttribute(
    "d",
    enabled ? "M16 9q3 3 0 6m4-9q5 6 0 12" : "M16 10l5 5m0-5-5 5",
  );
  tone();
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function burst(x, y, items, count = 8) {
  for (let i = 0; i < count; i++) {
    let p = document.createElement("span");
    p.className = "pop";
    p.textContent = pick(items);
    p.style.cssText =
      "left:" +
      x +
      "px;top:" +
      y +
      "px;font-size:" +
      (18 + Math.random() * 18) +
      "px";
    $("fx").append(p);
    p.animate(
      [
        { transform: "scale(.4)" },
        { opacity: 1, offset: 0.55 },
        {
          transform:
            "translate(" +
            (Math.random() - 0.5) * (reduced ? 50 : 260) +
            "px,-" +
            (reduced ? 20 : 50 + Math.random() * 160) +
            "px) rotate(25deg)",
          opacity: 0,
        },
      ],
      { duration: reduced ? 450 : 950 + Math.random() * 500 },
    ).onfinish = () => p.remove();
  }
}
function say(t) {
  clearTimeout(timer);
  $("speech").hidden = false;
  $("speech").textContent = t;
  timer = setTimeout(() => ($("speech").hidden = true), 1800);
  tone(pick([0, 4, 7, 9]));
  if (!reduced)
    $("bun").animate(
      [
        { transform: "scale(1)" },
        { transform: "translateY(-15px) rotate(-4deg)" },
        { transform: "scale(1)" },
      ],
      350,
    );
}
$("bun").onclick = () => {
  say(pick(["Boop!", "Hehe!", "Hi!", "Bink!", "Pip pip!"]));
  burst(innerWidth / 2, innerHeight * 0.47, ["🌸", "✨", "💕"]);
};
$("scene").onclick = () => {
  season = (season + 1) % 3;
  draw();
  save();
  say(["Sunny!", "Sunset!", "Moonrise!"][season]);
};
function dress() {
  $("hat").innerHTML = [
    '<use href="#bow" transform="translate(176 64) rotate(16) scale(1.55)"/>',
    '<use href="#berry" transform="translate(118 36) scale(1.35)"/>',
    '<path fill="#ffdb64" d="M117 88L107 48L134 64L150 35L166 64L193 48L183 88Z"/>',
    '<text x="146" y="106" font-size="67" stroke="none">🌻</text>',
    '<path fill="#b5a2ff" d="M85 100Q150 -31 215 100Q150 77 85 100Z"/><circle cx="150" cy="33" r="13"/>',
    "",
  ][outfit];
}
dress();
$("dress").onclick = () => {
  outfit = (outfit + 1) % 6;
  dress();
  save();
  say(pick(["Ta-da!", "Fancy!", "Tadaaa!"]));
};
$("feed").onclick = () => {
  clearTimeout(meal);
  let food = pick(["🥕", "🍓", "🍪", "🍉", "🍎", "🥐"]);
  $("food").innerHTML =
    '<text x="150" y="249" text-anchor="middle" stroke="none" font-size="60">' +
    food +
    "</text>";
  say("Nom nom!");
  meal = setTimeout(() => {
    $("food").innerHTML = "";
    burst(innerWidth / 2, innerHeight * 0.62, ["✨", food], 4);
    tone(12);
  }, 1150);
};
function bubble() {
  let p = document.createElement("button");
  p.className = "bubble";
  p.ariaLabel = "Pop bubble";
  p.style.left = 8 + Math.random() * 84 + "%";
  p.style.top = 24 + Math.random() * 46 + "%";
  main.insertBefore(p, $("bun"));
  p.style.zIndex = 1;
  if (!reduced)
    p.animate(
      [{ transform: "translateY(12px)" }, { transform: "translateY(-32px)" }],
      {
        iterations: Infinity,
        direction: "alternate",
        duration: 1800 + Math.random() * 1500,
      },
    );
  p.onclick = () => {
    let a = p.getBoundingClientRect();
    burst(a.x + 30, a.y + 30, ["✨", "🫧"], 4);
    tone(pick([4, 7, 9, 12, 16]));
    p.remove();
    if (playing) bubble();
  };
}
$("play").onclick = (e) => {
  playing = !playing;
  e.currentTarget.setAttribute("aria-pressed", playing);
  say(playing ? "Pop them!" : "All done!");
  if (playing) for (let i = 0; i < 8; i++) bubble();
  else document.querySelectorAll(".bubble").forEach((p) => p.remove());
};
$("surprise").onclick = () => {
  let [name, ...a] = pick([
    ["Frog party!", "🐸", "🍄", "🌱"],
    ["Space trip!", "🪐", "⭐", "🚀"],
    ["Meow!", "🐱", "🐾", "🐟"],
    ["Quack!", "🐤", "🦆", "💧"],
    ["Sakura!", "🌸", "🌸", "🍃"],
    ["Disco!", "🪩", "🎵", "✨"],
  ]);
  say(name);
  for (let i = 0; i < 5; i++)
    setTimeout(() => {
      burst((innerWidth * (i + 1)) / 6, innerHeight * 0.68, a, reduced ? 1 : 7);
      tone([0, 4, 7, 12, 16][i]);
    }, i * 120);
};
main.onclick = (e) => {
  if (!e.target.closest("button")) {
    burst(e.clientX, e.clientY, ["🌼", "🌷", "🌸"], 4);
    tone(7);
  }
};

