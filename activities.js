(() => {
  const club = $("club");
  function load(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem("bunberry." + key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  function store(key, value) {
    try {
      localStorage.setItem("bunberry." + key, JSON.stringify(value));
    } catch {}
  }
  function button(parent, label, action) {
    const b = document.createElement("button");
    b.setAttribute("aria-label", label);
    b.onclick = action;
    parent.append(b);
    return b;
  }
  function room(id = "activities", name = "Playroom") {
    stopMusic();
    for (const section of club.querySelectorAll("section"))
      section.hidden = section.id !== id;
    $("activityTitle").textContent = name;
    $("back").style.visibility = id === "activities" ? "hidden" : "visible";
    club.scrollTop = 0;
    $(id).querySelector("button")?.focus({ preventScroll: true });
  }
  $("games").onclick = () => {
    club.showModal();
    room();
  };
  $("closeClub").onclick = () => club.close();
  club.onclose = stopMusic;
  $("back").onclick = () => room();
  for (const b of club.querySelectorAll("[data-room]"))
    b.onclick = () => room(b.dataset.room, b.lastChild.textContent.trim());

  const flowers = ["🌷", "🌼", "🌻", "🌹", "🌺", "🪻", "🌸", "🪷", "🌵", "🍄"];
  const garden = load("garden", { beds: Array(9).fill(0), collection: [] });
  function showCollection() {
    $("bouquet").textContent = garden.collection.length
      ? "Picked  " + garden.collection.join(" ")
      : "Pick a bloom to start a collection.";
  }
  garden.beds.forEach((stage, i) => {
    const b = button($("garden").querySelector(".tiles"), "", () => {
      const old = garden.beds[i];
      if (typeof old === "string") {
        if (!garden.collection.includes(old)) garden.collection.push(old);
        garden.beds[i] = 0;
        $("gardenHint").textContent =
          "Picked " + old + "  Plant another seed here!";
      } else {
        garden.beds[i] = old === 2 ? pick(flowers) : old + 1;
        $("gardenHint").textContent = [
          "A sprout! Tap to water it.",
          "Almost there! Tap again to bloom.",
          "Tap the bloom to pick it.",
        ][old];
      }
      tone([0, 4, 7][old] ?? 12);
      render();
      showCollection();
      store("garden", garden);
    });
    function render() {
      const v = garden.beds[i];
      b.textContent = ["＋", "🌱", "🌿"][v] ?? v;
      b.ariaLabel =
        (["Plant seed", "Water sprout", "Grow flower"][v] ?? "Pick " + v) +
        " in plot " +
        (i + 1);
    }
    render();
  });
  showCollection();

  function shuffled(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  let flipTimer;
  function deal() {
    clearTimeout(flipTimer);
    const grid = $("pairs").querySelector(".tiles"),
      hint = $("matchHint");
    grid.replaceChildren();
    hint.textContent = "Turn over two cards to find a pair.";
    const faces = shuffled([
      "🍓",
      "🍒",
      "🍋",
      "🍊",
      "🍇",
      "🥝",
      "🍉",
      "🍑",
      "🥥",
      "🍍",
      "🍎",
      "🍐",
    ]).slice(0, 6);
    let first,
      locked = false,
      found = 0;
    shuffled([...faces, ...faces]).forEach((face, i) => {
      const b = button(grid, "", () => {
        if (locked || first === b) return;
        b.classList.add("open");
        b.textContent = face;
        b.ariaLabel = face;
        tone(4);
        if (!first) {
          first = b;
          return;
        }
        if (first.textContent === face) {
          b.disabled = first.disabled = true;
          first = null;
          found++;
          tone(12);
          hint.textContent =
            found === 6 ? "All paired up! ✨" : "A match! " + face;
        } else {
          locked = true;
          flipTimer = setTimeout(() => {
            hide(first);
            hide(b);
            first = null;
            locked = false;
          }, 850);
        }
      });
      b.dataset.position = i + 1;
      hide(b);
    });
    function hide(b) {
      b.textContent = "✦";
      b.ariaLabel = "Card " + b.dataset.position;
      b.classList.remove("open");
    }
  }
  $("shuffle").onclick = deal;
  deal();

  const paper = club.querySelector("canvas"),
    pen = paper.getContext("2d");
  let ink,
    active = null,
    previous,
    history = [];
  function blank() {
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, paper.width, paper.height);
  }
  blank();
  const saved = load("art", null);
  if (saved) {
    const img = new Image();
    img.onload = () => {
      if (!history.length && active === null) pen.drawImage(img, 0, 0);
    };
    img.src = saved;
  }
  for (const [name, color] of Object.entries({
    Chocolate: "#69443b",
    Rose: "#fe749c",
    Peach: "#ffaf64",
    Mint: "#60cda8",
    Sky: "#62baff",
    Lilac: "#aa85ed",
    Eraser: "#fff",
  })) {
    const b = button($("palette"), name, () => {
      ink = color;
      for (const swatch of $("palette").children)
        swatch.setAttribute("aria-pressed", swatch === b);
    });
    b.style.background = color;
    if (!ink) b.click();
  }
  function snapshot() {
    history.push(pen.getImageData(0, 0, paper.width, paper.height));
    if (history.length > 10) history.shift();
  }
  function stroke(e) {
    const rect = paper.getBoundingClientRect();
    const point = [
      ((e.clientX - rect.left) * paper.width) / rect.width,
      ((e.clientY - rect.top) * paper.height) / rect.height,
    ];
    pen.strokeStyle = ink;
    pen.lineWidth = ink === "#fff" ? 42 : 13;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(...(previous || point));
    pen.lineTo(...point);
    pen.stroke();
    previous = point;
  }
  paper.onpointerdown = (e) => {
    if (active !== null) return;
    snapshot();
    active = e.pointerId;
    paper.setPointerCapture(active);
    previous = null;
    stroke(e);
  };
  paper.onpointermove = (e) => {
    if (e.pointerId === active) stroke(e);
  };
  function saveArt() {
    store("art", paper.toDataURL());
  }
  paper.onlostpointercapture = () => {
    active = null;
    saveArt();
  };
  $("undo").onclick = () => {
    if (history.length) {
      pen.putImageData(history.pop(), 0, 0);
      saveArt();
    }
  };
  $("clearArt").onclick = () => {
    snapshot();
    blank();
    saveArt();
  };
  $("download").onclick = () => {
    const a = document.createElement("a");
    a.href = paper.toDataURL();
    a.download = "bunberry.png";
    a.click();
  };

  const pianoKeys = new Map();

  const pitches = [
    "C",
    "C♯",
    "D",
    "D♯",
    "E",
    "F",
    "F♯",
    "G",
    "G♯",
    "A",
    "A♯",
    "B",
  ];
  const notesByName = new Map();
  let whites = 0;
  for (let index = 0; index <= 24; index++) {
    if (index === 12) whites = 0;
    const name = pitches[index % 12];
    const note = name + (4 + Math.floor(index / 12));
    const shortcut = "awsedftgyhujk1234567890-="[index];
    const key = button($(index < 12 ? "lowerKeys" : "upperKeys"), note, (e) => {
      if (e.detail === 0) strike();
    });
    key.textContent = note;
    key.setAttribute("aria-keyshortcuts", shortcut);
    const label = document.createElement("small");
    label.textContent = shortcut.toUpperCase();
    key.append(label);
    if (name.includes("♯")) {
      key.className = "sharp";
      key.style.left = (100 * whites) / (index < 12 ? 7 : 8) + "%";
    } else whites++;
    notesByName.set(note, strike);
    let release;
    function strike() {
      ctx ??= new AudioContext();
      if (ctx.state !== "running") ctx.resume();
      const now = ctx.currentTime;
      const hz = 440 * 2 ** ((index - 9) / 12);
      // Higher harmonics fade first, leaving a soft ringing fundamental.
      [0.105, 0.045, 0.019, 0.008].forEach((volume, i) => {
        const osc = ctx.createOscillator(),
          envelope = ctx.createGain();
        const end = now + 1.65 / (1 + i * 0.65);
        osc.frequency.value = hz * (i + 1);
        envelope.gain.setValueAtTime(0, now);
        envelope.gain.linearRampToValueAtTime(volume, now + 0.006);
        envelope.gain.exponentialRampToValueAtTime(0.0001, end);
        osc.connect(envelope).connect(ctx.destination);
        osc.start(now);
        osc.stop(end);
      });
      key.classList.add("struck");
      clearTimeout(release);
      release = setTimeout(() => key.classList.remove("struck"), 210);
    }
    key.onpointerdown = (e) => {
      if (e.button === 0) strike();
    };
    pianoKeys.set(shortcut, strike);
  }
  club.addEventListener("keydown", (e) => {
    if ($("piano").hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat)
      return;
    pianoKeys.get(e.key.toLowerCase())?.();
  });

  // Each line is a phrase. A colon gives a note's length in beats.
  const twinkleA = ["C4 C4 G4 G4 A4 A4 G4:2", "F4 F4 E4 E4 D4 D4 C4:2"];
  const twinkleB = "G4 G4 F4 F4 E4 E4 D4:2";
  const joyA = "E5 E5 F5 G5 G5 F5 E5 D5";
  const joyB = "C5 C5 D5 E5 D5:1.5 C5:0.5 C5:2";
  const songs = [
    {
      title: "Twinkle, Twinkle",
      beat: 430,
      lines: [...twinkleA, twinkleB, twinkleB, ...twinkleA],
    },
    {
      title: "Happy Birthday",
      beat: 530,
      lines: [
        "G4:0.75 G4:0.25 A4 G4 C5 B4:2",
        "G4:0.75 G4:0.25 A4 G4 D5 C5:2",
        "G4:0.75 G4:0.25 G5 E5 C5 B4 A4:2",
        "F5:0.75 F5:0.25 E5 C5 D5 C5:2",
      ],
    },
    {
      title: "Ode to Joy",
      beat: 370,
      lines: [
        joyA,
        "C5 C5 D5 E5 E5:1.5 D5:0.5 D5:2",
        joyA,
        joyB,
        "D5 D5 E5 C5 D5 E5:0.5 F5:0.5 E5 C5",
        "D5 E5:0.5 F5:0.5 E5 D5 C5 D5 G4:2",
        joyA,
        joyB,
      ],
    },
  ];
  let sequence = [],
    songTimer,
    highlight;
  const selector = $("song"),
    score = $("score"),
    demo = $("demo");
  songs.forEach((s, i) => selector.add(new Option(s.title, i)));
  function stopSong() {
    clearTimeout(songTimer);
    highlight?.classList.remove("current");
    demo.textContent = "▶ Play";
    songTimer = null;
  }
  function renderSong() {
    stopSong();
    sequence = [];
    score.replaceChildren();
    const song = songs[selector.value];
    for (const phrase of song.lines) {
      const row = document.createElement("div");
      for (const token of phrase.split(" ")) {
        const [note, length = 1] = token.split(":");
        const strike = notesByName.get(note);
        const chip = button(row, note, () => {
          stopSong();
          strike();
        });
        chip.textContent = note;
        sequence.push({ chip, strike, duration: length * song.beat });
      }
      score.append(row);
    }
    score.scrollTop = 0;
  }
  selector.onchange = renderSong;
  renderSong();
  demo.onclick = () => {
    if (songTimer) return stopSong();
    demo.textContent = "■ Stop";
    let index = 0;
    function advance() {
      if (index === sequence.length || !club.open || $("piano").hidden)
        return stopSong();
      const { chip, strike, duration } = sequence[index++];
      highlight?.classList.remove("current");
      highlight = chip;
      chip.classList.add("current");
      const y = chip.offsetTop;
      if (
        y < score.scrollTop ||
        y + chip.offsetHeight > score.scrollTop + score.clientHeight
      )
        score.scrollTop = y;
      strike();
      songTimer = setTimeout(advance, duration);
    }
    advance();
  };
  const scale = [0, -2, -5, -7, -9, -12];
  let pattern = load("song", [4, 2, 1, 2, 3, 4, 5, null]),
    beatTimer,
    step = 0;
  const keys = [];
  function updateNotes() {
    keys.forEach((b, i) =>
      b.setAttribute("aria-pressed", pattern[i % 8] === Math.floor(i / 8)),
    );
    store("song", pattern);
  }
  scale.forEach((pitch, row) => {
    for (let col = 0; col < 8; col++) {
      const b = button(
        $("notes"),
        ["A", "G", "E", "D", "C", "Low A"][row] + " step " + (col + 1),
        () => {
          pattern[col] = pattern[col] === row ? null : row;
          updateNotes();
          if (beatTimer && pattern[col] != null) tone(pitch, true);
        },
      );
      b.style.setProperty(
        "--note",
        ["#ffa4c3", "#ffc68e", "#ffe475", "#b0df86", "#83cff5", "#bea3fb"][row],
      );
      keys.push(b);
    }
  });
  updateNotes();
  function stopMusic() {
    stopSong();
    clearInterval(beatTimer);
    beatTimer = null;
    step = 0;
    keys.forEach((b) => b.classList.remove("beat"));
    $("listen").textContent = "Play with sound";
  }
  function beat() {
    keys.forEach((b, i) => b.classList.toggle("beat", i % 8 === step));
    if (pattern[step] != null) tone(scale[pattern[step]], true);
    step = (step + 1) % 8;
  }
  $("listen").onclick = () => {
    if (beatTimer) return stopMusic();
    ctx ??= new AudioContext();
    ctx.resume();
    $("listen").textContent = "Stop";
    beat();
    beatTimer = setInterval(beat, 330);
  };
  $("remix").onclick = () => {
    pattern = pattern.map(() => pick([0, 1, 2, 3, 4, 5]));
    updateNotes();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopMusic();
  });
})();
