(() => {
  "use strict";
  const stage = document.getElementById("story-stage");
  if (!stage) return;

  const scenes = [...stage.querySelectorAll("[data-story-scene]")];
  const skip = document.getElementById("story-skip");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const marks = [0, 4000, 9000, 14000, 19000, 27000, 35000];
  const state = { running:false, start:0, raf:0, current:-1, finishTimer:0, timers:[] };

  function clearTimers() {
    state.timers.forEach(clearTimeout);
    state.timers.length = 0;
    cancelAnimationFrame(state.raf);
    clearTimeout(state.finishTimer);
  }
  function showScene(index) {
    if (index === state.current) return;
    state.current = index;
    scenes.forEach((scene,i) => {
      const active = i === index;
      scene.classList.toggle("is-active",active);
      scene.setAttribute("aria-hidden",active ? "false" : "true");
    });
    if (window.NewYearFireworks) {
      // The existing canvas fireworks remain behind the storytelling overlay.
      if (index === 1) window.NewYearFireworks.setScene(1);
      if (index === 5) window.NewYearFireworks.setScene(7);
    }
  }
  function finish() {
    if (!state.running) return;
    state.running = false;
    stage.classList.add("is-ending");
    stage.setAttribute("aria-hidden","true");
    state.finishTimer = window.setTimeout(() => {
      stage.classList.remove("is-running","is-ending");
      showScene(-1);
      // Continue into the original message deck; its content and navigation remain intact.
      if (window.NewYearDeck) window.NewYearDeck.go(2);
      if (window.NewYearFireworks) window.NewYearFireworks.setScene(2);
    }, reduced ? 30 : 950);
  }
  function tick(now) {
    if (!state.running) return;
    const elapsed = now - state.start;
    let index = 0;
    while (index < marks.length - 1 && elapsed >= marks[index + 1]) index++;
    showScene(Math.min(index,scenes.length - 1));
    if (elapsed >= marks[marks.length - 1]) { finish(); return; }
    state.raf = requestAnimationFrame(tick);
  }
  function start() {
    if (state.running) return;
    clearTimers();
    state.running = true;
    state.start = performance.now();
    state.current = -1;
    stage.classList.remove("is-ending");
    stage.classList.add("is-running");
    stage.setAttribute("aria-hidden","false");
    showScene(0);
    if (reduced) {
      // Preserve story order and content while removing motion for accessibility.
      const quickMarks = [0,700,1400,2100,2800,3500,4200];
      const step = i => {
        if (!state.running) return;
        if (i >= scenes.length) { finish(); return; }
        showScene(i);
        state.timers.push(setTimeout(() => step(i+1), quickMarks[i+1]-quickMarks[i]));
      };
      state.timers.push(setTimeout(() => step(1),700));
      return;
    }
    state.raf = requestAnimationFrame(tick);
  }
  function skipStory() {
    if (!state.running) return;
    clearTimers();
    state.running = false;
    stage.classList.add("is-ending");
    stage.setAttribute("aria-hidden","true");
    state.finishTimer = setTimeout(() => {
      stage.classList.remove("is-running","is-ending");
      if (window.NewYearDeck) window.NewYearDeck.go(2);
    }, reduced ? 20 : 650);
  }
  document.addEventListener("newyear:begin",start);
  skip.addEventListener("click",skipStory);
  document.addEventListener("visibilitychange",() => {
    // The wall-clock timeline stays deterministic; on return it catches up to the correct scene.
    if (document.hidden && state.running) cancelAnimationFrame(state.raf);
    else if (!document.hidden && state.running) state.raf = requestAnimationFrame(tick);
  });
  window.NewYearStory = { start, skip:skipStory };
})();