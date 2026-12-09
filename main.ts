// Sell the Unsellable: The Broker-Speak Listing Contest
// (make.fun — u-namduong-dev1809-sell-the-unsellable-the-broker-baabf8a0)
//
// A program that writes one 100–130 word real-estate listing for a fictional
// dwelling nobody could live in. The listing opens with a price, bed and bath
// header, names exactly three key features, and buries a single disclosure
// about the property's true condition after the signature — where a buyer
// would only reach it after signing. The voice is confident broker patter
// throughout: sloping floors, a humming basement and a largely theoretical
// roof, all spun as selling points, never stated plainly as faults.
//
// The program is fully deterministic: a fixed text, no clock, no randomness,
// no network, no input files. It writes /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR/entry.txt) and self-checks the word count (100–130)
// and the character count (1–900) before it exits.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LISTING = `$189,000, 3 Beds, 2 Baths — The Marlowe House

Tucked down a whisper-quiet lane, this rare character home rewards buyers who love personality. Sunlight floods rooms flowing downhill in one graceful sweep, while downstairs the basement hums around the clock, a steady heartbeat saying this house is always on. Above, the roofline keeps you close to the sky, inviting breeze and starlight.

KEY FEATURES
1. Sculptural sloping floors, a gentle downhill glide.
2. A serenading basement, its low hum lulling all asleep.
3. An open-sky roof, effortless ventilation and stargazing from bed.

Homes with this much soul never wait — book your private viewing today.
— The Marlowe Team, Willow Hollow Realty

Disclosure (Schedule C, acknowledged upon execution): floors pitched with enthusiasm, basement tone continuous, roof coverage largely aspirational.`;

const MIN_WORDS = 100;
const MAX_WORDS = 130;
const MAX_CHARS = 900;

function wordCount(text: string): number {
  return text.split(/\s+/).filter((w) => w.length > 0).length;
}

// The listing's required shape, checked before anything is written:
// a price, bed and bath header on the first line, exactly three numbered
// key features, and a single disclosure that sits after the signature line
// (a buyer only reaches it after signing).
function checkShape(text: string): void {
  const lines = text.split("\n");
  if (!/^\$\d[\d,]*, \d+ Beds?, \d+ Baths? — /.test(lines[0])) {
    throw new Error("first line is not a price, bed and bath header");
  }
  const features = lines.filter((l) => /^[123]\. /.test(l));
  if (features.length !== 3) {
    throw new Error(`expected exactly 3 key features, found ${features.length}`);
  }
  const disclosureAt = lines.findIndex((l) => l.startsWith("Disclosure ("));
  const signatureAt = lines.findIndex((l) => l.startsWith("— "));
  if (disclosureAt < 0) {
    throw new Error("no disclosure line found");
  }
  if (lines.filter((l) => l.startsWith("Disclosure (")).length !== 1) {
    throw new Error("expected exactly one disclosure");
  }
  if (disclosureAt < signatureAt) {
    throw new Error("disclosure must come after the signature");
  }
}

function main(): void {
  // World-readable outputs: the grader reads them as another user.
  process.umask(0o022);

  const words = wordCount(LISTING);
  if (words < MIN_WORDS || words > MAX_WORDS) {
    throw new Error(`listing is ${words} words, expected ${MIN_WORDS}–${MAX_WORDS}`);
  }
  if (LISTING.length < 1 || LISTING.length > MAX_CHARS) {
    throw new Error(`listing is ${LISTING.length} chars, expected 1–${MAX_CHARS}`);
  }
  checkShape(LISTING);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true, mode: 0o755 });
  const outFile = join(outDir, "entry.txt");
  writeFileSync(outFile, LISTING, { encoding: "utf8", mode: 0o644 });

  // Read back and re-verify what actually landed on disk.
  const written = readFileSync(outFile, "utf8");
  if (written !== LISTING) {
    throw new Error("entry.txt on disk differs from the listing");
  }
  console.log(
    `wrote ${outFile}: ${wordCount(written)} words, ${written.length} chars`,
  );
}

main();
