

export interface NordProgram<P extends Piano = Piano, S extends Synthesizer = Synthesizer> {
    piano: P[];
    synth: S[];
    activeLayer: number;
    transpose: EnableEffect<{amount: number}>
    kbSplit: EnableEffect<{splitPoint: number, xFade: number}>
}

export interface Piano {
    on: Boolean;
    sample: PianoSample;
    volume: number;
    kbTouch: number;
    stringResonance: boolean;
    softRelease: boolean;
    unison: number;
    timbre: number;
    sustainPedal: boolean;
    volumePedal: boolean;
    dynamicCompression: number;
    octaveShift: number;
    zone: number;
}

export interface PianoSample {
    id: number;
}

export interface Synthesizer {
    on: number;
    volume: number;
}

export interface SampleSynthesizer extends Synthesizer {
    sample: SynthesizerSample;
    sustainPedal: boolean;
    volumePedal: boolean;
    octaveShift: number;
    zone: number;
    dynamics: number;
    vibrato: number;
    timbre: number;
    attack: number;
    releaseDecay: number;
    voiceMode: number;
    glide: number;
    unison: number;
}

export interface SynthesizerSample {
    id: number;
}

export interface EnableEffect<T extends Object> {
    on: boolean;
    effectParameter: T;
}