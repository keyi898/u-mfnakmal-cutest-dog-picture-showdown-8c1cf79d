import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here: string = dirname(fileURLToPath(import.meta.url));
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src: string = join(here, "entry.png");
const dst: string = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);

// Self-checks: warn on stderr if the shipped picture would fail the gate.
const bytes: Buffer = readFileSync(dst);
const MAX_BYTES: number = 1048576;
const MAX_DIM: number = 1024;
if (bytes.length > MAX_BYTES) {
  console.error(`warning: entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
}
const pngSig: number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng: boolean = pngSig.every((b: number, i: number) => bytes[i] === b);
if (isPng && bytes.length >= 24) {
  const w: number = bytes.readUInt32BE(16);
  const h: number = bytes.readUInt32BE(20);
  if (w > MAX_DIM || h > MAX_DIM) {
    console.error(`warning: entry.png is ${w}x${h}, over the 1024x1024 cap`);
  }
} else if (!isPng) {
  const isJpeg: boolean = bytes[0] === 0xff && bytes[1] === 0xd8;
  if (!isJpeg) {
    console.error("warning: entry.png is neither PNG nor JPEG");
  }
}
const size: number = statSync(dst).size;
if (size !== bytes.length) {
  console.error("warning: copied file size mismatch");
}
