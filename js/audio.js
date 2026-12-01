/* Sound: the doorbell chime and the background music.
   Everything is synthesised with the Web Audio API, so there are no audio
   files to license. The chime and the music use separate output paths, so
   pausing the music never silences the bell. */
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

  /* ---------- Doorbell: a soft two-tone "ding… dong" ---------- */
  function bellTone(c, out, f, t) {
    // [frequency ratio, amplitude, decay seconds]: inharmonic partials give the bell colour
    const partials = [[1, 1, 2.6], [2, 0.32, 1.5], [2.76, 0.2, 1.0], [5.4, 0.07, 0.5], [0.5, 0.14, 3]];
    for (const [ratio, amp, decay] of partials) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.value = f * ratio;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  }

  function chime() {
    const c = getCtx();
    if (!c) return;
    const out = c.createGain();
    out.gain.value = 0.28;
    const rv = makeReverb(c, 2.4, 3);
    const wet = c.createGain();
    wet.gain.value = 0.35;
    out.connect(c.destination);
    out.connect(rv).connect(wet).connect(c.destination);
    const t = c.currentTime + 0.02;
    bellTone(c, out, 659.25, t);        // E5
    bellTone(c, out, 523.25, t + 0.6);  // C5
  }

  /* ---------- Background music ---------- */
  const SA = 146.83;     // tonic (D3) for the tanpura; melody sits an octave up
  const BEAT = 0.62;
  // Raag Bhupali (S R G P D). Each note: [semitones from Sa, beats]
  const PHRASES = [
    [[4, 1], [2, 1], [0, 1], [-3, 1], [0, 2]],
    [[0, 0.5], [2, 0.5], [4, 1], [7, 1], [4, 1], [2, 2]],
    [[4, 1], [7, 1], [9, 1], [12, 2], [9, 1], [7, 2]],
    [[7, 1], [4, 0.5], [2, 0.5], [4, 1], [2, 1], [0, 2]],
    [[9, 1], [12, 1], [14, 1], [12, 1], [9, 1], [7, 1], [4, 2]],
    [[12, 1], [9, 1], [7, 1], [4, 1], [2, 1], [0, 3]],
  ];
  const TANPURA = [-5, 0, 0, -12]; // Pa, Sa, Sa, low Sa

  const hz = (semi, base) => base * Math.pow(2, semi / 12);

  let master = null, bus = null, live = [], timer = null;
  let nextTan = 0, tanIdx = 0, nextNote = 0, queue = [], lastPhrase = -1;
  let playing = false, fileAudio = null;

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
    bus.gain.value = 1;
    bus.connect(master);
    const rv = makeReverb(c, 3.4, 2.6);
    const wet = c.createGain();
    wet.gain.value = 0.55;
    bus.connect(rv).connect(wet).connect(master);
  }

  function tanpura(f, t) {
    const c = ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 2;
    lp.frequency.setValueAtTime(1900, t);
    lp.frequency.exponentialRampToValueAtTime(520, t + 3.6);
    lp.connect(g).connect(bus);
    for (const cents of [-4, 4]) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.detune.value = cents;
      o.connect(lp);
      o.start(t);
      track(o, t + 4.5);
    }
    const s = c.createOscillator();
    const sg = c.createGain();
    s.frequency.value = f;
    sg.gain.setValueAtTime(0, t);
    sg.gain.linearRampToValueAtTime(0.04, t + 0.08);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);
    s.connect(sg).connect(bus);
    s.start(t);
    track(s, t + 4.5);
  }

  function strike(f, t, amp) {
    const c = ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
    g.connect(bus);
    for (const [ratio, type, level] of [[1, "sine", 1], [2, "triangle", 0.22], [3.01, "sine", 0.07]]) {
      const o = c.createOscillator();
      const og = c.createGain();
      o.type = type;
      o.frequency.value = f * ratio;
      og.gain.value = level;
      o.connect(og).connect(g);
      o.start(t);
      track(o, t + 1.75);
    }
  }

  // Santoor-like: one clear strike, and a soft tremolo on longer notes.
  function santoor(f, t, dur) {
    strike(f, t, 0.13 + Math.random() * 0.03);
    if (dur >= 1.1) {
      for (let k = t + 0.13; k < t + dur * 0.8; k += 0.115) {
        strike(f, k + (Math.random() - 0.5) * 0.012, 0.045 + Math.random() * 0.02);
      }
    }
  }

  function pickPhrase() {
    let i;
    do { i = Math.floor(Math.random() * PHRASES.length); } while (i === lastPhrase);
    lastPhrase = i;
    return PHRASES[i].slice();
  }

  function schedule() {
    const horizon = ctx.currentTime + 1.2;
    while (nextTan < horizon) {
      tanpura(hz(TANPURA[tanIdx % 4], SA), nextTan);
      nextTan += tanIdx % 4 === 3 ? 1.7 : 1.15;
      tanIdx++;
    }
    while (nextNote < horizon) {
      if (!queue.length) {
        queue = pickPhrase();
        nextNote += BEAT * (2 + Math.floor(Math.random() * 3));
        continue;
      }
      const [semi, beats] = queue.shift();
      santoor(hz(semi, SA * 2), nextNote, beats * BEAT);
      nextNote += beats * BEAT;
    }
  }

  function startSynth() {
    const c = getCtx();
    if (!c) return false;
    if (!master) buildGraph(c);
    const now = c.currentTime;
    nextTan = now + 0.1;
    nextNote = now + 2.4; // let the drone settle before the melody enters
    tanIdx = 0;
    queue = [];
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.75, now + 2);
    schedule();
    timer = setInterval(schedule, 250);
    return true;
  }

  function stopSynth() {
    clearInterval(timer);
    timer = null;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.45);
    const nodes = live;
    live = [];
    setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch (_) {} }), 500);
  }

  function play() {
    const src = window.INVITATION && window.INVITATION.music && window.INVITATION.music.src;
    if (src) {
      if (!fileAudio) {
        fileAudio = new Audio(src);
        fileAudio.loop = true;
        fileAudio.volume = 0.7;
      }
      fileAudio.play().catch(() => {});
      playing = true;
      return true;
    }
    playing = startSynth();
    return playing;
  }

  function pause() {
    if (fileAudio) fileAudio.pause();
    else if (timer) stopSynth();
    playing = false;
  }

  // Don't keep playing in a background tab.
  let resumeOnReturn = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) { resumeOnReturn = true; pause(); }
    else if (!document.hidden && resumeOnReturn) { resumeOnReturn = false; play(); }
  });

  return {
    chime,
    toggleMusic() { if (playing) pause(); else play(); return playing; },
    get isPlaying() { return playing; },
  };
})();
