(function () {
  "use strict";

  var GAMES = [
    {
      num: "01 / 06",
      meta: "Everyone 3+ / Launch RC",
      title: "Reel Giants!",
      hook: "Giant fish. Walkable 3D tank.",
      accent: "#FFD43B",
      shots: [
        { src: "assets/games/reel-giants-1.webp", alt: "Reel Giants! giant shark boss breach" },
        { src: "assets/games/reel-giants-2.webp", alt: "Reel Giants! Rift World gameplay" }
      ]
    },
    {
      num: "02 / 06",
      meta: "Everyone 3+ / Launch RC",
      title: "Cosmic Punch!",
      hook: "Crack planets in orbit.",
      accent: "#38BDF8",
      shots: [
        { src: "assets/games/cosmic-punch-1.webp", alt: "Cosmic Punch! cracking a glowing moon" },
        { src: "assets/games/cosmic-punch-2.webp", alt: "Cosmic Punch! giant mode smash" }
      ]
    },
    {
      num: "03 / 06",
      meta: "13+ RPG / Launch RC",
      title: "The Forge",
      hook: "Pour steel. Slay bosses.",
      accent: "#FF5A36",
      shots: [
        { src: "assets/games/the-forge-1.webp", alt: "The Forge mythic Emberguard Katana reveal" },
        { src: "assets/games/the-forge-2.webp", alt: "The Forge pouring molten metal" }
      ]
    },
    {
      num: "04 / 06",
      meta: "13+ Action / Launch RC",
      title: "Mine Dungeons",
      hook: "Raid the lava deep.",
      accent: "#FB923C",
      shots: [
        { src: "assets/games/mine-dungeons-1.webp", alt: "Mine Dungeons Gloamwright lava foundry boss" },
        { src: "assets/games/mine-dungeons-2.webp", alt: "Mine Dungeons isometric raid battle" }
      ]
    },
    {
      num: "05 / 06",
      meta: "13+ FPS / Launch RC",
      title: "God Mode",
      hook: "Noir arena. Smart bots.",
      accent: "#EAB308",
      shots: [
        { src: "assets/games/god-mode-1.webp", alt: "God Mode Offline Bot FPS noir combat" },
        { src: "assets/games/god-mode-2.webp", alt: "God Mode Offline Bot FPS emblem art" }
      ]
    },
    {
      num: "06 / 06",
      meta: "Everyone 3+ / 8 Rooms",
      title: "8-in-1 Hub",
      hook: "Eight 3D rooms. One app.",
      accent: "#FFD43B",
      shots: [
        { src: "assets/games/arcade-hub-1.webp", alt: "8-in-1 Arcade Hub showcase" },
        { src: "assets/games/arcade-hub-2.webp", alt: "8-in-1 Arcade Hub Gold Swish and Timber Fall" }
      ]
    }
  ];

  var idx = 0;
  var cam = 0;
  var offline = false;
  var sfx = false;
  var audioCtx = null;

  var stageMedia = document.getElementById("stage-media");
  var stageImg = document.getElementById("stage-img");
  var stageNum = document.getElementById("stage-num");
  var stageMeta = document.getElementById("stage-meta");
  var stageTitle = document.getElementById("stage-title");
  var stageHook = document.getElementById("stage-hook");

  var carts = Array.prototype.slice.call(document.querySelectorAll(".cart"));
  var posters = Array.prototype.slice.call(document.querySelectorAll(".poster"));
  var camBtns = Array.prototype.slice.call(document.querySelectorAll("[data-cam]"));
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));

  var btnPrev = document.getElementById("btn-prev");
  var btnNext = document.getElementById("btn-next");
  var offlineToggle = document.getElementById("offline-toggle");
  var offlineLabel = document.getElementById("offline-label");
  var airplaneBtn = document.getElementById("airplane-btn");
  var manifestoLine = document.getElementById("manifesto-line");
  var sfxToggle = document.getElementById("sfx-toggle");

  function clickTone(freq) {
    if (!sfx) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq || 420, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.045);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch (_) {}
  }

  function loadGame(nextIdx, nextCam, flash) {
    idx = (nextIdx + GAMES.length) % GAMES.length;
    cam = nextCam === 1 ? 1 : 0;
    var g = GAMES[idx];
    var shot = g.shots[cam];

    if (flash && stageMedia) {
      stageMedia.classList.add("is-switching");
      window.setTimeout(function () {
        stageMedia.classList.remove("is-switching");
      }, 110);
    }

    document.documentElement.style.setProperty("--accent", g.accent);
    stageImg.src = shot.src;
    stageImg.alt = shot.alt;
    stageNum.textContent = g.num;
    stageMeta.textContent = offline ? "No signal / Playing offline" : g.meta;
    stageTitle.textContent = g.title;
    stageHook.textContent = g.hook;

    camBtns.forEach(function (b) {
      var on = Number(b.getAttribute("data-cam")) === cam;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });

    carts.forEach(function (c) {
      var on = Number(c.getAttribute("data-game")) === idx;
      c.classList.toggle("is-selected", on);
      c.setAttribute("aria-selected", String(on));
    });

    posters.forEach(function (p) {
      p.classList.toggle("is-active", Number(p.getAttribute("data-game")) === idx);
    });
  }

  function setOffline(state) {
    offline = Boolean(state);
    document.body.classList.toggle("is-offline", offline);
    if (offlineToggle) offlineToggle.setAttribute("aria-pressed", String(offline));
    if (offlineLabel) offlineLabel.textContent = offline ? "No signal" : "Offline ready";
    if (airplaneBtn) {
      airplaneBtn.setAttribute("aria-pressed", String(offline));
      airplaneBtn.textContent = offline ? "Restore signal" : "Cut signal";
    }
    if (manifestoLine) {
      manifestoLine.textContent = offline
        ? "No signal. 6 of 6 still playable."
        : "Offline. 60 fps. Zero forced ads.";
    }
    stageMeta.textContent = offline ? "No signal / Playing offline" : GAMES[idx].meta;
  }

  carts.forEach(function (c) {
    c.addEventListener("click", function () {
      clickTone(460);
      loadGame(Number(c.getAttribute("data-game")), 0, true);
    });
  });

  posters.forEach(function (p) {
    function open() {
      clickTone(500);
      loadGame(Number(p.getAttribute("data-game")), 0, true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    p.addEventListener("click", open);
    p.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  camBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      clickTone(560);
      loadGame(idx, Number(b.getAttribute("data-cam")), true);
    });
  });

  if (btnPrev) btnPrev.addEventListener("click", function () { clickTone(340); loadGame(idx - 1, 0, true); });
  if (btnNext) btnNext.addEventListener("click", function () { clickTone(480); loadGame(idx + 1, 0, true); });

  filterBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      clickTone(380);
      var f = b.getAttribute("data-filter");
      posters.forEach(function (p) {
        p.classList.toggle("is-hidden", f !== "all" && p.getAttribute("data-track") !== f);
      });
      filterBtns.forEach(function (x) {
        var on = x === b;
        x.classList.toggle("is-active", on);
        x.setAttribute("aria-pressed", String(on));
      });
    });
  });

  if (offlineToggle) offlineToggle.addEventListener("click", function () { clickTone(300); setOffline(!offline); });
  if (airplaneBtn) airplaneBtn.addEventListener("click", function () { clickTone(300); setOffline(!offline); });

  if (sfxToggle) {
    sfxToggle.addEventListener("click", function () {
      sfx = !sfx;
      sfxToggle.classList.toggle("is-active", sfx);
      sfxToggle.setAttribute("aria-pressed", String(sfx));
      if (sfx) clickTone(600);
    });
  }

  window.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { clickTone(480); loadGame(idx + 1, 0, true); }
    else if (e.key === "ArrowLeft") { clickTone(340); loadGame(idx - 1, 0, true); }
  });
})();
