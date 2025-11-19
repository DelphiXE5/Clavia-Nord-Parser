import * as zod from "zod";

export function binaryLocation(
    byteOffset: number,
    bitOffset: number,
    lenght: number
) {
    return { byteOffset, bitOffset, lenght };
}

export function blobLocation(byteOffset: number, lenght: number) {
    return { byteOffset, lenght, blob: true };
}

function uint2(
    byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodNumberParams
) {
    return zod
        .number(params)
        .min(0)
        .max(3)
        .meta(binaryLocation(byteOffset, bitOffset, 2));
}

function uint3(
    byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodNumberParams
) {
    return zod
        .number(params)
        .min(0)
        .max(7)
        .meta(binaryLocation(byteOffset, bitOffset, 3));
}

function uint7(
    byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodNumberParams
) {
    return zod
        .number(params)
        .min(0)
        .max(127)
        .meta(binaryLocation(byteOffset, bitOffset, 7));
}

// inverse signed (i)
function int7(byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodNumberParams
) {
    return zod
        .number(params)
        .min(-63)
        .max(63)
        .meta(binaryLocation(byteOffset, bitOffset, 7)).meta({signed: true});
}

// inverse signed (i)
function iint7(byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodNumberParams
) {
    return zod
        .number(params)
        .min(-63)
        .max(63)
        .meta(binaryLocation(byteOffset, bitOffset, 7)).meta({inverseSigned: true});
}

function uint8(
    byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodNumberParams
) {
    return zod
        .number(params)
        .min(0)
        .max(255)
        .meta(binaryLocation(byteOffset, bitOffset, 8));
}

function uint16(
    byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodNumberParams
) {
    return zod
        .number(params)
        .min(0)
        .max(65535)
        .meta(binaryLocation(byteOffset, bitOffset, 16));
}

function uint32(
    byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodCheckNumberFormatParams
) {
    return zod.uint32(params).meta(binaryLocation(byteOffset, bitOffset, 32));
}

function bool(
    byteOffset: number,
    bitOffset: number,
    params?: string | zod.core.$ZodBooleanParams
) {
    return zod.boolean(params).meta(binaryLocation(byteOffset, bitOffset, 1));
}

function str(
    byteOffset: number,
    lenght: number,
    params?: string | zod.core.$ZodStringParams
) {
    return zod.string(params).meta(binaryLocation(byteOffset, 0, lenght*8));
}

const z = {
    ...zod,
    uint2,
    uint3,
    int7,
    iint7,
    uint7,
    uint8,
    uint16,
    uint32,
    bool,
    str
};

export { z };
export default z;
