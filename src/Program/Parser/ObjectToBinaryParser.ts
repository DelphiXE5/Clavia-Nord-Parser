import * as z from "zod";
import { bitwiseAndMath, leftShift, rightShift } from "../Utils.ts";

export class ObjectToBinaryParser {
    public parseObjectToBuffer<T extends z.ZodObject>(
        obj: z.infer<T>,
        schema: T
    ): Buffer {
        const totalBytes = schema.meta()?.lenght;
        if (!totalBytes || typeof totalBytes !== "number") {
            throw new Error("Schema has no defined program size");
        }

        const buffer = Buffer.alloc(totalBytes);

        return this.writeObjectToBuffer(obj, schema, buffer);
    }

    public writeObjectToBuffer<T extends z.ZodObject>(
        obj: z.infer<T>,
        schema: T,
        buffer: Buffer
    ): Buffer {
        Object.keys(schema.shape).forEach((key) => {
            let valueSchema = schema.shape[key];
            const value = obj[key];

            if (valueSchema instanceof z.ZodDefault) {
                valueSchema = valueSchema.def.innerType;
            }

            if (valueSchema instanceof z.ZodObject && value instanceof Object) {
                const start = valueSchema.meta()?.byteOffset as number;
                const end = start + (valueSchema.meta()?.lenght as number);
                let newBuffer = buffer;

                if (typeof valueSchema.meta()?.byteOffset === "number") {
                    newBuffer = buffer.subarray(start, end);
                }

                this.writeObjectToBuffer(
                    value as Record<string, unknown>,
                    valueSchema,
                    newBuffer
                );
            }

            if (
                (valueSchema instanceof z.ZodNumber ||
                    valueSchema instanceof z.ZodNumberFormat) &&
                typeof value == "number"
            ) {
                this.writeNumberToBuffer(buffer, value, valueSchema);
            }

            if (
                valueSchema instanceof z.ZodBoolean &&
                typeof value == "boolean"
            ) {
                this.writeBooleanToBuffer(buffer, value, valueSchema);
            }

            if (
                valueSchema instanceof z.ZodString &&
                typeof value == "string"
            ) {
                this.writeStringToBuffer(buffer, value, valueSchema);
            }
        });

        return buffer;
    }

    protected writeNumberToBuffer(
        buffer: Buffer,
        value: number,
        schema: z.ZodNumber | z.ZodNumberFormat
    ) {
        const byteOffset = schema.meta()?.byteOffset as number;
        const bitOffset = schema.meta()?.bitOffset as number;
        const length = schema.meta()?.lenght as number;
        const byteLength = Math.ceil((length + bitOffset) / 8);

        if (typeof byteOffset !== "number") {
            return;
        }

        if (schema.meta()?.signed == true && value < 0) {
            value += 2 ** (length - 1);
        }

        if (schema.meta()?.inverseSigned == true && value < 0) {
            value = ( - value ^ ((1 << (length)) - 1));
        }

        const oldValue = BigInt(buffer.readUIntBE(byteOffset, byteLength));

        const mask =
            (((1n << BigInt((8 - ((length + bitOffset) % 8)) % 8)) - 1n) <<
                BigInt(length + bitOffset)) |
            ((1n << BigInt(bitOffset)) - 1n);

        const newValue =
            (oldValue & mask) | (BigInt(value) << BigInt(bitOffset));

        buffer.writeUIntBE(Number(newValue), byteOffset, byteLength);
    }

    protected writeBooleanToBuffer(
        buffer: Buffer,
        value: boolean,
        schema: z.ZodBoolean
    ) {
        const byteOffset = schema.meta()?.byteOffset as number;
        const bitOffset = schema.meta()?.bitOffset as number;
        const inverse = schema.meta()?.inverse ?? false;

        if (typeof byteOffset !== "number") {
            return;
        }

        const boolVal = inverse ? (value ? 0 : 1) : value ? 1 : 0;

        const oldByte = buffer.readUInt8(byteOffset);
        const newByte = (oldByte & ~(1 << bitOffset)) | (boolVal << bitOffset);
        buffer.writeUInt8(newByte, byteOffset);
    }

    protected writeStringToBuffer(
        buffer: Buffer,
        value: string,
        schema: z.ZodString
    ) {
        const byteOffset = schema.meta()?.byteOffset as number;
        const length = schema.meta()?.lenght as number;

        if (typeof byteOffset !== "number") {
            return;
        }

        const byteLen = length / 8;
        const strBuffer = Buffer.from(value, "utf-8");

        if (strBuffer.byteLength > byteLen) {
            throw new Error(
                `String too long (${strBuffer.byteLength} bytes > ${byteLen} bytes)`
            );
        }

        strBuffer.copy(buffer, byteOffset, 0, byteLen);
    }
}
