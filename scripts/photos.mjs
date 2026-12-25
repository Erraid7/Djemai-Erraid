/*
 * Makes the smaller copies of the photos in /public that the site shows:
 *
 *   npm run photos
 *
 * Run it after adding or changing a screenshot. The originals are kept, for the
 * large view of a project page. sharp comes with Next.js.
 */
import { mkdir, readdir, stat } from "node:fs/promises";
import sharp from "sharp";

const SCREENSHOTS = "public/screenshots";
/** Twice the size each is shown at, for sharp screens. The folders are known to src/lib/media.ts. */
const SIZES = [
  { folder: "cards", width: 960, quality: 88 },
  { folder: "thumbs", width: 280, quality: 80 },
];

const files = (await readdir(SCREENSHOTS)).filter((name) => name.endsWith(".webp"));
const jobs = [
  ...SIZES.flatMap(({ folder, ...size }) =>
    files.map((name) => ({ from: `${SCREENSHOTS}/${name}`, to: `${SCREENSHOTS}/${folder}/${name}`, ...size })),
  ),
  { from: "public/portrait.webp", to: "public/portrait-840.webp", width: 840, quality: 88 },
  { from: "public/avatar.jpg", to: "public/avatar-108.webp", width: 108, quality: 88 },
];

for (const { folder } of SIZES) await mkdir(`${SCREENSHOTS}/${folder}`, { recursive: true });
let before = 0;
let after = 0;
for (const { from, to, width, quality } of jobs) {
  const { size } = await sharp(from).resize({ width, withoutEnlargement: true }).webp({ quality, effort: 6, smartSubsample: true }).toFile(to);
  before += (await stat(from)).size;
  after += size;
}
console.log(`${jobs.length} photos: ${Math.round(before / 1024)} KB as originals, ${Math.round(after / 1024)} KB like this`);
