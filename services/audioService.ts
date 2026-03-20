
class AudioService {
  private ctx: AudioContext | null = null;
  private bgmBuffer: AudioBuffer | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;

  constructor() {
    this.initContext();
  }

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private async loadBgmBuffer(): Promise<AudioBuffer> {
    const response = await fetch('/snake_music.mp3');
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await this.ctx!.decodeAudioData(arrayBuffer);
    return audioBuffer;
  }

  public async load() {
    this.initContext();
    this.bgmBuffer = await this.loadBgmBuffer();
  }

  public startBgm() {
    this.initContext();
    this.stopBgm();
    if (!this.ctx || !this.bgmBuffer) return;

    this.bgmSource = this.ctx.createBufferSource();
    this.bgmSource.buffer = this.bgmBuffer;
    this.bgmSource.loop = true;
    this.bgmSource.connect(this.ctx.destination);
    this.bgmSource.start(0);
  }

  public stopBgm() {
    if (this.bgmSource) {
      try { this.bgmSource.stop(); } catch(e) {}
      this.bgmSource = null;
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, gainValue: number = 0.1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq / 2, this.ctx.currentTime + duration);
    
    gain.gain.setValueAtTime(gainValue, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  public playEat() {
    this.playTone(660, 'sine', 0.1);
  }

  public playCombo() {
    this.playTone(880, 'square', 0.15, 0.05);
    setTimeout(() => this.playTone(1100, 'square', 0.15, 0.05), 50);
  }

  public playStart() {
    this.playTone(440, 'triangle', 0.3);
    setTimeout(() => this.playTone(880, 'triangle', 0.3), 100);
  }

  public playGameOver() {
    this.playTone(220, 'sawtooth', 0.5);
  }
}

export const audioService = new AudioService();
