window.SFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "sine", gainVal = 0.08, endFreq = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    tap() {
      tone(320, 0.04, "triangle", 0.04, 220);
    },
    hit() {
      tone(190, 0.09, "sawtooth", 0.08, 70);
    },
    crit() {
      tone(520, 0.12, "square", 0.08, 160);
      setTimeout(() => tone(780, 0.1, "triangle", 0.07, 420), 40);
    },
    hurt() {
      tone(130, 0.14, "sawtooth", 0.1, 55);
    },
    magic() {
      tone(340, 0.18, "sine", 0.08, 720);
    },
    heal() {
      tone(440, 0.12, "sine", 0.07, 660);
      setTimeout(() => tone(660, 0.16, "sine", 0.06, 880), 80);
    },
    coin() {
      tone(980, 0.08, "triangle", 0.06, 1320);
    },
    levelUp() {
      [440, 554, 659, 880].forEach((f, i) => {
        setTimeout(() => tone(f, 0.14, "triangle", 0.07), i * 75);
      });
    },
    death() {
      tone(220, 0.35, "sawtooth", 0.09, 60);
    }
  };
})();
