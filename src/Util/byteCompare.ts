import * as fs from "node:fs";

export function byteCompareFiles(filePath: string, filePath2: string) {
    const fileBuffer = fs.readFileSync(filePath);
    const fileBuffer2 = fs.readFileSync(filePath2);

    for (let i = 0x2b; i < fileBuffer.length; i++) {
        if (fileBuffer.at(i) !== fileBuffer2.at(i)) {
            console.log(i.toString(16));
        }
    }
}
