(() => {
  // Each tip has a matching compliment for the reveal.
  const notes = [
    [
      "Thinking in circles? Pick one tiny thing you can do next. You’ve got this.",
      "You have a knack for figuring things out, even when you need a few tries.",
    ],
    [
      "Try talking to yourself the way you’d talk to a friend.",
      "You’re the kind of person who makes it easier to be honest about a hard day.",
    ],
    [
      "You’re allowed to change your mind. Even halfway through.",
      "I like how you look at things from more than one angle.",
    ],
    [
      "If the whole thing feels huge, try just the first two minutes.",
      "I admire the quiet courage it takes you to start again.",
    ],
    [
      "Drop your shoulders a little. Give your jaw a break too.",
      "Your laugh is one of my favorite sounds. Especially when you’re trying to hold it in.",
    ],
    [
      "You can leave some questions for tomorrow.",
      "I like how curious you are. You make ordinary things interesting.",
    ],
    [
      "Put on a song you know every word to. Terrible singing is encouraged.",
      "Your goofy side deserves its own fan club. I’m already in it.",
    ],
    [
      "Take a tiny break if you want one. The bunny’s got things covered.",
      "You make just hanging out feel like a good plan.",
    ],
    [
      "If you’re second-guessing a text, the simple version is probably enough.",
      "You have a way of making people feel heard, even with a few words.",
    ],
    [
      "Try spotting three things around you in your favorite color.",
      "You notice little details most people walk right past. I like that about you.",
    ],
    [
      "It’s okay to ask someone to sit with you, even if you don’t feel like talking.",
      "You’re easy to be quiet with. That’s a rare thing.",
    ],
    [
      "Give yourself credit for something small you did today.",
      "I see the effort you put into things, even the bits nobody claps for.",
    ],
    [
      "If the plan feels too big today, make a smaller plan.",
      "You’re good at finding another way when the first one gets messy.",
    ],
    [
      "Make something just for fun. A wonky doodle absolutely counts.",
      "Your imagination goes to the most unexpected places. It’s fun to follow along.",
    ],
    [
      "You can take your time answering. “Let me think” works too.",
      "I like how thoughtful you are with your words.",
    ],
    [
      "Let one little thing be good enough today.",
      "You bring your own kind of charm to things, even when they’re a bit messy.",
    ],
  ];
  const mail = $("mail"),
    box = $("mailbox"),
    letter = $("letter"),
    read = $("readNote");
  let pending,
    expire,
    current,
    remaining = [];
  function choose() {
    if (!remaining.length) remaining = notes.slice();
    const next = pick(remaining.filter((note) => note !== current));
    remaining.splice(remaining.indexOf(next), 1);
    return next;
  }
  function schedule(first = false) {
    clearTimeout(pending);
    pending = setTimeout(
      () => {
        if (document.hidden || $("club").open || playing || innerHeight < 420) {
          schedule();
          return;
        }
        show(false);
      },
      first ? 7000 + Math.random() * 6000 : 90000 + Math.random() * 90000,
    );
  }
  function show(manual) {
    clearTimeout(pending);
    current = choose();
    letter.classList.remove("opened");
    $("noteText").textContent = current[0];
    $("noteHint").textContent = "Tap for a surprise ✦";
    const focus = manual || document.activeElement === box;
    box.hidden = true;
    letter.hidden = false;
    if (focus) read.focus();
    else $("announcement").textContent = "From Subhatha. " + current[0];
    if (!manual)
      expire = setTimeout(() => {
        if (!letter.matches(":hover, :focus-within")) dismiss();
      }, 20000);
  }
  function dismiss() {
    clearTimeout(expire);
    const focus = letter.contains(document.activeElement);
    letter.hidden = true;
    box.hidden = false;
    $("announcement").textContent = "";
    if (focus) box.focus();
    schedule();
  }
  box.onclick = () => show(true);
  $("dismissNote").onclick = dismiss;
  read.onclick = () => {
    if (letter.classList.contains("opened")) {
      dismiss();
      return;
    }
    clearTimeout(expire);
    letter.classList.add("opened");
    $("noteText").textContent = current[1];
    $("noteHint").textContent = "Tuck away ♡";
    $("announcement").textContent = current[1];
    const rect = letter.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.bottom, ["🌸", "✨", "🦋"], 6);
  };
  mail.onkeydown = (e) => {
    if (e.key === "Escape" && !letter.hidden) dismiss();
  };
  schedule(true);
})();
