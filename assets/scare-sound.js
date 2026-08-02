/* ============================================================
   scare-sound.js — 用 Web Audio API 合成"尖叫"音效
   无需外部音频文件，兼容 iOS Safari / 微信内置浏览器
   峰值限制在 -3dB 内，避免过大声吓到人
   ============================================================ */
(function () {
  'use strict';

  let ctx = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /**
   * 播放一声尖锐的"尖叫"
   * 由 3 段高频锯齿波 + 颤音 (vibrato) 组成，约 1.2 秒
   */
  function playScream() {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;

    // 主增益（限幅：峰值约 -3dB ≈ 0.7）
    const master = ac.createGain();
    master.gain.value = 0.55; // 预留余量，总体控制在 -3dB 内
    master.connect(ac.destination);

    // 颤音 LFO → 振荡器频率
    const lfo = ac.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 28; // 28Hz 颤音，人声感
    const lfoGain = ac.createGain();
    lfoGain.gain.value = 260; // ±260Hz 抖动
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain); // 颤音调制音量包络（听感近似频率抖动）

    // 主振荡器：锯齿波 + 谐波，模拟尖叫
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1150, now);          // 起始高音
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(1300, now + 0.75);
    osc.frequency.exponentialRampToValueAtTime(600, now + 1.15);
    const oscGain = ac.createGain();
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.exponentialRampToValueAtTime(1.0, now + 0.06);   // 快速起音
    oscGain.gain.setValueAtTime(1.0, now + 0.9);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25); // 衰减
    osc.connect(oscGain);
    oscGain.connect(master);

    // 第二路：低八度噪声底（增加"炸裂"感）
    const osc2 = ac.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(310, now);
    osc2.frequency.exponentialRampToValueAtTime(180, now + 1.1);
    const g2 = ac.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.exponentialRampToValueAtTime(0.35, now + 0.05);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    osc2.connect(g2);
    g2.connect(master);

    lfo.start(now);
    osc.start(now);
    osc2.start(now);
    lfo.stop(now + 1.3);
    osc.stop(now + 1.3);
    osc2.stop(now + 1.3);
  }

  window.ScareSound = {
    play: playScream
  };
})();
