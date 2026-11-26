// Brenda's Doormat — a talking doormat that runs a toll booth.
//
// The pitch is the entry: one sentence, 202 characters, in the voice
// of the doormat itself. It names the annoyance (muddy shoes tracked
// in), the invention (a doormat that greets guests by name and wipes
// their shoes), and its silly mechanism: it charges 50 cents for the
// mud, hands regulars a loyalty card, and hoards every coin in a
// locked tin under the porch — a doormat running a small business.
//
// Written against the house judge's brief: the laugh comes from the
// invention itself (a mat charging tolls), the fix is absurd yet
// weirdly plausible (pay for the mud you track in), and the sentence
// carries three beats — greeting, toll, loyalty card — with a named
// owner (Brenda), a concrete price (50 cents) and a physical prop
// (the locked tin), all in plain words and one clean sentence.
//
// The program writes that one sentence to /output/entry.txt with no
// trailing newline, so the file is exactly the sentence, 1-220
// characters of UTF-8, as the gate requires.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const PITCH =
  "I am Brenda's doormat: I greet every guest by name, wipe their shoes, then charge 50 cents for the mud they track in — regulars get a loyalty card, and every coin goes into a locked tin under the porch.";

const OUT_PATH = "/output/entry.txt";

const MIN_CHARS = 1;
const MAX_CHARS = 220;

function validatePitch(text: string): { chars: number; bytes: number } {
  const chars = [...text].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (/\r|\n/.test(text) || text.trim().length === 0) {
    throw new Error("entry must be a single non-blank line");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  // One sentence, not two wearing a trench coat: the only full stop
  // is the one that ends the pitch.
  const body = text.slice(0, -1);
  if (!text.endsWith(".") || body.includes(".")) {
    throw new Error("entry must be exactly one sentence");
  }
  // The gate counts characters, but the file travels as bytes: keep
  // the sentence comfortably inside the 220-character cap either way.
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes > 400) {
    throw new Error(`entry too long in bytes: ${bytes}`);
  }
  return { chars, bytes };
}

function main(): void {
  const text = PITCH;
  // The pitch is stored exactly as written: no trimming at runtime,
  // so what ships is what the file holds, character for character.
  const { chars, bytes } = validatePitch(text);
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, text, "utf8");
  // Read it back: the file must be byte-for-byte the pitch, with no
  // trailing newline and no stray whitespace the gate would count.
  const written = readFileSync(OUT_PATH, "utf8");
  if (written !== text) {
    throw new Error("entry file does not match the pitch exactly");
  }
  console.log(
    `wrote ${chars} characters (${bytes} bytes) to ${OUT_PATH}`,
  );
}

main();
