/**
 * Optimise les photos du site (public/images/chalet) :
 * - 2400 px maximum sur le plus grand côté, JPEG qualité 80 (mozjpeg) ;
 * - orientation appliquée puis métadonnées supprimées (dont la position GPS) ;
 * - noms de fichiers conservés (la galerie enregistrée dans l'admin y fait référence).
 * Les photos déjà optimisées sont ignorées : la commande peut être relancée sans risque.
 *
 * Usage : npm run images:optimize [-- dossier]
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false); // sinon Windows garde les fichiers ouverts et refuse de les remplacer

const ROOT = process.argv[2] ?? "public/images/chalet";
const MAX_SIDE = 2400;
const MAX_BYTES = 1.2 * 1024 * 1024;

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
  );

const files = walk(ROOT);
const raw = files.filter((file) => /\.(dng|heic|heif|cr2|nef|arw)$/i.test(file));
if (raw.length) {
  console.warn(`⚠ ${raw.length} fichier(s) RAW/HEIC ignoré(s) (non affichables sur le site, exportez-les en JPEG) :`);
  for (const file of raw) console.warn(`  ${file}`);
}

let optimized = 0;
let saved = 0;
for (const file of files.filter((f) => /\.jpe?g$/i.test(f))) {
  const input = fs.readFileSync(file);
  const meta = await sharp(input).metadata();
  const tooBig = Math.max(meta.width ?? 0, meta.height ?? 0) > MAX_SIDE || input.length > MAX_BYTES;
  if (!tooBig && !meta.exif) continue;

  const output = await sharp(input, { failOn: "none" })
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer();
  fs.writeFileSync(file, output);
  optimized++;
  saved += input.length - output.length;
  console.log(`✓ ${file} : ${(input.length / 1024).toFixed(0)} Ko → ${(output.length / 1024).toFixed(0)} Ko`);
}

console.log(optimized ? `\n${optimized} photo(s) optimisée(s), ${(saved / 1048576).toFixed(1)} Mo gagnés.` : "Toutes les photos sont déjà optimisées.");
