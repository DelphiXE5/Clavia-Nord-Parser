# ng2p

| Adresse | Bits | Funktion |
|----------|----------|----------|
| 0x0018-0x001B    | 32Bit   | CRC 32bit (0x002C - 0x00E4)  |
|0x0042| bbbbbbbb   | Volume Piano 1  |
|0x0043    | bbbbbbbb  | *Piano 1 Type*   |
| 0x0044    | bbbbbbbb   | *Bank Piano 1 * 2*   |
| 0x0045   |  0iiiiiii  | Sample Hash Piano 1 |
| 0x0046-0x0048   | iiiiiii   | Sample Hash Piano 1 |
| 0x0049   | isrpkkuu  | (i) Sample Hash Piano 1, (s) piano soft release, (r) piano string resonance, (p) piano pedal noise, (k) piano kb touch, (u) unison |

# nsmp4

| Adresse | Bits | Funktion |
|----------|----------|----------|
| 0x0018-0x001B    | 32Bit   | CRC 32bit (0x002C - eof)  |
