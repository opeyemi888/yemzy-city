const TRACKS = [
  import.meta.env.BASE_URL + "audio/yemzy-city-theme-1.mp3",
  import.meta.env.BASE_URL + "audio/yemzy-city-theme-2.mp3"
];

export function createMusicPlayer(parent, initiallyEnabled = true, onPreferenceChange = () => {}) {
  const audio = new Audio();
  audio.preload = "auto";
  audio.loop = false;
  let index = 0;
  let enabled = initiallyEnabled;
  let ready = false;
  let started = false;
  const button = document.createElement("button");
  button.className = "music-toggle";
  button.type = "button";
  button.textContent = "MUSIC: LOADING";
  button.setAttribute("aria-label", "Toggle background music");
  parent.appendChild(button);

  function label() {
    button.textContent = ready ? (enabled ? "MUSIC: ON" : "MUSIC: OFF") : "MUSIC: FILES NEEDED";
    button.disabled = !ready;
  }
  function startTrack() {
    if (!enabled || !ready) return;
    audio.src = TRACKS[index];
    audio.load();
    const attempt = audio.play();
    if (attempt?.catch) attempt.catch(() => { button.textContent = "TAP TO PLAY MUSIC"; });
  }
  audio.addEventListener("canplay", () => {
    ready = true; label();
    if(started && enabled && audio.paused) startTrack();
  });
  audio.addEventListener("error", () => { ready = false; label(); });
  audio.addEventListener("ended", () => {
    index = (index + 1) % TRACKS.length;
    startTrack();
  });
  // A metadata probe confirms that the local soundtrack files are actually present.
  audio.src = TRACKS[0];
  audio.load();
  button.addEventListener("click", () => {
    if (!ready) return;
    enabled = !enabled;
    if (enabled) startTrack(); else audio.pause();
    onPreferenceChange(enabled);
    label();
  });
  return {
    start() {
      if (!started) { started = true; if (enabled && ready) startTrack(); }
    },
    setEnabled(value) {
      enabled = Boolean(value);
      if (enabled) startTrack(); else audio.pause();
      label();
    },
    getEnabled: () => enabled,
    button
  };
}
