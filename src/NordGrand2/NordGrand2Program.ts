import { binaryLocation, blobLocation, z } from "../Zod/z.ts";
import * as zod from "zod";

export const NordGrand2ProgramSchema = z.object({
    header: z.str(0x0, 4).default("CBIN"),
    fileType: z.str(0x8, 4).default("ng2p"),
    fileFormatVersion: z.uint8(0x4, 0).default(1),
    bank: z.uint8(0xC, 0),
    location: z.uint8(0xE, 0),
    fileVersion: z.uint16(0x14, 0),
    crc: z.uint32(0x18, 0),
    pianoBankA: NordGrand2Piano(0x41),
    pianoBankB: NordGrand2Piano(0x4F),
    synthBankA: NordGrand2Synth(0x8F),
    synthBankB: NordGrand2Synth(0xA5),
    activeLayer: z.uint3(0x3, 0),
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

function NordGrand2Piano(location: number) {
    return z.object({
        on: z.boolean(),
        sample: PianoSample(),
        volume: z.uint8(0x1, 0),
        kbTouch: z.uint2(0x8, 2),
        pedalNoise: z.bool(0x8, 4),
        stringResonance: z.bool(0x8, 5),
        softRelease: z.bool(0x8, 6),
        unison: z.uint2(0x8, 0),
        timbre: z.number(),
        sustainPedal: z.boolean(),
        volumePedal: z.boolean(),
        dynamicCompression: z.number(),
        octaveShift: z.number(),
        zone: z.number(),
    }).meta(blobLocation(location, 14));
}

function NordGrand2Synth(location: number) {
    return z.object({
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
    }).meta(blobLocation(location, 21));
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
        bank: z.uint8(0x2, 0)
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
