import { readdir, readFile, writeFile, rename, unlink, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
// Keep transformed images in Vercel’s persistent Next.js build cache.
const cacheRoot = join(root, "..", ".next", "cache", "public-image-compression-v1");
await mkdir(cacheRoot, { recursive: true });
const minimumBytes = 2 * 1024 * 1024;
const entries = await readdir(root, { withFileTypes: true });
let originalTotal = 0;
let optimizedTotal = 0;
let processed = 0;

for (const entry of entries) {
  if (!entry.isFile()) continue;
  const extension = extname(entry.name).toLowerCase();
  if (![".jpg", ".jpeg", ".webp", ".png"].includes(extension)) continue;

  const path = join(root, entry.name);
  const original = await readFile(path);
  if (original.length < minimumBytes) continue;

  const fingerprint = createHash("sha256").update(original).digest("hex");
  const cachedFile = join(cacheRoot, `${fingerprint}${extension}`);
  let compressed;
  try {
    compressed = await readFile(cachedFile);
    console.log(`[asset-optimize] reused cached version of ${entry.name}`);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const pipeline = sharp(original).rotate().keepIccProfile();
    compressed = extension === ".jpg" || extension === ".jpeg"
      ? await pipeline.jpeg({ quality: 90, mozjpeg: true }).toBuffer()
      : extension === ".webp"
        ? await pipeline.webp({ quality: 90, effort: 6 }).toBuffer()
        : await pipeline.png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
    if (compressed.length < original.length * 0.95) {
      await writeFile(cachedFile, compressed);
    }
  }

  if (compressed.length >= original.length * 0.95) {
    console.log(`[asset-optimize] unchanged ${entry.name}: not enough saving`);
    continue;
  }

  // Use an atomic rename so the original is never replaced by partial output.
  const temporary = `${path}.optimized.tmp`;
  try {
    await writeFile(temporary, compressed);
    await rename(temporary, path);
  } catch (error) {
    await unlink(temporary).catch(() => {});
    throw error;
  }

  originalTotal += original.length;
  optimizedTotal += compressed.length;
  processed++;
  console.log(`[asset-optimize] ${entry.name}: ${(original.length / 1048576).toFixed(2)} -> ${(compressed.length / 1048576).toFixed(2)} MiB`);
}

console.log(`[asset-optimize] optimized ${processed} images; saved ${((originalTotal - optimizedTotal) / 1048576).toFixed(2)} MiB in build output`);
