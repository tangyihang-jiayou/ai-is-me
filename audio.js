// AI 竟是我 · Physical key clacks, pocket synth and a very stressed cat.
(() => {
  'use strict';
  const modes = {
    off:    { rate: 1,    gain: 0 },
    play:   { rate: 1,    gain: .61 },
    fever:  { rate: 1.38, gain: .85 },
    result: { rate: .78,  gain: 0 }
  };
  let ac, mix, duck, hiss, pulse, cat, machine, room;
  let mode = 'off', muted = false, keyTime = -1;
  // Keep the game RNG untouched for rematches and shared challenge links.
  let seed = 91276;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const silent = () => muted || document.hidden;
  const settle = (param, value, seconds = .02) => {
    param.cancelScheduledValues(ac.currentTime);
    param.setTargetAtTime(value, ac.currentTime, seconds);
  };

  function init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    ac = new Context({ latencyHint: 'interactive' });
    mix = ac.createGain();
    mix.gain.value = silent() ? 0 : .86;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -8;
    comp.knee.value = 8;
    comp.ratio.value = 6;
    comp.attack.value = .002;
    comp.release.value = .1;
    mix.connect(comp).connect(ac.destination);

    duck = ac.createGain();
    duck.connect(mix);
    hiss = ac.createBuffer(1, Math.floor(ac.sampleRate * .35), ac.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
    const wave = partials => ac.createPeriodicWave(new Float32Array(partials.length), Float32Array.from(partials));
    pulse = wave([0, 1, .22, .32, .12, .08, 0, .05]);
    cat = wave([0, .67, 1, .73, .32, .26, .18, .15, .08, .05]);

    sync();
  }

  // Distant coworkers typing, low fan noise, a hard return key. Resample
  // this small mono buffer as the machine heats up. No timers while idle.
  function office() {
    const hz = 24000;
    const buffer = ac.createBuffer(1, 7 * hz, hz), x = buffer.getChannelData(0);
    let fan = 0;
    for (let i = 0; i < x.length; i++) {
      fan += .074 * (random() - .5 - fan);
      x[i] = .068 * fan;
    }
    const tap = (at, freq, level, decay) => {
      const start = Math.round(at * hz), w = freq * Math.PI * 2 / hz;
      for (let i = 0; i < hz * decay * 5; i++) {
        const thud = Math.sin(i * w) + .39 * Math.sin(i * w * 1.77);
        const plastic = (random() - .5) * 2.3 * Math.exp(-380 * i / hz);
        x[start + i] += level * Math.exp(-i / (hz * decay)) * (thud + plastic);
      }
    };
    for (let t = .18; t < 6.7; ) {
      const count = Math.floor(3 + 7 * random());
      for (let i = 0; i < count && t < 6.7; i++) {
        const f = 320 + random() * 250, amp = .038 + .029 * random();
        tap(t, f, amp, .008);
        tap(t + .027, f * 1.82, amp * .45, .005);
        t += .073 + random() * .072;
      }
      if (t < 6.7) tap(t + .072, 154, .082, .014);
      t += .34 + random() * .46;
    }
    // Hide any small DC discontinuity at the loop point.
    for (let i = 0; i < 240; i++) {
      x[i] *= i / 240;
      x[x.length - 1 - i] *= i / 240;
    }
    return buffer;
  }

  function sync() {
    if (!ac) return;
    const target = modes[mode];
    settle(mix.gain, silent() ? 0 : .86, .007);
    if (silent() || !target.gain) {
      if (machine) {
        settle(machine.level, 0, .012);
        machine.source.stop(ac.currentTime + .07);
        machine = null;
      }
      return;
    }
    if (!machine) {
      const source = ac.createBufferSource(), envelope = ac.createGain();
      if (!room) room = office();
      source.buffer = room;
      source.loop = true;
      source.playbackRate.value = target.rate;
      envelope.gain.value = 0;
      source.connect(envelope).connect(duck);
      source.start();
      machine = { source, level: envelope.gain };
    }
    settle(machine.source.playbackRate, target.rate, .09);
    settle(machine.level, target.gain, .05);
  }

  function unlock() {
    try {
      if (!ac) init();
      if (!ac) return;
      if (ac.state !== 'running') ac.resume().catch(() => {});
    } catch { /* Sound is optional on older webviews. */ }
  }
  function mute(value) { muted = !!value; sync(); }
  function music(value) {
    if (mode === value || !Object.prototype.hasOwnProperty.call(modes, value)) return;
    const previous = mode;
    mode = value;
    sync();
    if (ac && !silent() && value === 'result' && previous !== 'off') {
      // A thermal printer feeds the receipt.
      const t = ac.currentTime + .013;
      noise(t, 1660, .64, .29, .16);
      pitch(t, 410, 740, .24, .071, cat);
      for (let i = 0; i < 7; i++) noise(t + .028 * i, 2800, 1.2, .035, .142);
    }
  }
  document.addEventListener('visibilitychange', sync);

  // The sound of the key travel and the desktop resonance have different
  // envelopes. Scheduling on the audio clock keeps the bounce frame-rate free.
  function voice(source, t, length, volume, attack = .002, filter) {
    const env = ac.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + attack);
    env.gain.exponentialRampToValueAtTime(.0001, t + length);
    if (filter) source.connect(filter).connect(env);
    else source.connect(env);
    env.connect(mix);
    source.start(t);
    source.stop(t + length + .008);
  }
  function pitch(t, start, end, length, volume, type = 'sine') {
    const osc = ac.createOscillator();
    if (typeof type === 'string') osc.type = type;
    else osc.setPeriodicWave(type);
    osc.frequency.setValueAtTime(start, t);
    if (end !== start) osc.frequency.exponentialRampToValueAtTime(end, t + length * .67);
    voice(osc, t, length, volume);
  }
  function noise(t, hz, q, length, volume) {
    const source = ac.createBufferSource(), filter = ac.createBiquadFilter();
    source.buffer = hiss;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    voice(source, t, length, volume, .001, filter);
  }
  function clack(t, weight) {
    const f = 1 + (random() - .5) * .28;
    noise(t, 3350 * f, 1.6, .036, .35 * weight);
    pitch(t, 480 * f, 260 * f, .048, .14 * weight, 'triangle');
    pitch(t, 235 * f, 120 * f, .071, .11 * weight);
    noise(t + .027, 1660 * f, 2.3, .043, .22 * weight);
  }
  function meow(t, sad = false) {
    const v = ac.createOscillator(), formant = ac.createBiquadFilter(), env = ac.createGain();
    const duration = sad ? .68 : .36, base = sad ? 410 : 680;
    v.setPeriodicWave(cat);
    formant.type = 'bandpass';
    formant.Q.value = 1.4;
    // Open vowel, plaintive bend, throat closing at the end.
    for (const [pos, f, center, amp] of [
      [0,.67,710,0], [.08,.79,925,.15], [.26,1.13,1860,.26],
      [.40,1.04,1930,.25], [.47,1.06,1830,.23], [.69,.9,1290,.18],
      [.88,sad ? .55 : .75,860,.145], [1,.62,690,0]
    ]) {
      const at = t + duration * pos;
      v.frequency.linearRampToValueAtTime(base * f, at);
      formant.frequency.linearRampToValueAtTime(center, at);
      env.gain.linearRampToValueAtTime(amp, at);
    }
    v.connect(formant).connect(env).connect(mix);
    v.start(t);
    v.stop(t + duration + .01);
  }

  function play(name, combo = 0) {
    if (!ac || silent()) return;
    const t = ac.currentTime + .003;
    const root = mode === 'fever' ? 587.33 : 523.251;
    const note = (offset, step, volume = .18, length = .23) => {
      const f = root * 2 ** (step / 12);
      pitch(t + offset, f, f, length, volume, pulse);
      pitch(t + offset, f * 2.006, f * 2.006, length * .6, volume * .27);
    };
    const dip = () => {
      const g = duck.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(.52, t);
      g.setTargetAtTime(1, t + .13, .09);
    };
    switch (name) {
      case 'key':
        if (t - keyTime < .043) break;
        keyTime = t;
        clack(t, .34);
        break;
      case 'tap':
        clack(t, .82);
        pitch(t + .008, 620, 900, .064, .12);
        break;
      case 'start':
        clack(t, 1.1);
        [0,4,7,12,19].forEach((s,i) => note(i * .053, s, .17, .3));
        meow(t + .18);
        break;
      case 'hit': {
        const step = [0,2,4,7,9,12,14,16][Math.min(7, Math.max(0, Math.floor(combo) - 1))];
        clack(t, .87);
        pitch(t, 180, 58, .146, .32);
        note(.012, step - 5, .17, .14);
        note(.067, step, .24, .34);
        if (combo >= 3) note(.123, step + 7, .093);
        if (combo > 0 && combo % 5 === 0) {
          noise(t, 6800, .9, .25, .11);
          note(.18, step + 12, .105, .41);
        }
        break;
      }
      case 'wrong':
        dip();
        noise(t, 850, .67, .18, .35);
        pitch(t, 249, 111, .24, .32, cat);
        pitch(t + .089, 185, 74, .33, .31, pulse);
        pitch(t + .089, 177, 72, .33, .23, pulse);
        break;
      case 'level':
        dip();
        noise(t, 4650, .74, .28, .22);
        [0,4,7,12,7,12,16,19].forEach((s,i) => note(i * .058, s, .18, .27));
        meow(t + .27);
        break;
      case 'warning':
        pitch(t, 1020, 880, .113, .155, pulse);
        pitch(t, 203, 71, .158, .21);
        break;
      case 'boss':
        dip();
        noise(t, 2950, 1.5, .195, .32);
        pitch(t, 1160, 103, .212, .27, cat);
        [t + .125, t + .292].forEach(at => {
          pitch(at, 535, 990, .21, .19, pulse);
          pitch(at, 350, 620, .19, .12, pulse);
        });
        break;
      case 'timeout':
        dip();
        [0,.125,.25].forEach((d,i) => {
          pitch(t + d, 920 - i * 160, 895 - i * 160, .13, .18, pulse);
          noise(t + d, 2750, 1.5, .06, .12);
        });
        pitch(t + .29, 385, 68, .35, .22, cat);
        break;
      case 'over':
        dip();
        [7,4,0,-5,-12].forEach((s,i) => note(i * .105, s, .21, .38));
        meow(t + .34, true);
        break;
      case 'stamp':
        pitch(t, 173, 47, .26, .56);
        pitch(t, 335, 125, .135, .23, 'triangle');
        noise(t, 1240, .7, .172, .54);
        noise(t + .072, 3750, 1.4, .14, .21);
        break;
      case 'share':
        clack(t, .84);
        [7,12,16].forEach((s,i) => note(i * .066, s, .15, .31));
        break;
      case 'meow': meow(t);
    }
  }
  window.SFX = { unlock, mute, music, play };
})();
