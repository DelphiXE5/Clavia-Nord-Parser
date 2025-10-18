import { NordGrand2ProgramSchema } from "./NordGrand2/NordGrand2Program.ts";
import { NordProgramParser } from "./Program/NordProgramParser.ts";

const parser = new NordProgramParser();
console.log(parser.toObject("./Unnamed (3).ng2p", NordGrand2ProgramSchema));