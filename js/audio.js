/* SnakeStim · audio retro sintetizado con Web Audio API
 * Efectos (SFX) + música chiptune generada en memoria, con controles separados.
 */
(function (global) {
  'use strict';

  function RetroAudio() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.volume = 0.16;

    this.musicEnabled = false;
    this.musicGain = null;
    this.musicSource = null;
    this.musicBuffer = null;
  }

  RetroAudio.prototype.unlock = function () {
    if (!this.ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.musicEnabled) this.startMusic();
  };

  RetroAudio.prototype.setMuted = function (muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.01);
    }
  };

  RetroAudio.prototype.setMusicEnabled = function (enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicEnabled) this.startMusic();
    else this.stopMusic();
  };

  RetroAudio.prototype.tone = function (freq, duration, options) {
    if (!this.ctx || !this.master || this.muted) return;
    var opts = options || {};
    var now = this.ctx.currentTime + (opts.delay || 0);
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    var peak = opts.gain === undefined ? 0.45 : opts.gain;

    osc.type = opts.type || 'square';
    osc.frequency.setValueAtTime(Math.max(20, freq), now);
    if (opts.to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  };

  RetroAudio.prototype.play = function (name) {
    if (!this.ctx || this.muted) return;

    switch (name) {
      case 'eat':
        this.tone(560, 0.07, { to: 820, type: 'square', gain: 0.32 });
        this.tone(980, 0.045, { delay: 0.055, type: 'square', gain: 0.16 });
        break;

      case 'bonus':
        this.tone(660, 0.07, { type: 'triangle', gain: 0.38 });
        this.tone(880, 0.07, { delay: 0.07, type: 'triangle', gain: 0.38 });
        this.tone(1320, 0.11, { delay: 0.14, type: 'triangle', gain: 0.34 });
        break;

      case 'powerup':
        this.tone(440, 0.26, { to: 1760, type: 'square', gain: 0.3 });
        this.tone(1760, 0.09, { delay: 0.22, type: 'triangle', gain: 0.28 });
        this.tone(2200, 0.08, { delay: 0.3, type: 'triangle', gain: 0.22 });
        break;

      case 'shield':
        this.tone(523, 0.09, { type: 'triangle', gain: 0.34 });
        this.tone(784, 0.09, { delay: 0.08, type: 'triangle', gain: 0.32 });
        this.tone(1046, 0.16, { delay: 0.16, type: 'square', gain: 0.22 });
        break;

      case 'shieldHit':
        this.tone(330, 0.12, { to: 660, type: 'square', gain: 0.32 });
        this.tone(990, 0.16, { delay: 0.08, type: 'triangle', gain: 0.2 });
        break;

      case 'combo':
        this.tone(880, 0.06, { type: 'square', gain: 0.26 });
        this.tone(1175, 0.08, { delay: 0.055, type: 'square', gain: 0.24 });
        break;

      case 'ghost':
        this.tone(320, 0.3, { to: 640, type: 'sine', gain: 0.3 });
        this.tone(640, 0.22, { delay: 0.12, to: 320, type: 'sine', gain: 0.2 });
        break;

      case 'magnet':
        this.tone(300, 0.12, { to: 600, type: 'triangle', gain: 0.28 });
        this.tone(600, 0.18, { delay: 0.1, to: 900, type: 'triangle', gain: 0.24 });
        break;

      case 'shrink':
        this.tone(880, 0.16, { to: 220, type: 'square', gain: 0.28 });
        break;

      case 'freeze':
        this.tone(1568, 0.08, { type: 'triangle', gain: 0.24 });
        this.tone(2093, 0.1, { delay: 0.07, type: 'triangle', gain: 0.2 });
        this.tone(2637, 0.16, { delay: 0.15, type: 'triangle', gain: 0.16 });
        break;

      case 'hurt':
        this.tone(240, 0.3, { to: 70, type: 'sawtooth', gain: 0.4 });
        this.tone(150, 0.18, { delay: 0.05, to: 55, type: 'square', gain: 0.24 });
        break;

      case 'level':
        [523, 659, 784, 1046].forEach(function (note, index) {
          this.tone(note, 0.09, { delay: index * 0.085, type: 'square', gain: 0.28 });
        }, this);
        break;

      case 'achievement':
        [784, 988, 1175, 1568].forEach(function (note, index) {
          this.tone(note, 0.1, { delay: index * 0.08, type: 'triangle', gain: 0.28 });
        }, this);
        break;

      case 'record':
        [523, 659, 784, 1046, 1318].forEach(function (note, index) {
          this.tone(note, 0.12, { delay: index * 0.1, type: 'square', gain: 0.26 });
        }, this);
        break;

      case 'gameover':
        [392, 330, 262, 196].forEach(function (note, index) {
          this.tone(note, 0.18, { delay: index * 0.15, type: 'triangle', gain: 0.38 });
        }, this);
        this.tone(130, 0.5, { delay: 0.6, to: 65, type: 'sawtooth', gain: 0.22 });
        break;

      case 'start':
        this.tone(392, 0.08, { type: 'square', gain: 0.28 });
        this.tone(523, 0.08, { delay: 0.08, type: 'square', gain: 0.28 });
        this.tone(659, 0.14, { delay: 0.16, type: 'square', gain: 0.26 });
        break;

      case 'pause':
        this.tone(440, 0.06, { type: 'square', gain: 0.2 });
        this.tone(330, 0.08, { delay: 0.06, type: 'square', gain: 0.2 });
        break;

      case 'click':
        this.tone(340, 0.035, { type: 'square', gain: 0.16 });
        break;

      default:
        break;
    }
  };

  /* ------------------------------------------------------------ music */

  RetroAudio.prototype.buildMusicBuffer = function () {
    if (!this.ctx) return null;
    if (this.musicBuffer) return this.musicBuffer;

    var sampleRate = this.ctx.sampleRate;
    var duration = 8;
    var length = Math.floor(sampleRate * duration);
    var buffer = this.ctx.createBuffer(1, length, sampleRate);
    var data = buffer.getChannelData(0);

    var melody = [
      440, 0, 523.25, 0, 659.25, 523.25, 0, 587.33,
      440, 0, 523.25, 0, 783.99, 659.25, 0, 523.25,
      392, 0, 523.25, 0, 587.33, 523.25, 0, 440,
      392, 0, 523.25, 0, 659.25, 783.99, 0, 880
    ];
    var bass = [110, 110, 130.81, 130.81, 98, 98, 146.83, 146.83];
    var eighth = 0.25;

    for (var i = 0; i < length; i++) {
      var time = i / sampleRate;

      var melodyIndex = Math.floor(time / eighth) % melody.length;
      var melodyFreq = melody[melodyIndex];
      var melodySample = 0;
      if (melodyFreq) {
        var local = time % eighth;
        var phase = (local * melodyFreq) % 1;
        var wave = phase < 0.5 ? 1 : -1;
        var env = Math.min(1, local * 60) * Math.exp(-local * 7);
        melodySample = wave * env * 0.055;
      }

      var bassIndex = Math.floor(time) % bass.length;
      var bassLocal = time % 1;
      var bassPhase = (bassLocal * bass[bassIndex]) % 1;
      var triangle = 1 - 4 * Math.abs(bassPhase - 0.5);
      var bassSample = triangle * Math.exp(-bassLocal * 2.4) * 0.05;

      var hatPos = time % 0.5;
      var hat = hatPos < 0.03 ? (Math.random() * 2 - 1) * (1 - hatPos / 0.03) * 0.012 : 0;

      data[i] = melodySample + bassSample + hat;
    }

    this.musicBuffer = buffer;
    return buffer;
  };

  RetroAudio.prototype.startMusic = function () {
    if (!this.ctx || !this.musicEnabled || this.musicSource) return;
    var buffer = this.buildMusicBuffer();
    if (!buffer) return;

    if (!this.musicGain) {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.8;
      this.musicGain.connect(this.ctx.destination);
    }

    var source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(this.musicGain);
    source.start();
    this.musicSource = source;
  };

  RetroAudio.prototype.stopMusic = function () {
    if (!this.musicSource) return;
    try { this.musicSource.stop(); } catch (error) { /* ya detenido */ }
    try { this.musicSource.disconnect(); } catch (error) { /* ya desconectado */ }
    this.musicSource = null;
  };

  RetroAudio.prototype.suspend = function () {
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
  };

  RetroAudio.prototype.resume = function () {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  };

  global.RetroAudio = RetroAudio;
})(window);
