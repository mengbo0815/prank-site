/* ============================================================
   scare-sound.js — Web Audio API 合成多套惊吓音效
   无外部音频文件，兼容 iOS Safari / 微信内置浏览器
   全部限幅 -3dB 内，避免过大声
   导出：
     ScareSound.play()        经典尖叫（兼容旧页面）
     ScareSound.playRandom()  随机惊吓音效
     ScareSound.playScream()  高频尖叫
     ScareSound.playBraam()   低频轰鸣（jumpscare 经典）
     ScareSound.playSiren()   警报声
     ScareSound.playGhost()   幽灵滑音
   ============================================================ */
(function () {
  'use strict';

  var ctx = null;

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /* 主输出（限幅） */
  function master(ac) {
    var m = ac.createGain();
    m.gain.value = 0.55;
    m.connect(ac.destination);
    return m;
  }

  /* 音量包络：0 → peak → 0 */
  function env(g, t0, attack, hold, release, peak) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.setValueAtTime(peak, t0 + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
  }

  /* ---- 经典尖叫：高频锯齿 + 颤音 + 低八度方波底 ---- */
  function scream() {
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime, m = master(ac);

    var lfo = ac.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 28;
    var lfoG = ac.createGain(); lfoG.gain.value = 240;
    lfo.connect(lfoG); lfoG.connect(m.gain);

    var osc = ac.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(1300, now + 0.75);
    osc.frequency.exponentialRampToValueAtTime(600, now + 1.15);
    var g = ac.createGain();
    env(g, now, 0.06, 0.84, 0.35, 1.0);
    osc.connect(g); g.connect(m);

    var osc2 = ac.createOscillator(); osc2.type = 'square';
    osc2.frequency.setValueAtTime(310, now);
    osc2.frequency.exponentialRampToValueAtTime(180, now + 1.1);
    var g2 = ac.createGain();
    env(g2, now, 0.05, 0.85, 0.3, 0.35);
    osc2.connect(g2); g2.connect(m);

    lfo.start(now); osc.start(now); osc2.start(now);
    lfo.stop(now + 1.4); osc.stop(now + 1.4); osc2.stop(now + 1.4);
  }

  /* ---- 低频轰鸣（braam）：超低音爆发 + 噪声 ---- */
  function braam() {
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime, m = master(ac);

    // 超低频主音
    var osc = ac.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.5);
    var g = ac.createGain();
    env(g, now, 0.02, 0.55, 0.4, 0.9);
    osc.connect(g); g.connect(m);

    // 失真感：加一个八度
    var osc2 = ac.createOscillator(); osc2.type = 'square';
    osc2.frequency.setValueAtTime(110, now);
    osc2.frequency.exponentialRampToValueAtTime(76, now + 0.5);
    var g2 = ac.createGain();
    env(g2, now, 0.02, 0.4, 0.4, 0.3);
    osc2.connect(g2); g2.connect(m);

    // 噪声爆炸（白噪声缓冲）
    var dur = 1.1, sr = ac.sampleRate;
    var buf = ac.createBuffer(1, sr * dur, sr);
    var data = buf.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    var src = ac.createBufferSource(); src.buffer = buf;
    var noiseG = ac.createGain();
    env(noiseG, now, 0.02, 0.3, 0.7, 0.5);
    src.connect(noiseG); noiseG.connect(m);

    osc.start(now); osc2.start(now); src.start(now);
    osc.stop(now + 1.2); osc2.stop(now + 1.2);
  }

  /* ---- 警报：双频交替 ---- */
  function siren() {
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime, m = master(ac);

    var osc = ac.createOscillator(); osc.type = 'triangle';
    // 600Hz ↔ 950Hz 交替 3 轮
    var t = now;
    for (var i = 0; i < 3; i++) {
      osc.frequency.setValueAtTime(620, t);
      osc.frequency.linearRampToValueAtTime(950, t + 0.28);
      osc.frequency.setValueAtTime(950, t + 0.28);
      osc.frequency.linearRampToValueAtTime(620, t + 0.56);
      t += 0.56;
    }
    var g = ac.createGain();
    env(g, now, 0.02, 1.6, 0.15, 0.5);
    osc.connect(g); g.connect(m);

    osc.start(now);
    osc.stop(now + 1.8);
  }

  /* ---- 幽灵：滑音鬼叫 ---- */
  function ghost() {
    var ac = ensureCtx();
    if (!ac) return;
    var now = ac.currentTime, m = master(ac);

    var osc = ac.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.9);
    osc.frequency.exponentialRampToValueAtTime(1600, now + 1.5);
    var lfo = ac.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 11;
    var lfoG = ac.createGain(); lfoG.gain.value = 350;
    lfo.connect(lfoG); lfoG.connect(osc.frequency);

    var g = ac.createGain();
    env(g, now, 0.1, 0.8, 0.7, 0.55);
    osc.connect(g); g.connect(m);

    // 低声床
    var osc2 = ac.createOscillator(); osc2.type = 'sine';
    osc2.frequency.setValueAtTime(120, now);
    osc2.frequency.exponentialRampToValueAtTime(60, now + 1.6);
    var g2 = ac.createGain();
    env(g2, now, 0.1, 1.0, 0.6, 0.3);
    osc2.connect(g2); g2.connect(m);

    lfo.start(now); osc.start(now); osc2.start(now);
    lfo.stop(now + 1.8); osc.stop(now + 1.8); osc2.stop(now + 1.8);
  }

  /* ---- 随机惊吓 ---- */
  function playRandom() {
    var pool = [scream, braam, siren, ghost];
    pool[Math.floor(Math.random() * pool.length)]();
  }

  window.ScareSound = {
    play: scream,             // 兼容旧页面（scare.html）
    playRandom: playRandom,
    playScream: scream,
    playBraam: braam,
    playSiren: siren,
    playGhost: ghost
  };
})();
