class SoundManager {
  private audioCtx: AudioContext | null = null;
  public isMuted: boolean = false;

  private initContext() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, vol: number) {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.audioCtx) return;

      const t = this.audioCtx.currentTime;

      const masterGain = this.audioCtx.createGain();
      // Very smooth, pillowy attack and natural release
      masterGain.gain.setValueAtTime(0, t);
      masterGain.gain.linearRampToValueAtTime(vol * 0.7, t + 0.04);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      masterGain.connect(this.audioCtx.destination);

      const osc1 = this.audioCtx.createOscillator();
      // Use triangle by default to be smoother than sine/square harshness
      osc1.type = type === 'square' ? 'triangle' : type;
      osc1.frequency.setValueAtTime(freq, t);
      osc1.connect(masterGain);
      osc1.start(t);
      // Give it extra time to ring out completely
      osc1.stop(t + duration + 0.5);

      // Add a lower sub-harmonic for warmth
      if (type === 'sine' || type === 'triangle') {
        const osc2 = this.audioCtx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 0.5, t); // lower octave
        const gain2 = this.audioCtx.createGain();
        gain2.gain.setValueAtTime(0, t);
        gain2.gain.linearRampToValueAtTime(0.3, t + 0.05);
        gain2.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc2.connect(gain2);
        gain2.connect(masterGain);
        osc2.start(t);
        osc2.stop(t + duration + 0.5);
      }
    } catch (err) {
      console.warn("Sound play failed", err);
    }
  }

  private alarmInterval: number | null = null;

  playStart() {
    this.playTone(440, 'sine', 0.4, 0.4);
    setTimeout(() => this.playTone(659.25, 'sine', 0.6, 0.5), 150);
  }

  playPause() {
    this.playTone(329.63, 'triangle', 0.3, 0.4);
  }

  playReset() {
    this.playTone(261.63, 'sine', 0.2, 0.4);
    setTimeout(() => this.playTone(196.00, 'sine', 0.3, 0.4), 150);
  }

  playLap() {
    this.playTone(523.25, 'triangle', 0.15, 0.2);
  }

  playComplete() {
    this.playTone(523.25, 'sine', 0.6, 0.6);
    setTimeout(() => this.playTone(659.25, 'sine', 0.6, 0.6), 200);
    setTimeout(() => this.playTone(783.99, 'sine', 0.8, 0.6), 400);
    setTimeout(() => this.playTone(1046.50, 'sine', 1.2, 1.0), 600);
  }

  startAlarm() {
    if (this.isMuted) return;
    this.playComplete();
    if (!this.alarmInterval) {
      this.alarmInterval = window.setInterval(() => {
        this.playComplete();
      }, 1500);
    }
  }

  stopAlarm() {
    if (this.alarmInterval) {
      window.clearInterval(this.alarmInterval);
      this.alarmInterval = null;
    }
  }
}

export const soundManager = new SoundManager();
