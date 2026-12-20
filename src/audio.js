// Original procedural YEMZY CITY soundtrack.
// Uses Web Audio synthesis so the preview needs no downloaded music files.
export function createMusicPlayer(parent, initiallyEnabled = true, onPreferenceChange = () => {}) {
  let enabled = initiallyEnabled;
  let started = false;
  let context = null;
  let master = null;
  let scheduler = null;
  let nextStepTime = 0;
  let step = 0;
  let noiseBuffer = null;

  const button = document.createElement("button");
  button.className = "music-toggle";
  button.type = "button";
  button.textContent = enabled ? "MUSIC: ON" : "MUSIC: OFF";
  button.setAttribute("aria-label", "Toggle background music");
  parent.appendChild(button);

  // Four warm, hopeful chords in C major / A minor.
  const progression = [
    { pad: [261.63, 329.63, 392.00, 493.88], bass: 130.81, notes: [261.63, 329.63, 392.00, 493.88] },
    { pad: [220.00, 261.63, 329.63, 392.00], bass: 110.00, notes: [220.00, 261.63, 329.63, 392.00] },
    { pad: [174.61, 220.00, 261.63, 329.63], bass: 87.31, notes: [174.61, 220.00, 261.63, 329.63] },
    { pad: [196.00, 246.94, 293.66, 392.00], bass: 98.00, notes: [196.00, 246.94, 293.66, 392.00] }
  ];
  const melody = [
    [523.25, 587.33, 659.25, 587.33, 523.25, 392.00, 440.00, 523.25],
    [493.88, 523.25, 587.33, 523.25, 440.00, 392.00, 440.00, 493.88],
    [440.00, 523.25, 587.33, 523.25, 392.00, 440.00, 523.25, 587.33],
    [493.88, 587.33, 659.25, 587.33, 523.25, 493.88, 440.00, 392.00]
  ];
  const bpm = 88;
  const beat = 60 / bpm;
  const stepDuration = beat / 2;

  function makeNoise() {
    if (noiseBuffer || !context) return;
    noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  function tone(frequency, when, duration, volume, type = "sine", filterFrequency = 4000) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, when);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFrequency, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), when + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.03);
  }

  function padChord(chord, when) {
    chord.pad.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const voiceGain = context.createGain();
      const filter = context.createBiquadFilter();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency / 2, when);
      oscillator.detune.setValueAtTime(index % 2 ? 4 : -4, when);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(950, when);
      voiceGain.gain.setValueAtTime(0.0001, when);
      voiceGain.gain.linearRampToValueAtTime(0.012, when + 0.55);
      voiceGain.gain.setValueAtTime(0.012, when + beat * 3.4);
      voiceGain.gain.linearRampToValueAtTime(0.0001, when + beat * 4);
      oscillator.connect(filter);
      filter.connect(voiceGain);
      voiceGain.connect(master);
      oscillator.start(when);
      oscillator.stop(when + beat * 4 + 0.05);
    });
  }

  function softKick(when) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(105, when);
    oscillator.frequency.exponentialRampToValueAtTime(48, when + 0.16);
    gain.gain.setValueAtTime(0.11, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.19);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(when);
    oscillator.stop(when + 0.2);
  }

  function shaker(when, volume = 0.012) {
    makeNoise();
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBuffer;
    filter.type = "highpass";
    filter.frequency.setValueAtTime(6500, when);
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.055);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(when);
    source.stop(when + 0.06);
  }

  function scheduleStep(when, currentStep) {
    const beatIndex = Math.floor(currentStep / 2);
    const barIndex = Math.floor(beatIndex / 4) % 4;
    const withinBar = beatIndex % 4;
    const half = currentStep % 2;
    const chord = progression[barIndex];

    if (withinBar === 0 && half === 0) padChord(chord, when);
    if ((withinBar === 0 || withinBar === 2) && half === 0) {
      tone(chord.bass, when, 0.42, 0.055, "triangle", 520);
    }
    if (withinBar === 0 && half === 0) softKick(when);
    if (withinBar === 2 && half === 0) tone(155, when, 0.075, 0.018, "sine", 700);
    if (half === 1) shaker(when, 0.009);

    // Gentle piano-like arpeggio, with a small melodic answer every other beat.
    if (half === 0) {
      const chordTone = chord.notes[(withinBar + barIndex) % chord.notes.length];
      tone(chordTone * 2, when, 0.52, 0.026, "triangle", 2600);
      if (withinBar === 1 || withinBar === 3) {
        const melodyNote = melody[barIndex][(withinBar * 2 + barIndex) % 8];
        tone(melodyNote, when + 0.035, 0.72, 0.018, "sine", 3200);
      }
    }
  }

  function tick() {
    if (!context || !enabled || context.state !== "running") return;
    while (nextStepTime < context.currentTime + 0.12) {
      scheduleStep(nextStepTime, step);
      nextStepTime += stepDuration;
      step = (step + 1) % 32;
    }
  }

  function startScheduler() {
    if (scheduler) window.clearInterval(scheduler);
    nextStepTime = context.currentTime + 0.06;
    scheduler = window.setInterval(tick, 25);
    tick();
  }

  async function start() {
    started = true;
    if (!enabled) return;
    try {
      if (!context) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
          button.textContent = "MUSIC UNAVAILABLE";
          button.disabled = true;
          return;
        }
        context = new AudioContextClass();
        master = context.createGain();
        master.gain.value = 0.72;
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -22;
        compressor.knee.value = 18;
        compressor.ratio.value = 3;
        master.connect(compressor);
        compressor.connect(context.destination);
        makeNoise();
      }
      if (context.state !== "running") await context.resume();
      startScheduler();
      button.textContent = "MUSIC: ON";
    } catch {
      button.textContent = "TAP TO ENABLE MUSIC";
    }
  }

  function pause() {
    if (scheduler) window.clearInterval(scheduler);
    scheduler = null;
    if (context && context.state === "running") context.suspend();
  }

  button.addEventListener("click", async () => {
    enabled = !enabled;
    onPreferenceChange(enabled);
    button.textContent = enabled ? "MUSIC: ON" : "MUSIC: OFF";
    if (enabled) await start();
    else pause();
  });

  return {
    start,
    pause,
    setEnabled(value) {
      enabled = Boolean(value);
      button.textContent = enabled ? "MUSIC: ON" : "MUSIC: OFF";
      if (enabled && started) start();
      else if (!enabled) pause();
    },
    getEnabled: () => enabled,
    button
  };
}
