// Run manually from frontend with node scripts/home-images.mjs when a source changes.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const source = fileURLToPath(new URL("../public/images/", import.meta.url));
await mkdir(source + "home", { recursive: true });
const sizes = {
  "logo-marhas": [48, 96, 144],
  "brand-marhas-footer": [320, 480, 640],
  "kepsek-cutout": [224, 384, 544],
  "fasilitas-coding": [192, 480, 768, 1024],
  "tmo-hero-bg": [192, 480, 768, 1024],
};

for (const [name, widths] of Object.entries(sizes)) {
  const quality = name.includes("marhas") ? 89 : 76;
  for (const width of widths) {
    await sharp(source + name + ".webp")
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(source + "home/" + name + "-" + width + ".webp");
  }
}
