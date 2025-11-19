import type { NonSharedBuffer } from "node:buffer";
import * as fs from "node:fs";
import * as z from "zod";
import { BinaryToObjectParser } from "./Parser/BinarytoObjectParser.ts";
import { ObjectToBinaryParser } from "./Parser/ObjectToBinaryParser.ts";
import CRC32 from "crc-32";

export class NordProgramParser {
    programBuffer?: NonSharedBuffer;

    toObject<T extends z.ZodObject>(
        filePath: string,
        programSchema: T
    ): z.infer<T> {
        const fileBuffer = fs.readFileSync(filePath);
        this.programBuffer = fileBuffer;
        const parser = new BinaryToObjectParser();
        return parser.parseBufferToObject(fileBuffer, programSchema);
    }

    toBinary(filePath: string, program: Record<string, unknown>, programSchema: z.ZodObject) {
        const programVaildation = programSchema.safeParse(program);
        if (!programVaildation.success) {
            throw new Error(JSON.stringify(programVaildation.error));
        }
        const parser = new ObjectToBinaryParser();
        const result = parser.parseObjectToBuffer(program, programSchema);

        // Set the CRC
        const crcOffset = 0x0018;
        const buffer = Buffer.alloc(4); // 4 bytes for 32-bit number
        buffer.writeInt32LE(CRC32.buf(result.subarray(44), 0), 0);
        buffer.copy(result, crcOffset);

        // write file
        fs.writeFileSync(filePath, result);
    }
}
