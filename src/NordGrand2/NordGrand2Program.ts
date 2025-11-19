import { binaryLocation, blobLocation, z } from "../Zod/z.ts";
import * as zod from "zod";

export const NordGrand2ProgramSchema = z
    .object({
        header: z.str(0x0, 4).default("CBIN"),
        fileType: z.str(0x8, 4).default("ng2p"),
        fileFormatVersion: z.uint8(0x4, 0).default(1),
        bank: z.uint8(0xc, 0),
        location: z.uint8(0xe, 0),
        programCategory: z.uint8(0x10, 0),
        fileVersion: z.uint16(0x14, 0),
        crc: z.uint32(0x18, 0),
        programVersion: z.uint16(0x2e, 0),
        synthLayerActive: z.bool(0x32, 3),
        pianoLayer: NordGrand2PianoLayer(),
        synthLayer: NordGrand2SynthLayer(),
        transpose: EnableEffect(z.object({ amount: z.number() })),
        kbSplit: EnableEffect(
            z.object({ splitPoint: z.number(), xFade: z.number() })
        ),
        globalEffects: z.object({
            reverb: EnableEffect(
                z.object({
                    type: z.uint3(0x33, 1),
                    layerSend: z.bool(0x33, 7),
                    preDelay: z.bool(0x33, 0),
                    reverbColor: z.uint2(0x33, 4),
                    chorale: z.bool(0x34, 7),
                }),
                0x33,
                6
            ),
            eq: EnableEffect(z.object(), 0x32, 2),
            compressor: EnableEffect(z.object(), 0x32, 0),
            delay: EnableEffect(z.object(), 0x32, 1),
        }),
    })
    .meta(blobLocation(0, 229));

export type NordGrand2Program = zod.infer<typeof NordGrand2ProgramSchema>;

function NordGrand2PianoLayer() {
    return z.object({
        bankA: z.object({
            on: z.bool(0x3c, 5),
            piano: NordGrand2Piano(0x41),
            effects: NordGrand2Effects(0x5d),
        }),
        bankB: z.object({
            on: z.bool(0x3c, 6),
            piano: NordGrand2Piano(0x4f),
            effects: NordGrand2Effects(0x73),
        }),
        activeBankB: z.bool(0x3c, 7),
    });
}

function NordGrand2SynthLayer() {
    return z.object({
        bankA: z.object({
            on: z.bool(0x3c, 5),
            synth: NordGrand2Synth(0x8f),
            effects: NordGrand2Effects(0xb9),
        }),
        bankB: z.object({
            on: z.bool(0x3c, 6),
            synth: NordGrand2Synth(0xa4),
            effects: NordGrand2Effects(0xcf),
        }),
        activeBankB: z.bool(0x3c, 7),
    });
}

function NordGrand2Piano(location: number) {
    return z
        .object({
            identifier: z.uint8(0x0, 0).default(13),
            sample: PianoSample(),
            volume: z.uint7(0x1, 1).default(127),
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
            identifier: z.uint8(0x0, 0).default(19),
            sample: SynthSample(),
            kbTouch: z.uint2(0x8, 2).default(1),
            volume: z.uint7(0x1, 1).default(127),
            sustainPedal: z.bool(0x8, 2).default(true),
            volumePedal: z.bool(0x8, 1).default(false),
            octaveShift: z.number(),
            zone: z.number(),
            dynamics: z.number(),
            vibrato: z.uint2(0x9, 6).default(0),
            timbre: z.number(),
            attack: z.uint7(0xa, 7),
            releaseDecay: z.iint7(0xb, 0),
            voiceMode: z.uint2(0x9, 2),
            glide: z.uint2(0x8, 0),
            unison: z.uint2(0xa, 6),
        })
        .meta(blobLocation(location, 21));
}

function NordGrand2Effects(location: number) {
    return z
        .object({
            identifier: z.uint8(0x0, 0).default(21),
            mod1: EnableEffect(
                z.object({
                    type: z.uint3(0x2, 6),
                    rate: z.uint7(0x1, 0),
                    amount: z.uint7(0x2, 1),
                    controlPedal: z.bool(0x3, 5),
                }),
                0x1,
                7
            ),
            mod2: EnableEffect(
                z.object({
                    type: z.uint3(0x5, 3).default(0),
                    rate: z.uint7(0x3, 5).default(64),
                    amount: z.uint7(0x4, 6).default(64),
                    mono: z.bool(0x5, 2).default(false),
                }),
                0x3,
                4
            ),
            eq: EnableEffect(
                z.object({
                    bass: z.iint7(0x7, 4).default(0),
                    mid: z.iint7(0x6, 3).default(0),
                    midFrequenzy: z.uint7(0x8, 5).default(64),
                    high: z.iint7(0x5, 2).default(0),
                }),
                0x5,
                1
            ),
            amp: EnableEffect(
                z.object({
                    type: z.uint3(0xe, 0).default(0), // This could be a uint2, but then there would be a single unused bit
                    drive: z.uint7(0xd, 3).default(0),
                    altTone: z.bool(0xf, 7).default(false),
                }),
                0xd,
                2
            ),
            compressor: EnableEffect(
                z.object({ amount: z.uint7(0xf, 7).default(38) }),
                0xf,
                6
            ),
            delay: EnableEffect(
                z.object({
                    tempo: z.uint16(0x9, 5), // Lowest time == greatest value
                    pingPong: z.uint2(0xc, 5),
                    feedback: z.uint7(0xc, 4),
                    feedbackFilter: z.uint2(0xc, 3),
                    flame: z.bool(0xd, 3),
                    amount: z.uint7(0xb, 7),
                }),
                0x9, 4
            ),
            reverb: z.object({ amount: z.uint7(0x10, 0).default(38) }),
        })
        .meta(blobLocation(location, 22));
}

function PianoSample() {
    return z.object({
        id: z.uint32(0x4, 7).default(1209279823),
        bank: z.uint8(0x2, 0).default(132),
    });
}

function SynthSample() {
    return z.object({
        id: z.uint32(0x3, 1),
        // TODO: Verify
        bank: z.uint8(0x2, 0).default(132),
        position: z.uint7(0x3, 1),
    });
}

function EnableEffect(
    effectParams: zod.ZodObject,
    byteOffset: number = 0,
    bitOffset: number = 0
) {
    return z.object({
        on: z.bool(byteOffset, bitOffset).default(false),
        params: effectParams,
    });
}
