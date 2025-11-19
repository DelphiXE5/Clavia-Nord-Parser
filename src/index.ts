import { NordGrand2ProgramSchema } from "./NordGrand2/NordGrand2Program.ts";
import { NordProgramParser } from "./Program/NordProgramParser.ts";
import { byteCompareFiles } from "./Util/byteCompare.ts";

const parser = new NordProgramParser();
const programPath = "./examples/NordGrand2/Unnamed (9).ng2p"
byteCompareFiles(programPath, "./examples/NordGrand2Default.ng2p")
let program = parser.toObject("./examples/NordGrand2Default.ng2p", NordGrand2ProgramSchema);
// let program = parser.toObject(programPath, NordGrand2ProgramSchema)
console.log(program.pianoLayer.bankA.effects);
// console.log(program.pianoLayer.bankB.effects.reverb);
// console.log(program.globalEffects);
// program.globalEffects.reverb.on = true;
parser.toBinary("./examples/NordGrand2/result.ng2p", program, NordGrand2ProgramSchema);