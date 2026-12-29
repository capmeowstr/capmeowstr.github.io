(function () {
  "use strict";

  var GAMES = [
    {
      id: "reel-giants",
      code: "CH 01 / 06",
      title: "Reel Giants!",
      rating: "Everyone 3+",
      status: "Launch RC",
      pitch: "Cast your giant net, hold to reel in colossal island bosses, and stock a walkable 3D Mega-Tank Aquarium offline.",
      shots: [
        { src: "assets/games/reel-giants-1.webp", alt: "Reel Giants! giant golden-crowned shark breaching out of sunlit ocean" },
        { src: "assets/games/reel-giants-2.webp", alt: "Reel Giants! Rift World boss catch gameplay" }
      ]
    },
    {
      id: "cosmic-punch",
      code: "CH 02 / 06",
      title: "Cosmic Punch!",
      rating: "Everyone 3+",
      status: "Launch RC",
      pitch: "Train cosmic fists in orbit, crack three-layer planets into glowing core ore, and trigger superpowers offline.",
      shots: [
        { src: "assets/games/cosmic-punch-1.webp", alt: "Cosmic Punch! astronaut cracking a glowing fractured moon" },
        { src: "assets/games/cosmic-punch-2.webp", alt: "Cosmic Punch! giant mode orbit squad smash" }
      ]
    },
    {
      id: "the-forge",
      code: "CH 03 / 06",
      title: "The Forge: Mythic Blade RPG",
      rating: "13+ Action RPG",
      status: "Launch RC",
      pitch: "Mine rare ore, pour molten steel at the anvil, forge mythic katanas and hammers, and battle dungeon bosses offline.",
      shots: [
        { src: "assets/games/the-forge-1.webp", alt: "The Forge mythic Emberguard Katana reveal" },
        { src: "assets/games/the-forge-2.webp", alt: "The Forge pouring molten metal into a blade mold" }
      ]
    },
    {
      id: "mine-dungeons",
      code: "CH 04 / 06",
      title: "Mine Dungeons",
      rating: "13+ Action",
      status: "Launch RC",
      pitch: "Descend into lava foundries and frost crypts, gear up your raid squad, and break dungeon bosses offline.",
      shots: [
        { src: "assets/games/mine-dungeons-1.webp", alt: "Mine Dungeons Gloamwright lava foundry boss arena" },
        { src: "assets/games/mine-dungeons-2.webp", alt: "Mine Dungeons isometric dungeon raid combat" }
      ]
    },
    {
      id: "god-mode",
      code: "CH 05 / 06",
      title: "God Mode: Offline Bot FPS",
      rating: "13+ Shooter",
      status: "Launch RC",
      pitch: "Stylized golden-noir arena shooter built around smart AI bots, high-speed gunplay, and zero matchmaking waits.",
      shots: [
        { src: "assets/games/god-mode-1.webp", alt: "God Mode Offline Bot FPS noir arena combat" },
        { src: "assets/games/god-mode-2.webp", alt: "God Mode Offline Bot FPS key artwork" }
      ]
    },
    {
      id: "arcade-hub",
      code: "CH 06 / 06",
      title: "8-in-1 Arcade Hub",
      rating: "Everyone 3+",
      status: "In development",
      pitch: "Eight tactile 3D arcade rooms in one offline app: sink gold buckets, topple domino timber, clean pools, and outrun smart AI rivals.",
      shots: [
        { src: "assets/games/arcade-hub-1.webp", alt: "8-in-1 Arcade Hub multi-room 3D preview" },
        { src: "assets/games/arcade-hub-2.webp", alt: "8-in-1 Arcade Hub Gold Swish and Timber Fall gameplay" }
      ]
    }
  ];

  var activeIndex = 0;
  var activeCam = 0;
  var offlineMode = false;
  var sfxEnabled = false;
  var audioCtx = null;

  var stageCode = document.getElementById("stage-code");
  var stageImg = document.getElementById("stage-img");
  var stageStatus = document.getElementById("stage-status");
  var stageRating = document.getElementById("stage-rating");
  var stageTitle = document.getElementById("stage-title");
  var stagePitch = document.getElementById("stage-pitch");
  var viewportWell = document.getElementById("viewport-well");

  var cartridges = Array.prototype.slice.call(document.querySelectorAll(".cartridge"));
  var camButtons = Array.prototype.slice.call(document.querySelectorAll("[data-cam]"));
  var trackRows = Array.prototype.slice.call(document.querySelectorAll(".track-row"));
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var dockFilterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-dock-filter]"));
  var reelTiles = Array.prototype.slice.call(document.querySelectorAll("[data-load-game]"));

  var btnPrev = document.getElementById("btn-prev");
  var btnNext = document.getElementById("btn-next");
  var offlineToggle = document.getElementById("offline-toggle");
  var dockOffline = document.getElementById("dock-offline");
  var dockSfx = document.getElementById("dock-sfx");
  var offlineTitle = document.getElementById("offline-title");
  var offlineDesc = document.getElementById("offline-desc");
  var offlineFoot = document.getElementById("offline-foot");
  var heroSignalLabel = document.querySelector("#hero-signal .signal-label");

  function playClick(freq) {
    if (!sfxEnabled) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq || 420, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, audioCtx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.055);
    } catch (_) {}
  }

  function renderStage(index, cam, animate) {
    activeIndex = (index + GAMES.length) % GAMES.length;
    activeCam = cam === 1 ? 1 : 0;
    var game = GAMES[activeIndex];
    var shot = game.shots[activeCam];

    if (animate && viewportWell) {
      viewportWell.classList.add("is-switching");
      window.setTimeout(function () {
        viewportWell.classList.remove("is-switching");
      }, 120);
    }

    stageCode.textContent = game.code;
    stageImg.src = shot.src;
    stageImg.alt = shot.alt;
    stageStatus.textContent = offlineMode ? "Playing offline" : game.status;
    stageRating.textContent = game.rating;
    stageTitle.textContent = game.title;
    stagePitch.textContent = game.pitch;

    camButtons.forEach(function (btn) {
      var isCurrent = Number(btn.getAttribute("data-cam")) === activeCam;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-pressed", String(isCurrent));
    });

    cartridges.forEach(function (cart) {
      var isCurrent = Number(cart.getAttribute("data-game")) === activeIndex;
      cart.classList.toggle("is-selected", isCurrent);
      cart.setAttribute("aria-selected", String(isCurrent));
    });

    trackRows.forEach(function (row) {
      var isCurrent = Number(row.getAttribute("data-game")) === activeIndex;
      row.classList.toggle("is-playing", isCurrent);
      var stateEl = row.querySelector(".track-state");
      if (stateEl) stateEl.textContent = isCurrent ? "Loaded" : "Inspect";
    });
  }

  function setFilter(filter) {
    trackRows.forEach(function (row) {
      var track = row.getAttribute("data-track");
      var show = filter === "all" || track === filter;
      row.classList.toggle("is-hidden", !show);
    });
    filterButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-filter") === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    dockFilterButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-dock-filter") === filter);
    });
  }

  function setOffline(nextState) {
    offlineMode = Boolean(nextState);
    document.body.classList.toggle("is-offline", offlineMode);
    if (offlineToggle) {
      offlineToggle.setAttribute("aria-pressed", String(offlineMode));
      offlineToggle.textContent = offlineMode ? "Restore signal" : "Test airplane mode";
    }
    if (dockOffline) {
      dockOffline.classList.toggle("is-active", offlineMode);
      dockOffline.setAttribute("aria-pressed", String(offlineMode));
      dockOffline.textContent = offlineMode ? "No signal" : "Offline";
    }
    if (offlineTitle) offlineTitle.textContent = offlineMode ? "No signal / Playing offline" : "Signal optional";
    if (offlineDesc) {
      offlineDesc.textContent = offlineMode
        ? "Airplane mode simulated. Deck-06 and all 6 Android titles stay 100% playable with zero Wi-Fi or cell bars."
        : "Every game runs its full gameplay loop locally with zero server lockouts. Flip the switch to simulate zero signal.";
    }
    if (offlineFoot) offlineFoot.textContent = offlineMode ? "Zero signal active / 6 of 6 running" : "6 / 6 titles playable offline";
    if (heroSignalLabel) heroSignalLabel.textContent = offlineMode ? "No signal / Playing offline" : "Offline playable";
    stageStatus.textContent = offlineMode ? "Playing offline" : GAMES[activeIndex].status;
  }

  cartridges.forEach(function (cart) {
    cart.addEventListener("click", function () {
      playClick(460);
      renderStage(Number(cart.getAttribute("data-game")), 0, true);
    });
  });

  camButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      playClick(540);
      renderStage(activeIndex, Number(btn.getAttribute("data-cam")), true);
    });
  });

  trackRows.forEach(function (row) {
    function activate() {
      playClick(440);
      renderStage(Number(row.getAttribute("data-game")), 0, true);
    }
    row.addEventListener("click", activate);
    row.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });

  reelTiles.forEach(function (tile) {
    tile.addEventListener("click", function () {
      playClick(520);
      renderStage(
        Number(tile.getAttribute("data-load-game")),
        Number(tile.getAttribute("data-load-cam")),
        true
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  if (btnPrev) {
    btnPrev.addEventListener("click", function () {
      playClick(340);
      renderStage(activeIndex - 1, 0, true);
    });
  }
  if (btnNext) {
    btnNext.addEventListener("click", function () {
      playClick(480);
      renderStage(activeIndex + 1, 0, true);
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      playClick(380);
      setFilter(btn.getAttribute("data-filter"));
    });
  });

  dockFilterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      playClick(380);
      setFilter(btn.getAttribute("data-dock-filter"));
      var gamesEl = document.getElementById("games");
      if (gamesEl) gamesEl.scrollIntoView({ behavior: "smooth" });
    });
  });

  if (offlineToggle) {
    offlineToggle.addEventListener("click", function () {
      playClick(offlineMode ? 520 : 280);
      setOffline(!offlineMode);
    });
  }

  if (dockOffline) {
    dockOffline.addEventListener("click", function () {
      playClick(offlineMode ? 520 : 280);
      setOffline(!offlineMode);
    });
  }

  if (dockSfx) {
    dockSfx.addEventListener("click", function () {
      sfxEnabled = !sfxEnabled;
      dockSfx.classList.toggle("is-active", sfxEnabled);
      dockSfx.setAttribute("aria-pressed", String(sfxEnabled));
      dockSfx.textContent = sfxEnabled ? "SFX on" : "SFX off";
      if (sfxEnabled) playClick(600);
    });
  }

  window.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowRight") {
      playClick(480);
      renderStage(activeIndex + 1, 0, true);
    } else if (e.key === "ArrowLeft") {
      playClick(340);
      renderStage(activeIndex - 1, 0, true);
    }
  });
})();
