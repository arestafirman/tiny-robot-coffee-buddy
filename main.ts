// The First Sip — Tiny Robot Coffee Buddy Art Jam
// Entry program: writes the AI-generated picture to $OUTPUT_DIR/entry.png,
// byte-identical to the bundled asset. Node 22 stdlib only, no network,
// no randomness, no environment secrets.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "assets", "robot.jpg");
const outputDir = process.env.OUTPUT_DIR || "/output";
const target = join(outputDir, "entry.png");

const expectedBytes = 162458;
const expectedSha256 = "a8534dc34d10616fb3700f8f79057852765e4db739ac155aa43492ebcdef09f3";

if (!existsSync(source)) {
  console.error(`missing asset: ${source}`);
  process.exit(1);
}

const sourceStat = statSync(source);
if (sourceStat.size !== expectedBytes) {
  console.error(
    `integrity check failed: assets/robot.jpg is ${sourceStat.size} bytes, expected ${expectedBytes}`,
  );
  process.exit(1);
}

const sourceHash = createHash("sha256").update(readFileSync(source)).digest("hex");
if (sourceHash !== expectedSha256) {
  console.error(`integrity check failed: assets/robot.jpg sha256 ${sourceHash} does not match expected ${expectedSha256}`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, target);

const outStat = statSync(target);
const outHash = createHash("sha256").update(readFileSync(target)).digest("hex");
console.log(`wrote ${target}: ${outStat.size} bytes, sha256 ${outHash}`);
if (outStat.size !== expectedBytes || outHash !== expectedSha256) {
  console.error("integrity check failed: output does not match the bundled asset byte for byte");
  process.exit(1);
}
console.log("entry.png is byte-identical to assets/robot.jpg");
