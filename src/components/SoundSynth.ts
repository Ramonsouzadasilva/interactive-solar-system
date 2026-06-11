/**
 * CosmicSynthManager uses the browser's Web Audio API to procedurally synthesize
 * a deep space drone, planetary ambient pads, and scientific chimes.
 */
export class CosmicSynthManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneLFO: OscillatorNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayGain: GainNode | null = null;
  
  private activeNote: number = 0;
  private isMuted: boolean = true;

  constructor() {
    // Lazy loaded on user interaction
  }

  public init() {
    if (this.ctx) return;

    try {
      // Create context
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      
      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Delay Line (adds deep space echo to chimes and pad)
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.setValueAtTime(0.4, this.ctx.currentTime);
      
      this.delayGain = this.ctx.createGain();
      this.delayGain.gain.setValueAtTime(0.3, this.ctx.currentTime);

      this.delayNode.connect(this.delayGain);
      this.delayGain.connect(this.masterGain);
      this.delayGain.connect(this.delayNode); // feedback loop

      // 1. SETUP DEEP SPACE DRONE
      this.setupDeepSpaceDrone();

      // 2. SETUP PLANET HARMONIC PAD GAIN
      this.padGain = this.ctx.createGain();
      this.padGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.padGain.connect(this.masterGain);

      this.isMuted = false;
      this.animateMasterGain(0.8);
    } catch (e) {
      console.error('Falha ao instanciar Web Audio API:', e);
    }
  }

  private setupDeepSpaceDrone() {
    if (!this.ctx || !this.masterGain) return;

    // A low-frequency multi-oscillator for deep space rumbles
    this.droneOsc = this.ctx.createOscillator();
    this.droneOsc.type = 'sawtooth';
    this.droneOsc.frequency.setValueAtTime(55, this.ctx.currentTime); // Low A

    // Resonant Filter
    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.Q.setValueAtTime(8, this.ctx.currentTime);
    this.droneFilter.frequency.setValueAtTime(150, this.ctx.currentTime);

    // LFO to slowly sweep the filter cutoff (creates breathing nebula effect)
    this.droneLFO = this.ctx.createOscillator();
    this.droneLFO.type = 'sine';
    this.droneLFO.frequency.setValueAtTime(0.08, this.ctx.currentTime); // very slow 0.08Hz

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(100, this.ctx.currentTime); // sweeps between 50Hz and 250Hz

    // Connect LFO
    this.droneLFO.connect(lfoGain);
    lfoGain.connect(this.droneFilter.frequency);

    // Connect audio path
    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.45, this.ctx.currentTime);

    this.droneOsc.connect(this.droneFilter);
    this.droneFilter.connect(droneGain);
    droneGain.connect(this.masterGain);

    // Start oscillators
    this.droneOsc.start();
    this.droneLFO.start();
  }

  private animateMasterGain(target: number, duration: number = 1.0) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + duration);
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.animateMasterGain(0, 0.4);
    } else {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.animateMasterGain(0.8, 0.6);
    }
  }

  public getMutedStatus(): boolean {
    return this.isMuted;
  }

  // Play custom chord note representing active planet
  public transitionToPlanet(frequency: number) {
    if (!this.ctx || this.isMuted || !this.padGain) return;
    if (this.activeNote === frequency) return;

    const now = this.ctx.currentTime;
    this.activeNote = frequency;

    // Fade out previous pad oscillators
    this.padGain.gain.linearRampToValueAtTime(0, now + 0.5);

    // After fade, clear previous oscillators and create new ones
    setTimeout(() => {
      if (!this.ctx || !this.padGain || this.isMuted) return;
      
      const playNow = this.ctx.currentTime;
      // Stop old notes
      this.padOscs.forEach(osc => {
        try { osc.stop(); } catch(e){}
      });
      this.padOscs = [];

      // Create a nice warm chord / sub-harmonic structure
      const freqs = [frequency, frequency * 1.5, frequency * 0.5]; // root, fifth, sub-octave
      
      freqs.forEach((f, i) => {
        if (!this.ctx || !this.padGain) return;
        const osc = this.ctx.createOscillator();
        osc.type = i === 2 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, playNow);
        
        // Add subtle detuning for chorus thickness
        osc.detune.setValueAtTime((i - 1) * 8, playNow);

        const oscGain = this.ctx.createGain();
        oscGain.gain.setValueAtTime(i === 2 ? 0.35 : 0.15, playNow);

        osc.connect(oscGain);
        oscGain.connect(this.padGain);
        osc.start(playNow);
        
        this.padOscs.push(osc);
      });

      // Fade in new pad
      this.padGain.gain.linearRampToValueAtTime(0.25, playNow + 1.2);
    }, 550);
  }

  // Soft chime trigger for scroll triggers, planet clicks or actions
  public triggerChime(frequency: number, type: 'sine' | 'triangle' = 'sine') {
    if (!this.ctx || this.isMuted || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const chimeOsc = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();

    chimeOsc.type = type;
    chimeOsc.frequency.setValueAtTime(frequency, now);
    
    // Quick attack, slow decay
    chimeGain.gain.setValueAtTime(0, now);
    chimeGain.gain.linearRampToValueAtTime(0.25, now + 0.02);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    chimeOsc.connect(chimeGain);
    chimeGain.connect(this.masterGain);
    
    // Also feed into deep space delay
    if (this.delayNode) {
      chimeGain.connect(this.delayNode);
    }

    chimeOsc.start(now);
    chimeOsc.stop(now + 1.6);
  }

  // Adapt space background filter swept frequency according to orbit speeds
  public updateSpeedFilter(speedMultiplier: number) {
    if (!this.ctx || !this.droneFilter || this.isMuted) return;
    const now = this.ctx.currentTime;
    
    // High speeds raise drone frequency and Q (more intense energy vibration)
    const baseFreq = 120 + Math.min(speedMultiplier * 20, 250);
    this.droneFilter.frequency.setTargetAtTime(baseFreq, now, 0.5);
  }
}

// Global shared instance representing space synth
export const cosmicSynth = new CosmicSynthManager();
