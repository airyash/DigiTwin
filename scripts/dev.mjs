import { spawn } from "node:child_process";
import path from "node:path";

const nextBinary = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
const args = process.argv.slice(2).map((argument) => {
  if (argument === "--host") return "--hostname";
  if (argument.startsWith("--host=")) return argument.replace("--host=", "--hostname=");
  return argument;
});
const child = spawn(process.execPath, [nextBinary, "dev", ...args], { stdio: "inherit", env: process.env });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
