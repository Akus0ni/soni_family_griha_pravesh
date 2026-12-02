/* Sound: the ribbon snip and the background music.
   Everything is synthesised with the Web Audio API, so there are no audio
   files to license. The snip and the music use separate output paths, so
   pausing the music never silences the snip. */
window.Sound = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // iOS: play even when the ringer switch is on silent (Safari 17+).
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) {}
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function makeReverb(c, seconds, decay) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    const conv = c.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  /* ---------- Scissors: a crisp metallic "snip" ---------- */
  function snip() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime + 0.01;
    const out = c.createGain();
    out.gain.value = 0.5;
    out.connect(c.destination);
    // The blades shearing: a short burst of bright noise
    const len = Math.floor(c.sampleRate * 0.08);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2600;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.6, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    src.connect(hp).connect(g).connect(out);
    src.start(t);
    // ...and the faint ring of steel as they close
    for (const [f, amp] of [[3150, 0.05], [4720, 0.03]]) {
      const o = c.createOscillator();
      const og = c.createGain();
      o.frequency.value = f;
      og.gain.setValueAtTime(0, t + 0.02);
      og.gain.linearRampToValueAtTime(amp, t + 0.025);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(og).connect(out);
      o.start(t + 0.02);
      o.stop(t + 0.25);
    }
  }

  /* ---------- Background music: "Welcome home" ----------
     A slow, warm soundscape in Raag Bhupali (S R G P D: bright and
     auspicious): a breathing string pad, a mellow tanpura, a bansuri-style
     flute that glides between notes, and the odd wind-chime sparkle. */
  const SA = 146.83; // tonic D3; the flute plays an octave above
  const BEAT = 0.72;
  // Each note: [semitones from Sa, beats, glide into it?]
  const PHRASES = [
    [[0, 1], [2, 1], [4, 2, 1], [7, 1], [4, 1], [2, 1], [0, 3]],
    [[4, 1], [7, 1], [9, 2, 1], [7, 1], [9, 0.5], [12, 0.5], [9, 1], [7, 3, 1]],
    [[-3, 1], [0, 1], [2, 1], [4, 3, 1], [2, 1], [0, 1], [-3, 1], [0, 3, 1]],
    [[7, 1], [9, 1], [12, 3, 1], [14, 1], [12, 1], [9, 1], [7, 3, 1]],
    [[12, 2], [9, 1], [7, 1], [4, 2, 1], [2, 1], [0, 3, 1]],
    [[4, 2], [7, 1], [4, 1], [2, 1], [4, 1], [2, 1], [0, 1], [-3, 1], [0, 4, 1]],
  ];
  const TANPURA = [-5, 0, 0, -12]; // Pa, Sa, Sa, low Sa
  const CHIME_NOTES = [0, 2, 4, 7, 9, 12];

  const hz = (semi, base) => base * Math.pow(2, semi / 12);

  let master = null, bus = null, noise = null;
  let live = [], pad = [], timer = null;
  let nextTan = 0, tanIdx = 0, nextPhrase = 0, nextChime = 0, lastPhrase = -1;
  let playing = false, fileAudio = null, fileFade = null;
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn(playing));

  function track(node, stopAt) {
    node.stop(stopAt);
    live.push(node);
    node.onended = () => { live = live.filter((n) => n !== node); };
  }

  function buildGraph(c) {
    master = c.createGain();
    master.gain.value = 0;
    master.connect(c.destination);
    bus = c.createGain();
    bus.connect(master);
    const rv = makeReverb(c, 4.2, 2.4);
    const wet = c.createGain();
    wet.gain.value = 0.7;
    bus.connect(rv).connect(wet).connect(master);
    // Two seconds of soft noise, reused for the flute's breath.
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  // A sustained, slowly breathing chord on Sa–Pa–Sa'.
  function startPad(t) {
    const c = ctx;
    const out = c.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.05, t + 4);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 700;
    lp.Q.value = 0.5;
    lp.connect(out).connect(bus);
    const lfo = c.createOscillator();
    const lfoAmt = c.createGain();
    lfo.frequency.value = 0.06;
    lfoAmt.gain.value = 260;
    lfo.connect(lfoAmt).connect(lp.frequency);
    lfo.start(t);
    pad.push(lfo);
    for (const [semi, type, level] of [[0, "sine", 1], [7, "sine", 0.6], [12, "triangle", 0.35], [-12, "sine", 0.5]]) {
      for (const cents of [-5, 5]) {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = type;
        o.frequency.value = hz(semi, SA);
        o.detune.value = cents;
        g.gain.value = level * 0.5;
        o.connect(g).connect(lp);
        o.start(t);
        pad.push(o);
      }
    }
  }

  // A soft tanpura pluck built from pure harmonics (no buzz).
  function tanpura(f, t) {
    const c = ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.03, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.8);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1600, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + 3);
    lp.connect(g).connect(bus);
    for (let n = 1; n <= 6; n++) {
      const o = c.createOscillator();
      const og = c.createGain();
      o.frequency.value = f * n;
      og.gain.value = 1 / Math.pow(n, 1.4);
      o.connect(og).connect(lp);
      o.start(t);
      track(o, t + 3.9);
    }
  }

  // One legato flute phrase: a single voice that glides note to note,
  // with breath noise and vibrato that blooms on held notes.
  function flute(phrase, t0) {
    const c = ctx;
    const base = SA * 2;
    const peak = 0.1;

    const osc = c.createOscillator();
    const over = c.createOscillator();
    const overGain = c.createGain();
    overGain.gain.value = 0.12;
    const vib = c.createOscillator();
    vib.frequency.value = 5;
    const vibAmt = c.createGain();
    vibAmt.gain.value = 0;
    vib.connect(vibAmt).connect(osc.frequency);

    const amp = c.createGain();
    amp.gain.value = 0;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2400;
    osc.connect(amp);
    over.connect(overGain).connect(amp);
    amp.connect(lp).connect(bus);

    const breath = c.createBufferSource();
    breath.buffer = noise;
    breath.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1500;
    bp.Q.value = 0.8;
    const breathAmp = c.createGain();
    breathAmp.gain.value = 0;
    breath.connect(bp).connect(breathAmp).connect(lp);

    let t = t0;
    phrase.forEach(([semi, beats, glide], i) => {
      const f = hz(semi, base);
      const dur = beats * BEAT;
      if (i === 0) {
        osc.frequency.setValueAtTime(f, t);
        over.frequency.setValueAtTime(f * 2, t);
        amp.gain.setValueAtTime(0, t);
        amp.gain.setTargetAtTime(peak, t, 0.09);
        breathAmp.gain.setValueAtTime(0, t);
        breathAmp.gain.setTargetAtTime(0.02, t, 0.05);
        breathAmp.gain.setTargetAtTime(0.006, t + 0.15, 0.2);
      } else {
        const tc = glide ? 0.07 : 0.018; // meend: a slow slide into the note
        osc.frequency.setTargetAtTime(f, t, tc);
        over.frequency.setTargetAtTime(f * 2, t, tc);
        if (!glide) {
          amp.gain.setTargetAtTime(peak * 0.6, t - 0.04, 0.015);
          amp.gain.setTargetAtTime(peak * (0.85 + Math.random() * 0.15), t, 0.05);
        }
      }
      vibAmt.gain.setTargetAtTime(0, t, 0.03);
      if (dur >= 1.2) vibAmt.gain.setTargetAtTime(f * 0.008, t + 0.45, 0.25);
      t += dur;
    });
    amp.gain.setTargetAtTime(0, t - 0.1, 0.22);
    breathAmp.gain.setTargetAtTime(0, t - 0.1, 0.1);

    const stopAt = t + 1.6;
    for (const node of [osc, over, vib, breath]) {
      node.start(t0);
      track(node, stopAt);
    }
    return t;
  }

  // A few soft, glassy notes high above, like wind chimes at the door.
  function chimes(t) {
    const c = ctx;
    const count = 2 + Math.floor(Math.random() * 3);
    let at = t;
    for (let k = 0; k < count; k++) {
      const f = hz(CHIME_NOTES[Math.floor(Math.random() * CHIME_NOTES.length)], SA * 8);
      for (const [ratio, level, decay] of [[1, 1, 2.2], [2.76, 0.15, 0.8]]) {
        const o = c.createOscillator();
        const g = c.createGain();
        o.frequency.value = f * ratio;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.014 * level, at + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
        o.connect(g).connect(bus);
        o.start(at);
        track(o, at + decay + 0.05);
      }
      at += 0.18 + Math.random() * 0.2;
    }
  }

  function pickPhrase() {
    let i;
    do { i = Math.floor(Math.random() * PHRASES.length); } while (i === lastPhrase);
    lastPhrase = i;
    return PHRASES[i];
  }

  function schedule() {
    const horizon = ctx.currentTime + 2;
    while (nextTan < horizon) {
      tanpura(hz(TANPURA[tanIdx % 4], SA), nextTan);
      nextTan += tanIdx % 4 === 3 ? 2 : 1.35;
      tanIdx++;
    }
    while (nextPhrase < horizon) {
      const end = flute(pickPhrase(), nextPhrase);
      nextPhrase = end + BEAT * (2 + Math.floor(Math.random() * 3));
    }
    while (nextChime < horizon) {
      chimes(nextChime);
      nextChime += 7 + Math.random() * 6;
    }
  }

  function startSynth(delay) {
    const c = getCtx();
    if (!c) return false;
    if (!master) buildGraph(c);
    const at = c.currentTime + delay;
    startPad(at);
    nextTan = at + 0.4;
    tanIdx = 0;
    nextPhrase = at + 3.2; // let the pad bloom before the flute enters
    nextChime = at + 1.6;
    master.gain.cancelScheduledValues(c.currentTime);
    master.gain.setValueAtTime(master.gain.value, c.currentTime);
    master.gain.setValueAtTime(master.gain.value, at);
    master.gain.linearRampToValueAtTime(0.85, at + 3);
    schedule();
    timer = setInterval(schedule, 300);
    return true;
  }

  function stopSynth() {
    clearInterval(timer);
    timer = null;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.6);
    const nodes = live.concat(pad);
    live = [];
    pad = [];
    setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch (_) {} }), 700);
  }

  const musicConfig = () => (window.INVITATION && window.INVITATION.music) || {};
  let fileFailed = false; // a missing/unplayable file falls back to the built-in music

  function playFile(src, delay) {
    const target = Math.min(1, Math.max(0, musicConfig().volume ?? 0.7));
    if (!fileAudio) {
      fileAudio = new Audio(src);
      fileAudio.loop = true;
      fileAudio.addEventListener("error", () => {
        console.warn(`Music file "${src}" could not be loaded; using the built-in music instead.`);
        fileFailed = true;
        clearInterval(fileFade);
        if (playing) startSynth(0);
      });
    }
    // play() has to be called inside the tap; the volume fades up afterwards.
    fileAudio.volume = 0;
    fileAudio.play().catch(() => {});
    clearInterval(fileFade);
    const startAt = performance.now() + delay * 1000;
    fileFade = setInterval(() => {
      const k = (performance.now() - startAt) / 3000;
      if (k < 0) return;
      fileAudio.volume = Math.min(target, target * k);
      if (k >= 1) clearInterval(fileFade);
    }, 50);
  }

  const usingFile = () => !!musicConfig().src && !fileFailed;

  // Call from inside a tap. `delay` (seconds) lets the music swell in later,
  // e.g. as the door opens after the ribbon is cut.
  function play(delay = 0) {
    if (playing) return true;
    getCtx(); // unlock Web Audio during the tap, in case a fallback is needed
    if (usingFile()) {
      playFile(musicConfig().src, delay);
      playing = true;
    } else {
      playing = startSynth(delay);
    }
    emit();
    return playing;
  }

  function pause() {
    if (!playing) return;
    if (usingFile()) { clearInterval(fileFade); fileAudio.pause(); }
    else if (timer) stopSynth();
    playing = false;
    emit();
  }

  // Don't keep playing in a background tab.
  let resumeOnReturn = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) { resumeOnReturn = true; pause(); }
    else if (!document.hidden && resumeOnReturn) { resumeOnReturn = false; play(); }
  });

  return {
    snip,
    play,
    pause,
    toggleMusic() { if (playing) pause(); else play(); return playing; },
    onChange(fn) { listeners.add(fn); },
    get isPlaying() { return playing; },
  };
})();
