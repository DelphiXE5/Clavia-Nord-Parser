import type { NonSharedBuffer } from "node:buffer";
import * as fs from "node:fs";
import * as z from "zod";
import { bitwiseAndMath, leftShift, rightShift } from "./Utils.ts";

export class NordProgramParser {
    programBuffer?: NonSharedBuffer;

    toObject<T extends z.ZodObject>(
        filePath: string,
        programSchema: T
    ): z.infer<T> {
        const fileBuffer = fs.readFileSync(filePath);
        this.programBuffer = fileBuffer;
        return this.parseBufferToObject(fileBuffer, programSchema);
    }

    toBinary(program: Object, programSchema: z.ZodObject) {
        const result = programSchema.safeParse(program);
        if (!result.success) {
            throw new Error(JSON.stringify(result.error));
        }
    }

    protected parseBufferToObject<T extends z.ZodObject>(
        buffer: NonSharedBuffer,
        schema: T
    ): z.infer<T> {
        if (schema.meta()?.blob === true) {
            buffer = buffer.subarray(
                (schema.meta()?.byteOffset as number) ?? 0x0,
                ((schema.meta()?.byteOffset as number) ?? 0x0) +
                    ((schema.meta()?.lenght as number) ?? buffer.byteLength)
            );
        }
        const result = {} as { [index: string]: any };

        Object.keys(schema.shape).forEach((key) => {
            let value = schema.shape[key];

            if (value instanceof z.ZodDefault) {
                value = value.def.innerType;
            }

            if (value instanceof z.ZodObject) {
                result[key] = this.parseBufferToObject(buffer, value);
            }

            if (
                value instanceof z.ZodNumber ||
                value instanceof z.ZodNumberFormat
            ) {
                if (!value.meta()?.lenght) {
                    result[key] = undefined;
                    return;
                }
                result[key] = this.parseBufferToNumber(buffer, value);
            }

            if (value instanceof z.ZodBoolean) {
                if (!value.meta()?.lenght) {
                    result[key] = undefined;
                    return;
                }
                result[key] = this.parseBufferToBoolean(buffer, value);
            }

            if (value instanceof z.ZodString) {
                if (!value.meta()?.lenght) {
                    result[key] = undefined;
                    return;
                }
                result[key] = this.parseBufferToString(buffer, value);
            }
        });

        return result as z.infer<T>;
    }

    protected parseBufferToNumber(
        buffer: NonSharedBuffer,
        schema: z.ZodNumber | z.ZodNumberFormat
    ) {
        if (!schema.meta()?.lenght) {
            return 0;
        }

        const byteOffset = schema.meta()?.byteOffset as number;
        const bitOffset = schema.meta()?.bitOffset as number;
        const lenght = schema.meta()?.lenght as number;

        const byteLenght = Math.ceil((lenght + bitOffset) / 8);

        const mask = leftShift(leftShift(1, lenght) - 1, bitOffset);
        const data = rightShift(
            bitwiseAndMath(buffer.readUIntBE(byteOffset, byteLenght), mask),
            bitOffset
        );

        return data;
    }

    protected parseBufferToBoolean(
        buffer: NonSharedBuffer,
        schema: z.ZodBoolean
    ) {
        if (!schema.meta()?.lenght) {
            return 0;
        }

        const byteOffset = schema.meta()?.byteOffset as number;
        const bitOffset = schema.meta()?.bitOffset as number;

        const data = (buffer.readUIntBE(byteOffset, 1) >> bitOffset) & 1;

        if (schema.meta()?.inverse ?? false){
            return data ? false : true;
        }
        
        return data ? true : false;
    }

    protected parseBufferToString(
        buffer: NonSharedBuffer,
        schema: z.ZodString
    ) {
        if (!schema.meta()?.lenght) {
            return 0;
        }

        const byteOffset = schema.meta()?.byteOffset as number;
        const lenght = schema.meta()?.lenght as number;

        return buffer.toString('utf-8', byteOffset, byteOffset + (lenght / 8));
    }
}
