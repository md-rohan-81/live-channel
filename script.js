/* ═══════════════════════════════════════════
   BUP CSE LIVE — FIFA 2026 Stream Console
   Player Logic & Channel Manager
   ═══════════════════════════════════════════ */

"use strict";

/* ── Channel Data ── */
const channels = [
  {
    name: "FIFA World Cup 2026 🅱️",
    url: "https://tvsen7.aynaott.com/tsports-hd/tracks-v1a1/mono.ts.m3u8",
    icon: "⚽",
    cat: "⚽ FIFA World Cup 2026",
  },
  {
    name: "FIFA World Cup 2026",
    url: "https://owrcovcrpy.gpcdn.net/bpk-tv/1709/output/index.m3u8",
    icon: "🏆",
    cat: "⚽ FIFA World Cup 2026",
  },
  {
    name: "FIFA World Cup 2026 (Alt)",
    url: "https://owrcovcrpy.gpcdn.net/bpk-tv/1702/output/1702-audio_113322_eng=113200-video=2202800.m3u8",
    icon: "🏆",
    cat: "⚽ FIFA World Cup 2026",
  },
  {
    name: "FIFA 2026 Rakuten",
    url: "https://a62dad94.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWV1X0ZJRkFQbHVzRW5nbGlzaF9ITFM/playlist.m3u8",
    icon: "📡",
    cat: "⚽ FIFA World Cup 2026",
  },
  {
    name: "Somoy TV",
    url: "https://owrcovcrpy.gpcdn.net/bpk-tv/1702/output/index.m3u8",
    icon: "📰",
    cat: "🇧🇩 বাংলাদেশ নিউজ",
  },
  {
    name: "T Sports HD",
    url: "http://198.195.239.50:8095/Tsports/tracks-v1a1/mono.m3u8",
    icon: "🏏",
    cat: "🏅 স্পোর্টস চ্যানেল",
  },
];

/* ── State ── */
let currentHls = null;
let currentIndex = -1;
let selectedQuality = "auto";

/* ── DOM Refs ── */
const sidebar = document.getElementById("sidebar");
const videoEl = document.getElementById("videoPlayer");
const loadingScreen = document.getElementById("loadingScreen");
const errorScreen = document.getElementById("errorScreen");
const welcomeScreen = document.getElementById("welcomeScreen");
const nowPlayingName = document.getElementById("nowPlayingName");
const qualityStatus = document.getElementById("qualityStatus");
const qualitySelect = document.getElementById("qualitySelect");
const infoChName = document.getElementById("infoChName");
const infoQuality = document.getElementById("infoQuality");
const playPauseBtn = document.getElementById("playPauseBtn");
const playLabel = document.getElementById("playLabel");
const playIcon = document.getElementById("playIcon");
const pauseIcon = document.getElementById("pauseIcon");
const liveIndicator = document.getElementById("liveIndicator");
const chCountBadge = document.getElementById("chCountBadge");
const muteBtn = document.getElementById("muteBtn");
const muteLabel = document.getElementById("muteLabel");
const volumeOnIcon = document.getElementById("volumeOnIcon");
const volumeOffIcon = document.getElementById("volumeOffIcon");

/* ══════════════════
   BUILD SIDEBAR
══════════════════ */
(function buildSidebar() {
  chCountBadge.textContent = channels.length;

  const cats = [...new Set(channels.map((c) => c.cat))];

  cats.forEach((cat) => {
    const group = document.createElement("div");
    group.className = "channel-group";

    const label = document.createElement("div");
    label.className = "group-label";
    label.textContent = cat;
    group.appendChild(label);

    channels.forEach((ch, i) => {
      if (ch.cat !== cat) return;

      const item = document.createElement("div");
      item.className = "channel-item";
      item.id = `ch-${i}`;
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
      item.setAttribute("aria-label", `Play ${ch.name}`);

      item.innerHTML = `
        <div class="channel-icon">${ch.icon}</div>
        <div class="channel-info">
          <div class="channel-name">${ch.name}</div>
        </div>
        <div class="ch-num">${String(i + 1).padStart(2, "0")}</div>
      `;

      item.addEventListener("click", () => loadChannel(i));
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          loadChannel(i);
        }
      });

      group.appendChild(item);
    });

    sidebar.appendChild(group);
  });
})();

/* ══════════════════
   WELCOME PARTICLES
══════════════════ */
(function spawnParticles() {
  const container = document.getElementById("particles");
  if (!container) return;

  for (let i = 0; i < 22; i++) {
    const p = document.createElement("div");
    const size = Math.random() * 2.5 + 1;
    const x = Math.random() * 100;
    const dur = Math.random() * 6 + 4;
    const del = Math.random() * 6;

    p.style.cssText = `
      position: absolute;
      bottom: -4px;
      left: ${x}%;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: ${Math.random() > 0.5 ? "rgba(56,189,248," : "rgba(34,197,94,"}${(Math.random() * 0.5 + 0.3).toFixed(2)});
      animation: rise ${dur}s ${del}s linear infinite;
      pointer-events: none;
    `;
    container.appendChild(p);
  }

  // Inject keyframe once
  if (!document.getElementById("particle-style")) {
    const style = document.createElement("style");
    style.id = "particle-style";
    style.textContent = `
      @keyframes rise {
        0%   { transform: translateY(0)    scale(1);   opacity: 0; }
        10%  { opacity: 1; }
        90%  { opacity: 0.6; }
        100% { transform: translateY(-80vh) scale(0.4); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
})();

/* ══════════════════
   CHANNEL LOADER
══════════════════ */
function loadChannel(i) {
  const ch = channels[i];
  if (!ch) return;

  // Update sidebar active state
  document
    .querySelectorAll(".channel-item")
    .forEach((el) => el.classList.remove("active"));
  const el = document.getElementById(`ch-${i}`);
  if (el) {
    el.classList.add("active");
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  currentIndex = i;

  // UI state
  setScreen("loading");
  nowPlayingName.textContent = ch.name;
  infoChName.textContent = ch.name;
  liveIndicator.classList.remove("visible");

  // Reset video
  videoEl.style.visibility = "hidden";
  videoEl.removeAttribute("src");
  videoEl.load();

  if (currentHls) {
    currentHls.destroy();
    currentHls = null;
  }

  /* HLS.js path */
  if (Hls.isSupported()) {
    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: true,
      backBufferLength: 90,
      maxBufferLength: 30,
      capLevelToPlayerSize: false,
    });
    currentHls = hls;

    hls.loadSource(ch.url);
    hls.attachMedia(videoEl);

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      buildQualityOptions();
      applySelectedQuality();
      videoEl.play().catch(() => {});
      videoEl.style.visibility = "visible";
      setScreen("player");
      liveIndicator.classList.add("visible");
    });

    hls.on(Hls.Events.LEVEL_SWITCHED, () => updateQualityLabel());

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) setScreen("error");
    });

    /* Native HLS (Safari / iOS) */
  } else if (videoEl.canPlayType("application/vnd.apple.mpegurl")) {
    videoEl.src = ch.url;
    videoEl.play().catch(() => {});
    videoEl.style.visibility = "visible";
    setScreen("player");
    liveIndicator.classList.add("visible");
    buildNativeQualityOptions();

    /* Not supported */
  } else {
    setScreen("error");
  }
}

/* ── Screen Manager ── */
function setScreen(state) {
  loadingScreen.classList.add("hidden");
  errorScreen.classList.add("hidden");
  welcomeScreen.classList.add("hidden");

  if (state === "loading") loadingScreen.classList.remove("hidden");
  if (state === "error") {
    errorScreen.classList.remove("hidden");
    liveIndicator.classList.remove("visible");
  }
  if (state === "welcome") welcomeScreen.classList.remove("hidden");
  // 'player' = all hidden, video visible
}

/* ══════════════════
   QUALITY CONTROLS
══════════════════ */
function buildQualityOptions() {
  qualitySelect.innerHTML = `<option value="auto">AUTO</option><option value="hd">HD Best</option>`;
  if (!currentHls?.levels?.length) return;

  currentHls.levels
    .map((lv, idx) => ({ idx, h: lv.height || 0, br: lv.bitrate || 0 }))
    .sort((a, b) => b.h - a.h || b.br - a.br)
    .forEach(({ idx, h, br }) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      const label = h ? `${h}p` : `${Math.round(br / 1000)}kbps`;
      opt.textContent = h >= 720 ? `HD ${label}` : label;
      qualitySelect.appendChild(opt);
    });

  qualitySelect.value = selectedQuality;
}

function buildNativeQualityOptions() {
  qualitySelect.innerHTML = `<option value="auto">AUTO</option><option value="hd">HD Best</option>`;
  selectedQuality = "auto";
  updateQualityLabel("AUTO");
}

function setQuality(value) {
  selectedQuality = value;
  applySelectedQuality();
}

function applySelectedQuality() {
  if (!currentHls) {
    updateQualityLabel("AUTO");
    return;
  }

  if (selectedQuality === "auto") {
    currentHls.currentLevel = -1;
    updateQualityLabel("AUTO");
    return;
  }

  if (selectedQuality === "hd") {
    if (!currentHls.levels?.length) { updateQualityLabel("AUTO"); return; }
    const best = currentHls.levels.reduce((bIdx, lv, idx, arr) => {
      const score = (lv.height || 0) * 1e7 + (lv.bitrate || 0);
      const bScore = (arr[bIdx].height || 0) * 1e7 + (arr[bIdx].bitrate || 0);
      return score > bScore ? idx : bIdx;
    }, 0);
    currentHls.currentLevel = best;
    updateQualityLabel(levelLabel(currentHls.levels[best], "HD"));
    return;
  }

  const lvIdx = Number(selectedQuality);
  if (!Number.isNaN(lvIdx)) {
    currentHls.currentLevel = lvIdx;
    updateQualityLabel(levelLabel(currentHls.levels[lvIdx]));
  }
}

function levelLabel(lv, prefix = "") {
  if (!lv) return "AUTO";
  const label = lv.height
    ? `${lv.height}p`
    : `${Math.round((lv.bitrate || 0) / 1000)}kbps`;
  return `${prefix ? prefix + " " : ""}${label}`.trim();
}

function updateQualityLabel(forceLabel) {
  let label = forceLabel;
  if (!label && currentHls) {
    label =
      currentHls.currentLevel === -1
        ? "AUTO"
        : levelLabel(currentHls.levels[currentHls.currentLevel]);
  }
  label = label || "AUTO";
  qualityStatus.textContent = label;
  infoQuality.textContent = label;
}

/* ══════════════════
   PLAYER CONTROLS
══════════════════ */
function reloadChannel() {
  if (currentIndex >= 0) loadChannel(currentIndex);
}

function updateMuteBtn() {
  if (!muteLabel || !volumeOnIcon || !volumeOffIcon) return;
  const muted = videoEl.muted || videoEl.volume === 0;
  volumeOnIcon.style.display = muted ? "none" : "block";
  volumeOffIcon.style.display = muted ? "block" : "none";
  muteLabel.textContent = muted ? "Unmute" : "Mute";
  if (muteBtn) muteBtn.setAttribute("aria-pressed", String(muted));
}

function toggleMute() {
  videoEl.muted = !videoEl.muted;
  updateMuteBtn();
}

videoEl.addEventListener("volumechange", updateMuteBtn);

function togglePlay() {
  if (videoEl.paused) {
    videoEl.play();
    setPlayBtn(false);
  } else {
    videoEl.pause();
    setPlayBtn(true);
  }
}

function setPlayBtn(paused) {
  if (paused) {
    playIcon.style.display = "block";
    pauseIcon.style.display = "none";
    playLabel.textContent = "Play";
  } else {
    playIcon.style.display = "none";
    pauseIcon.style.display = "block";
    playLabel.textContent = "Pause";
  }
}

// Sync button with native video events
videoEl.addEventListener("play", () => setPlayBtn(false));
videoEl.addEventListener("pause", () => setPlayBtn(true));

function toggleFullscreen() {
  const container = document.getElementById("playerArea");
  if (!document.fullscreenElement) {
    container.requestFullscreen().catch(() => videoEl.requestFullscreen());
  } else {
    document.exitFullscreen();
  }
}

/* ══════════════════
   KEYBOARD SHORTCUTS
══════════════════ */
document.addEventListener("keydown", (e) => {
  // Ignore when focus is inside an input/select
  if (["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return;

  switch (e.key) {
    case "f":
    case "F":
      toggleFullscreen();
      break;
    case " ":
      e.preventDefault();
      togglePlay();
      break;
    case "ArrowDown":
      if (currentIndex < channels.length - 1) loadChannel(currentIndex + 1);
      break;
    case "ArrowUp":
      if (currentIndex > 0) loadChannel(currentIndex - 1);
      break;
    case "r":
    case "R":
      reloadChannel();
      break;
    case "m":
    case "M":
      toggleMute();
      break;
  }
});

/* Double-click for fullscreen */
document
  .getElementById("videoWrapper")
  .addEventListener("dblclick", toggleFullscreen);

/* ══════════════════
   EXPOSE GLOBALS
   (for onclick= in HTML)
══════════════════ */
window.togglePlay = togglePlay;
window.reloadChannel = reloadChannel;
window.toggleFullscreen = toggleFullscreen;
window.toggleMute = toggleMute;
window.setQuality = setQuality;
window.loadChannel = loadChannel;

/* ══════════════════
   AUTO-HIDE CONTROLS
   Works in normal + fullscreen mode
══════════════════ */
(function initAutoHideControls() {
  const overlay = document.getElementById("videoOverlay");
  const wrapper = document.getElementById("videoWrapper");
  let hideTimer = null;

  function showControls() {
    overlay.classList.add("controls-visible");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      overlay.classList.remove("controls-visible");
    }, 1000);
  }

  function keepVisible() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      overlay.classList.remove("controls-visible");
    }, 1000);
  }

  function hideControls() {
    clearTimeout(hideTimer);
    overlay.classList.remove("controls-visible");
  }

  // Returns the active fullscreen root or wrapper
  function getActiveRoot() {
    return document.fullscreenElement || document.webkitFullscreenElement || wrapper;
  }

  // Click: toggle or keep visible
  function handleClick(e) {
    if (e.target.closest(".controls-bar")) {
      keepVisible();
      return;
    }
    if (overlay.classList.contains("controls-visible")) {
      hideControls();
    } else {
      showControls();
    }
  }

  // Mousemove / touchstart: always show
  function handleMove() { showControls(); }
  function handleTouch() { showControls(); }

  // Attach listeners to a target element
  function attachListeners(el) {
    el.addEventListener("click", handleClick);
    el.addEventListener("mousemove", handleMove);
    el.addEventListener("touchstart", handleTouch, { passive: true });
  }

  // Always attach to wrapper
  attachListeners(wrapper);

  // When entering/leaving fullscreen, also attach to the fullscreen root
  // (so events inside fullscreen overlay are caught)
  document.addEventListener("fullscreenchange", () => {
    const fsEl = document.fullscreenElement;
    if (fsEl) {
      attachListeners(fsEl);
      showControls(); // show once on entering fullscreen
    } else {
      hideControls();
    }
  });

  document.addEventListener("webkitfullscreenchange", () => {
    const fsEl = document.webkitFullscreenElement;
    if (fsEl) {
      attachListeners(fsEl);
      showControls();
    } else {
      hideControls();
    }
  });
})();
