/**
 * Valentine page — interaction logic
 * GIF switching, No button text cycle + Yes growth, background music + volume.
 * Mobile: No button shows ghost GIF on tap for 2–3s then reverts. Desktop: ghost on hover only.
 */

(function () {
  "use strict";

  const QUESTION_SCREEN_ID = "question-screen";
  const CELEBRATION_SCREEN_ID = "celebration-screen";
  const BTN_YES_ID = "btn-yes";
  const BTN_NO_ID = "btn-no";
  const BTN_NO_TEXT_ID = "btn-no-text";
  const HEARTS_CONTAINER_ID = "hearts-container";
  const CONFETTI_CONTAINER_ID = "confetti-container";
  const GIF_DISPLAY_ID = "gif-display";
  const VOLUME_SLIDER_ID = "volume-slider";
  const BG_MUSIC_ID = "bg-music";

  const GIF_IDLE = "cute-blinking.gif";
  const GIF_YES = "yay.gif";
  const GIF_NO = "ghost-cod-call-of-duty.gif";

  const HEARTS = ["❤️", "💕", "💖", "💗", "💓"];
  const CONFETTI_COLORS = ["#e91e63", "#f48fb1", "#c2185b", "#ffcdd2", "#f8bbd9"];
  const CONFETTI_COUNT = 50;

  const NO_BUTTON_TEXTS = ["Are you sure?", "Really?", "Think again", "Last chance...", "Pretty please?"];
  const GHOST_GIF_DURATION_MS = 2500;

  const questionScreen = document.getElementById(QUESTION_SCREEN_ID);
  const celebrationScreen = document.getElementById(CELEBRATION_SCREEN_ID);
  const btnYes = document.getElementById(BTN_YES_ID);
  const btnNo = document.getElementById(BTN_NO_ID);
  const btnNoText = document.getElementById(BTN_NO_TEXT_ID);
  const heartsContainer = document.getElementById(HEARTS_CONTAINER_ID);
  const confettiContainer = document.getElementById(CONFETTI_CONTAINER_ID);
  const gifDisplay = document.getElementById(GIF_DISPLAY_ID);
  const volumeSlider = document.getElementById(VOLUME_SLIDER_ID);
  const bgMusic = document.getElementById(BG_MUSIC_ID);

  if (!questionScreen || !celebrationScreen || !btnYes || !btnNo || !gifDisplay) return;

  let currentGif = GIF_IDLE;
  let noClickCount = 0;
  let ghostRevertTimer = null;
  let musicStarted = false;

  /**
   * Switch displayed GIF with a short fade. Keeps currentGif in sync.
   */
  function setGif(src) {
    if (!gifDisplay || currentGif === src) return;
    currentGif = src;
    gifDisplay.classList.add("gif-fade-out");
    const img = gifDisplay;
    setTimeout(function () {
      img.src = src;
      img.classList.remove("gif-fade-out");
      img.classList.add("gif-fade-in");
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          img.classList.remove("gif-fade-in");
        });
      });
    }, 350);
  }

  /**
   * Revert GIF to previous state: idle (on question screen) or yay (after Yes).
   */
  function revertGif() {
    if (celebrationScreen.classList.contains("hidden")) {
      setGif(GIF_IDLE);
    } else {
      setGif(GIF_YES);
    }
  }

  /**
   * Start background music on first user interaction (required on many mobile browsers).
   */
  function maybeStartMusic() {
    if (musicStarted || !bgMusic) return;
    musicStarted = true;
    bgMusic.volume = Math.min(1, Math.max(0, parseInt(volumeSlider.value, 10) / 100));
    bgMusic.play().catch(function () {});
  }

  if (bgMusic && volumeSlider) {
    bgMusic.volume = 0.15;
    volumeSlider.value = 15;
    volumeSlider.addEventListener("input", function () {
      var pct = parseInt(volumeSlider.value, 10);
      bgMusic.volume = Math.min(1, Math.max(0, pct / 100));
      maybeStartMusic();
    });
  }

  // Start background music automatically at low volume when page opens (fallback: first click/tap)
  if (bgMusic) {
    bgMusic.volume = 0.15;
    bgMusic.play().then(function () { musicStarted = true; }).catch(function () {});
  }
  document.addEventListener("click", maybeStartMusic, { once: true });
  document.addEventListener("touchstart", maybeStartMusic, { once: true, passive: true });

  // ----- No button: no movement. Desktop = hover ghost GIF; mobile = tap shows ghost 2–3s then revert -----

  btnNo.addEventListener("mouseenter", function () {
    if (ghostRevertTimer) {
      clearTimeout(ghostRevertTimer);
      ghostRevertTimer = null;
    }
    setGif(GIF_NO);
  });

  btnNo.addEventListener("mouseleave", function () {
    revertGif();
  });

  btnNo.addEventListener("click", function () {
    maybeStartMusic();
    setGif(GIF_NO);
    if (ghostRevertTimer) clearTimeout(ghostRevertTimer);
    ghostRevertTimer = setTimeout(function () {
      ghostRevertTimer = null;
      revertGif();
    }, GHOST_GIF_DURATION_MS);

    if (btnNoText) {
      btnNoText.textContent = NO_BUTTON_TEXTS[noClickCount % NO_BUTTON_TEXTS.length];
      noClickCount += 1;
    }

    var growClass = "grow-" + Math.min(noClickCount, 5);
    btnYes.classList.remove("grow-1", "grow-2", "grow-3", "grow-4", "grow-5");
    if (noClickCount <= 5) {
      btnYes.classList.add(growClass);
    }
  });

  btnNo.addEventListener("touchstart", function () {
    if (ghostRevertTimer) clearTimeout(ghostRevertTimer);
    setGif(GIF_NO);
    ghostRevertTimer = setTimeout(function () {
      ghostRevertTimer = null;
      revertGif();
    }, GHOST_GIF_DURATION_MS);
  }, { passive: true });

  // ----- Yes button: switch GIF to yay, then show celebration -----

  function showCelebration() {
    questionScreen.classList.add("hidden");
    celebrationScreen.classList.remove("hidden");
    addFloatingHearts();
    addConfetti();
  }

  function addFloatingHearts() {
    if (!heartsContainer) return;
    for (var i = 0; i < 5; i++) {
      var span = document.createElement("span");
      span.className = "heart-float";
      span.textContent = HEARTS[i % HEARTS.length];
      span.setAttribute("aria-hidden", "true");
      heartsContainer.appendChild(span);
    }
  }

  function addConfetti() {
    if (!confettiContainer) return;
    for (var i = 0; i < CONFETTI_COUNT; i++) {
      var piece = document.createElement("div");
      piece.className = "confetti";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.backgroundColor = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      piece.style.animationDelay = Math.random() * 0.5 + "s";
      piece.style.animationDuration = 2.5 + Math.random() * 1.5 + "s";
      confettiContainer.appendChild(piece);
      setTimeout(function () { piece.remove(); }, 4500);
    }
  }

  btnYes.addEventListener("click", function () {
    maybeStartMusic();
    setGif(GIF_YES);
    btnYes.classList.add("bounce");
    setTimeout(showCelebration, 350);
  });

  btnYes.addEventListener("mouseenter", function () {
    btnYes.style.animation = "none";
    btnYes.offsetHeight;
    btnYes.style.animation = null;
  });
})();
