import { binaryLocation, blobLocation, z } from "../Zod/z.ts";
import * as zod from "zod";

export const NordGrand2ProgramSchema = z.object({
    header: z.str(0x0, 4).default("CBIN"),
    fileType: z.str(0x8, 4).default("ng2p"),
    fileFormatVersion: z.uint8(0x4, 0).default(1),
    bank: z.uint8(0xc, 0),
    location: z.uint8(0xe, 0),
    fileVersion: z.uint16(0x14, 0),
    crc: z.uint32(0x18, 0),
    synthLayerActive: z.bool(0x32, 3),
    pianoLayer: NordGrand2PianoLayer(),
    synthLayer: NordGrand2SynthLayer(),
    transpose: EnableEffect(z.object({ amount: z.number() })),
    kbSplit: EnableEffect(
        z.object({ splitPoint: z.number(), xFade: z.number() })
    ),
    globalEffects: z.object({
        reverb: EnableEffect(
            z.object({ type: z.number(), amount: z.number() })
        ),
    }),
});

export type NordGrand2Program = zod.infer<typeof NordGrand2ProgramSchema>;

function NordGrand2PianoLayer() {
    return z.object({
        onBankA: z.bool(0x3c, 5),
        onBankB: z.bool(0x3c, 6),
        activeBankB: z.bool(0x3c, 7),
        bankA: NordGrand2Piano(0x41),
        bankB: NordGrand2Piano(0x4f),
    });
}

function NordGrand2SynthLayer() {
    return z.object({
        onBankA: z.bool(0x8a, 5),
        onBankB: z.bool(0x8a, 6),
        activeBankB: z.bool(0x8a, 7),
        bankA: NordGrand2Synth(0x8f),
        bankB: NordGrand2Synth(0xa5),
    });
}

function NordGrand2Piano(location: number) {
    return z
        .object({
            sample: PianoSample(),
            volume: z.uint7(0x1, 1).default(254),
            kbTouch: z.uint2(0x8, 2).default(1),
            pedalNoise: z.bool(0x8, 4).default(true),
            stringResonance: z.bool(0x8, 5).default(true),
            softRelease: z.bool(0x8, 6).default(false),
            unison: z.uint2(0x8, 0).default(0),
            timbre: z.uint3(0x9, 2).default(0), //
            sustainPedal: z.bool(0x9, 6).default(true),
            volumePedal: z.bool(0x1, 2).default(false),
            dynamicCompression: z.uint2(0x1, 0).default(0),
            octaveShift: z.uint2(0x2, 3),
            zone: z.uint2(0x2, 7),
        })
        .meta(blobLocation(location, 14));
}

function NordGrand2Synth(location: number) {
    return z
        .object({
            sample: SynthSample(),
            sustainPedal: z.boolean(),
            volumePedal: z.boolean(),
            octaveShift: z.number(),
            zone: z.number(),
            dynamics: z.number(),
            vibrato: z.number(),
            timbre: z.number(),
            attack: z.number(),
            releaseDecay: z.number(),
            voiceMode: z.number(),
            glide: z.number(),
            unison: z.number(),
        })
        .meta(blobLocation(location, 21));
}

function NordGrand2Effects() {
    return z.object({
        mod1: EnableEffect(
            z.object({
                rate: z.number(),
                amount: z.number(),
                controlPedal: z.boolean(),
            })
        ),
        mod2: EnableEffect(
            z.object({
                rate: z.number(),
                amount: z.number(),
                mono: z.boolean(),
            })
        ),
        eq: EnableEffect(
            z.object({
                bass: z.number(),
                mid: z.number(),
                midFrequenzy: z.number(),
                high: z.number(),
            })
        ),
        amp: EnableEffect(
            z.object({
                type: z.number(),
                drive: z.number(),
                altTone: z.boolean(),
            })
        ),
        compressor: EnableEffect(z.object({ amount: z.number() })),
        delay: EnableEffect(
            z.object({
                tempo: z.number(),
                pingPong: z.number(),
                feedback: z.number(),
                feedbackFilter: z.number(),
                flame: z.boolean(),
                amount: z.number(),
            })
        ),
        reverbAmount: z.number(),
    });
}

function PianoSample() {
    return z.object({
        id: z.uint32(0x4, 7),
        bank: z.uint8(0x2, 0),
    });
}

function SynthSample() {
    return z.object({
        id: z.number(),
    });
}

function EnableEffect(effectParams: zod.ZodObject) {
    return z.object({
        on: z.boolean(),
        params: effectParams,
    });
}
