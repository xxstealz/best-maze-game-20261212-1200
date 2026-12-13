export class SoundBank {
  constructor(enabled = false) {
    this.enabled = enabled;
    this.context = null;
    this.master = null;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (enabled) this.ensure();
  }

  ensure() {
    if (this.context || typeof AudioContext === 'undefined') return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.context.destination);
  }

  tone(frequency, duration = 0.12, type = 'sine', delay = 0, volume = 1) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.context) return;
    const start = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  step() { this.tone(190, 0.045, 'triangle', 0, 0.18); }
  coin() { this.tone(880, 0.09, 'sine', 0, 0.5); this.tone(1320, 0.12, 'sine', 0.055, 0.35); }
  key() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.14, 'triangle', i * 0.07, 0.55)); }
  shard() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.16, 'sine', i * 0.06, 0.5)); }
  hurt() { this.tone(150, 0.22, 'sawtooth', 0, 0.5); }
  portal() { this.tone(392, 0.24, 'sine', 0, 0.45); this.tone(784, 0.28, 'sine', 0.1, 0.4); }
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.28, 'triangle', i * 0.11, 0.65)); }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.3, 'triangle', i * 0.14, 0.55)); }
}
