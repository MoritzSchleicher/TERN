import { hashPassword } from "../src/server/auth/password";
// Read from stdin to avoid retaining passwords in shell history.
let input="";for await(const chunk of process.stdin)input+=chunk;
console.log(hashPassword(input.trimEnd()));
