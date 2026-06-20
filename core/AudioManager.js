/**
 * AudioManager.js
 * Gestiona música por fase y efectos de sonido.
 * Los efectos se sintetizan con Web Audio API (osciladores), así no se depende de
 * archivos .mp3/.wav externos. Esto resuelve "música/sonido por fase" de forma ligera
 * y 100% sin asset binarios, ideal para mantener el proyecto portátil.
 *
 * Si más adelante se agregan archivos de música reales (carpeta /audio), basta
 * con usar loadMusicTrack(url) en vez de las pistas generadas.
 */

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    this._musicNodes = [];
    this._musicTimer = null;
    this._unlocked = false;
    this.muted = false;
  }

  /** Debe llamarse tras una interacción del usuario (requisito de los navegadores) */
  unlock() {
    if (this._unlocked) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.8;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.35;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.9;
    this.sfxGain.connect(this.masterGain);

    this._unlocked = true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.value = muted ? 0 : 0.8;
    }
  }

  /** Detiene la música actual (usado al cambiar de fase) */
  stopMusic() {
    if (this._musicTimer) {
      clearTimeout(this._musicTimer);
      this._musicTimer = null;
    }
    this._musicNodes.forEach((n) => {
      try { n.stop(); } catch (e) { /* ya detenido */ }
    });
    this._musicNodes = [];
  }

  /**
   * Reproduce una pequeña secuencia melódica en loop suave, generada en código.
   * `notes`: array de frecuencias en Hz (0 = silencio/pausa).
   * `tempo`: segundos por nota.
   * `wave`: tipo de oscilador.
   */
  playGeneratedLoop({ notes, tempo = 0.4, wave = 'sine', volume = 0.5 }) {
    if (!this._unlocked) return;
    this.stopMusic();

    let i = 0;
    const playNote = () => {
      const freq = notes[i % notes.length];
      if (freq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = wave;
        osc.frequency.value = freq;
        gain.gain.value = 0;
        gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + tempo * 0.9);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start();
        osc.stop(this.ctx.currentTime + tempo);
        this._musicNodes.push(osc);
      }
      i++;
      this._musicTimer = setTimeout(playNote, tempo * 1000);
    };
    playNote();
  }

  /** Efecto corto: recolectar objeto (taco) — arpegio ascendente alegre */
  sfxCollect() {
    if (!this._unlocked) return;
    const freqs = [523.25, 659.25, 783.99]; // C5 E5 G5
    freqs.forEach((f, idx) => {
      const t = this.ctx.currentTime + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(0.4, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  /** Efecto corto: el gatito te atrapa — descenso "blando", no punitivo */
  sfxCaught() {
    if (!this._unlocked) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const t = this.ctx.currentTime;
    osc.frequency.setValueAtTime(380, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.35);
    gain.gain.value = 0.35;
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  /** Efecto: la meta se desbloquea */
  sfxUnlock() {
    if (!this._unlocked) return;
    const freqs = [392, 523.25, 659.25, 784];
    freqs.forEach((f, idx) => {
      const t = this.ctx.currentTime + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = f;
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  /** Efecto: pasos suaves (opcional, se puede invocar con baja frecuencia) */
  sfxStep() {
    if (!this._unlocked) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const t = this.ctx.currentTime;
    osc.frequency.value = 180;
    gain.gain.value = 0.05;
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.08);
  }
}