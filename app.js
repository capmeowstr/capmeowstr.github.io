(function () {
  "use strict";

  var GAMES = [
    {
      slug: "reel-giants",
      demo: "reel-giants",
      title: "Reel Giants!",
      rating: "Everyone 3+",
      status: "Coming soon on Android",
      hook: "Giant fish. Walkable 3D tank.",
      summary: "Cast your giant net, hold to reel in colossal island bosses, and build a walkable 3D Mega-Tank Aquarium completely offline.",
      icon: "assets/reel-giants-icon.webp",
      playUrl: "",
      specs: [
        { k: "Platform", v: "Android" },
        { k: "Controls", v: "1-thumb portrait" },
        { k: "Network", v: "100% Offline" },
        { k: "Ads", v: "Zero forced" }
      ],
      shots: [
        { src: "assets/games/reel-giants-1.webp", alt: "Reel Giants! Galaxy Celestial Leviathan erupting in white lightning" },
        { src: "assets/games/reel-giants-2.webp", alt: "Reel Giants! 41,206 kg Celestial Leviathan victory hoist" }
      ]
    },
    {
      slug: "cosmic-punch",
      demo: "cosmic-punch",
      title: "Cosmic Punch!",
      rating: "Everyone 3+",
      status: "Coming soon on Android",
      hook: "Crack planets in orbit.",
      summary: "Train cosmic fists in orbit, shatter three-layer planets into glowing core ore, and trigger superpowers offline.",
      icon: "assets/cosmic-punch-icon.webp",
      playUrl: "",
      specs: [
        { k: "Platform", v: "Android" },
        { k: "Controls", v: "1-thumb portrait" },
        { k: "Network", v: "100% Offline" },
        { k: "Ads", v: "Zero forced" }
      ],
      shots: [
        { src: "assets/games/cosmic-punch-1.webp", alt: "Cosmic Punch! slow-motion planet shatter explosion" },
        { src: "assets/games/cosmic-punch-2.webp", alt: "Cosmic Punch! glowing crystal core exposed" }
      ]
    },
    {
      slug: "the-forge",
      demo: "the-forge-rpg",
      title: "The Forge: Mythic Blade RPG",
      rating: "13+ Action RPG",
      status: "Coming soon on Android",
      hook: "Pour steel. Slay bosses.",
      summary: "Mine rare ore, pour molten steel at the anvil, forge mythic katanas and hammers, and battle dungeon bosses offline.",
      icon: "assets/games/the-forge-icon.webp",
      playUrl: "",
      specs: [
        { k: "Platform", v: "Android" },
        { k: "Controls", v: "Landscape 3D" },
        { k: "Network", v: "100% Offline" },
        { k: "Ads", v: "Zero forced" }
      ],
      shots: [
        { src: "assets/games/the-forge-1.webp", alt: "The Forge mythic Emberguard Katana reveal" },
        { src: "assets/games/the-forge-2.webp", alt: "The Forge lava arena lightning boss battle" }
      ]
    },
    {
      slug: "mine-dungeons",
      demo: "mine-dungeons",
      title: "Mine Dungeons",
      rating: "13+ Action",
      status: "Coming soon on Android",
      hook: "Raid the lava deep.",
      summary: "Descend into lava foundries and frost crypts, gear up your raid squad, and break dungeon bosses offline.",
      icon: "assets/games/mine-dungeons-icon.webp",
      playUrl: "",
      specs: [
        { k: "Platform", v: "Android" },
        { k: "Controls", v: "Isometric 3D" },
        { k: "Network", v: "100% Offline" },
        { k: "Ads", v: "Zero forced" }
      ],
      shots: [
        { src: "assets/games/mine-dungeons-2.webp", alt: "Mine Dungeons radiant sun-golem boss Pharos" },
        { src: "assets/games/mine-dungeons-1.webp", alt: "Mine Dungeons isometric dungeon raid combat" }
      ]
    },
    {
      slug: "god-mode",
      demo: "god-mode-fps",
      title: "God Mode: Offline Bot FPS",
      rating: "13+ FPS",
      status: "Coming soon on Android",
      hook: "Noir arena. Smart bots.",
      summary: "Stylized golden-noir arena shooter built around smart AI bots, fast gunplay, and zero matchmaking waits.",
      icon: "assets/games/god-mode-icon.webp",
      playUrl: "",
      specs: [
        { k: "Platform", v: "Android" },
        { k: "Controls", v: "Landscape FPS" },
        { k: "Network", v: "100% Offline" },
        { k: "Ads", v: "Zero forced" }
      ],
      shots: [
        { src: "assets/games/god-mode-1.webp", alt: "God Mode Offline Bot FPS boss arena double kill" },
        { src: "assets/games/god-mode-2.webp", alt: "God Mode Offline Bot FPS rooftop Boss Rush firefight" }
      ]
    },
    {
      slug: "arcade-hub",
      title: "8-in-1 Arcade Hub",
      rating: "Everyone 3+",
      status: "In development",
      hook: "Eight 3D rooms. One app.",
      summary: "Eight tactile 3D arcade rooms in one offline app: sink gold buckets, topple domino timber, clean pools, and outrun AI rivals.",
      icon: "assets/arcade-hub-icon.webp",
      playUrl: "",
      specs: [
        { k: "Platform", v: "Android" },
        { k: "Modes", v: "8 Arcade rooms" },
        { k: "Network", v: "100% Offline" },
        { k: "Ads", v: "Zero forced" }
      ],
      shots: [
        { src: "assets/games/arcade-hub-1.webp", alt: "8-in-1 Arcade Hub multi-room 3D preview" },
        { src: "assets/games/arcade-hub-2.webp", alt: "8-in-1 Arcade Hub Gold Swish and Timber Fall gameplay" }
      ]
    }
  ];

  var activeIdx = 0;
  var modalIdx = 0;
  var shotIdx = 0;
  var swipeStartX = null;

  var stageMedia = document.getElementById("stage-media");
  var stageImg = document.getElementById("stage-img");
  var stageRating = document.getElementById("stage-rating");
  var stageStatus = document.getElementById("stage-status");
  var stageTitle = document.getElementById("stage-title");
  var stageHook = document.getElementById("stage-hook");

  var heroOpenBtn = document.getElementById("hero-open-btn");
  var btnPrev = document.getElementById("btn-prev");
  var btnNext = document.getElementById("btn-next");
  var gameTabs = Array.prototype.slice.call(document.querySelectorAll(".game-tab"));
  var openButtons = Array.prototype.slice.call(document.querySelectorAll("[data-open-game]"));
  var posters = Array.prototype.slice.call(document.querySelectorAll(".poster"));
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));

  var modal = document.getElementById("game-modal");
  var modalIcon = document.getElementById("modal-icon");
  var modalTitle = document.getElementById("modal-title");
  var modalSubtitle = document.getElementById("modal-subtitle");
  var modalViewer = document.getElementById("modal-viewer");
  var modalImg = document.getElementById("modal-img");
  var modalThumbs = document.getElementById("modal-thumbs");
  var modalSummary = document.getElementById("modal-summary");
  var modalSpecs = document.getElementById("modal-specs");
  var modalCta = document.getElementById("modal-cta");
  var modalDemo = document.createElement("a");
  modalDemo.className = "btn-primary";
  modalDemo.textContent = "Play 5-Min Demo";
  var modalShare = document.getElementById("modal-share");
  var modalClose = document.getElementById("modal-close");
  var shotPrev = document.getElementById("shot-prev");
  var shotNext = document.getElementById("shot-next");

  function setHeroGame(nextIdx, animate) {
    activeIdx = (nextIdx + GAMES.length) % GAMES.length;
    var g = GAMES[activeIdx];
    if (animate && stageMedia) {
      stageMedia.classList.add("is-switching");
      window.setTimeout(function () {
        stageMedia.classList.remove("is-switching");
      }, 110);
    }
    stageImg.src = g.shots[0].src;
    stageImg.alt = g.shots[0].alt;
    stageRating.textContent = g.rating;
    stageStatus.textContent = g.status;
    stageTitle.textContent = g.title;
    stageHook.textContent = g.hook;

    gameTabs.forEach(function (tab) {
      var selected = Number(tab.getAttribute("data-game")) === activeIdx;
      tab.classList.toggle("is-selected", selected);
      tab.setAttribute("aria-selected", String(selected));
      if (selected) {
        tab.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      }
    });
  }

  function renderModalShot(nextShot) {
    var g = GAMES[modalIdx];
    shotIdx = (nextShot + g.shots.length) % g.shots.length;
    modalImg.src = g.shots[shotIdx].src;
    modalImg.alt = g.shots[shotIdx].alt;
    var thumbs = modalThumbs.querySelectorAll(".thumb-btn");
    thumbs.forEach(function (btn, i) {
      btn.classList.toggle("is-active", i === shotIdx);
      btn.setAttribute("aria-pressed", String(i === shotIdx));
    });
  }

  function openGameSheet(index, updateHash) {
    modalIdx = (index + GAMES.length) % GAMES.length;
    setHeroGame(modalIdx, false);
    var g = GAMES[modalIdx];

    modalIcon.src = g.icon;
    modalIcon.alt = g.title + " icon";
    modalTitle.textContent = g.title;
    modalSubtitle.textContent = g.rating + " / " + g.status;
    modalSummary.textContent = g.summary;

    modalSpecs.innerHTML = "";
    g.specs.forEach(function (item) {
      var wrap = document.createElement("div");
      var dt = document.createElement("dt");
      dt.textContent = item.k;
      var dd = document.createElement("dd");
      dd.textContent = item.v;
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      modalSpecs.appendChild(wrap);
    });

    modalThumbs.innerHTML = "";
    g.shots.forEach(function (shot, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "thumb-btn" + (i === 0 ? " is-active" : "");
      b.setAttribute("aria-label", "Screenshot " + (i + 1));
      b.setAttribute("aria-pressed", String(i === 0));
      var im = document.createElement("img");
      im.src = shot.src;
      im.alt = "";
      b.appendChild(im);
      b.addEventListener("click", function () { renderModalShot(i); });
      modalThumbs.appendChild(b);
    });

    modalDemo.remove();
    modalCta.className = g.demo ? "btn-ghost" : "btn-primary";
    if (g.demo) {
      modalDemo.href = "./playtest/" + g.demo + "/";
      modalCta.before(modalDemo);
    }
    if (g.playUrl) {
      modalCta.href = g.playUrl;
      modalCta.textContent = "Get on Google Play";
    } else {
      modalCta.href = "mailto:support@greatestdev.dev?subject=" + encodeURIComponent("Launch alert: " + g.title);
      modalCta.textContent = "Get launch alert";
    }
    modalShare.textContent = "Copy link";

    renderModalShot(0);
    if (updateHash !== false) {
      history.replaceState(null, "", "#game=" + g.slug);
    }
    if (modal && !modal.open) {
      modal.showModal();
    }
  }

  function closeGameSheet() {
    if (modal && modal.open) modal.close();
    if (window.location.hash.indexOf("#game=") === 0) {
      history.replaceState(null, "", window.location.pathname);
    }
  }

  gameTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setHeroGame(Number(tab.getAttribute("data-game")), true);
    });
  });

  if (heroOpenBtn) heroOpenBtn.addEventListener("click", function () { openGameSheet(activeIdx, true); });
  if (btnPrev) btnPrev.addEventListener("click", function () { setHeroGame(activeIdx - 1, true); });
  if (btnNext) btnNext.addEventListener("click", function () { setHeroGame(activeIdx + 1, true); });

  openButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      openGameSheet(Number(btn.getAttribute("data-open-game")), true);
    });
  });

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      posters.forEach(function (p) {
        p.classList.toggle("is-hidden", f !== "all" && p.getAttribute("data-track") !== f);
      });
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
    });
  });

  if (shotPrev) shotPrev.addEventListener("click", function () { renderModalShot(shotIdx - 1); });
  if (shotNext) shotNext.addEventListener("click", function () { renderModalShot(shotIdx + 1); });
  if (modalClose) modalClose.addEventListener("click", closeGameSheet);

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeGameSheet();
    });
    modal.addEventListener("cancel", function (e) {
      e.preventDefault();
      closeGameSheet();
    });
  }

  if (modalViewer) {
    modalViewer.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length === 1) swipeStartX = e.touches[0].clientX;
    }, { passive: true });
    modalViewer.addEventListener("touchend", function (e) {
      if (swipeStartX === null || !e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - swipeStartX;
      swipeStartX = null;
      if (Math.abs(dx) > 40) {
        renderModalShot(dx < 0 ? shotIdx + 1 : shotIdx - 1);
      }
    }, { passive: true });
  }

  if (modalShare) {
    modalShare.addEventListener("click", function () {
      var g = GAMES[modalIdx];
      var shareUrl = window.location.origin + window.location.pathname + "#game=" + g.slug;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(function () {
          modalShare.textContent = "Link copied";
        }).catch(function () {
          modalShare.textContent = "#game=" + g.slug;
        });
      } else {
        modalShare.textContent = "#game=" + g.slug;
      }
    });
  }

  window.addEventListener("keydown", function (e) {
    if (modal && modal.open) {
      if (e.key === "ArrowRight") renderModalShot(shotIdx + 1);
      else if (e.key === "ArrowLeft") renderModalShot(shotIdx - 1);
      return;
    }
    if (e.key === "ArrowRight") setHeroGame(activeIdx + 1, true);
    else if (e.key === "ArrowLeft") setHeroGame(activeIdx - 1, true);
  });

  // Shareable deep-link support (#game=god-mode)
  function checkHash() {
    var match = window.location.hash.match(/^#game=([a-z0-9-]+)$/);
    if (!match) return;
    for (var i = 0; i < GAMES.length; i++) {
      if (GAMES[i].slug === match[1]) {
        openGameSheet(i, false);
        break;
      }
    }
  }
  window.addEventListener("hashchange", checkHash);
  checkHash();
})();
