#!/usr/bin/env node
/**
 * Converts the original images (kept untouched in legacy/assets/images) into
 * responsive WebP files under public/images and writes their dimensions to
 * lib/generated/images.json so components can reserve space (no layout shift).
 *
 * Incremental: an output is regenerated only when it is missing or older than
 * its source. Run with --force to rebuild everything.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'legacy', 'assets', 'images');
const OUT = path.join(ROOT, 'public', 'images');
const MANIFEST = path.join(ROOT, 'lib', 'generated', 'images.json');
const FORCE = process.argv.includes('--force');

const services = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'services.json'), 'utf8'));

/** Services whose legacy image never existed get a neutral, on-brand fallback. */
/** Services without a legacy image, keyed by slug. */
const SERVICE_FALLBACK = {
  'premium-services-hnwi': 'WPS图片打印_Picture 12_20260413171721.png',
  'legal-opinions': '17.jpg',
  'deportation-cases': '42.jpg',
};

/** key → { src, widths, quality? } */
const jobs = {
  'brand/logo-en': { src: 'logo png.png', widths: [200, 400] },
  'brand/logo-ar': { src: 'logo png2.png', widths: [200, 400] },
  'hero/desktop': { src: 'الصفحه الرئيسية.jpeg', widths: [960, 1600], quality: 60 },
  'hero/mobile': { src: 'mobile-hero.jpg', widths: [480], quality: 50 },
  'home/about': { src: 'الإستشارات-القانونية-للشركات-والأفراد.jpg', widths: [400, 800] },
  'home/faq': { src: '17.jpg', widths: [400, 800] },
  'home/partner': { src: 'خدمات-قانونية-خاصة-لرجال-الأعمال-الأثرياء (1).jpg', widths: [400, 800] },
  'home/meeting': { src: 'WPS图片打印_Picture 12_20260413171721.png', widths: [640, 1280, 1920] },
  'pages/about': { src: '42.jpg', widths: [400, 800] },
  'pages/contact': { src: '19.jpg', widths: [400, 800] },
  'pages/articles': { src: '36.jpg', widths: [400, 800] },
  'pages/media-center': { src: '27.jpg', widths: [400, 800] },
  'pages/attestation-services': { src: '41.jpg', widths: [400, 800] },
  'pages/legal-drafting': { src: '37.jpg', widths: [400, 800] },
  'pages/trademark': { src: '31.jpg', widths: [400, 800] },
  'pages/trademark-monitoring': { src: '24.jpg', widths: [400, 800] },
  'pages/internal-training': { src: '25.jpg', widths: [400, 800] },
  'pages/global-partners': { src: '28.jpg', widths: [400, 800] },
  'pages/terms': { src: '40.jpg', widths: [400, 800] },
  'team/daniel-elsadany': { src: 'دانيا3.jpg', widths: [320, 640] },
  'team/dorothy-elsadany': { src: 'دوريس.jpg-800-X-800.jpg', widths: [320, 640] },
  'team/jassim-al-hammadi': { src: '02.png', widths: [320, 640], crop: 'portrait' },
  'team/mahmoud-mabrouk': { src: 'محمود.png', widths: [320, 640] },
};
const perCategory = {};
for (const s of services) {
  const position = (perCategory[s.category] = (perCategory[s.category] ?? -1) + 1);
  const src = s.legacyImage || SERVICE_FALLBACK[s.slug];
  if (!src) throw new Error(`No image for service ${s.id}`);
  jobs[`services/${s.slug}`] = { src, widths: [400, 800], category: s.category, position };
}

const PHOTOS = path.join(ROOT, 'photos');
let overridden = 0;
function findPhoto(key) {
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
    const f = path.join(PHOTOS, key + ext);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

/** Several photos per category (_<category>.jpg, _<category>-2.jpg, …) rotate across its services. */
function categoryPhoto(category, position) {
  const dir = path.join(PHOTOS, 'services');
  if (!fs.existsSync(dir)) return null;
  const files = fs
    .readdirSync(dir)
    .filter((f) => new RegExp(`^_${category}(-[0-9]+)?[.](jpe?g|png|webp)$`).test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  // Shift by one every 4 cards so the same photo never stacks in a 4-column grid.
  return files.length ? path.join(dir, files[(position + Math.floor(position / 4)) % files.length]) : null;
}

const fresh = (out, src) => !FORCE && fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs;

async function run() {
  const manifest = {};
  let written = 0;
  for (const [key, job] of Object.entries(jobs)) {
    // Replacement photos (real, licensed stock) in photos/ override the legacy images:
    //   photos/<key>.(jpg|jpeg|png|webp)            e.g. photos/services/arbitration.jpg, photos/hero/desktop.jpg
    //   photos/services/_<category>.(jpg|…)          one photo for every service in a category
    const override = findPhoto(key) || (job.category ? categoryPhoto(job.category, job.position) : null);
    const srcPath = override || path.join(SRC, job.src);
    if (override) overridden++;
    if (!fs.existsSync(srcPath)) throw new Error(`Missing source image for ${key}: ${job.src}`);
    let base = sharp(srcPath).rotate();
    const meta = await base.metadata();
    // Portrait crop (4:5) for very tall team photos so cards stay uniform.
    let srcW = meta.width;
    let srcH = meta.height;
    if (job.crop === 'portrait' && srcH / srcW > 1.25) {
      const h = Math.round(srcW * 1.25);
      base = base.extract({ left: 0, top: 0, width: srcW, height: h });
      srcH = h;
    }
    const widths = job.widths.filter((w) => w <= srcW);
    if (!widths.length) widths.push(srcW);
    const isLogo = key.startsWith('brand/');
    for (const w of widths) {
      const out = path.join(OUT, `${key}-${w}.webp`);
      if (fresh(out, srcPath)) continue;
      fs.mkdirSync(path.dirname(out), { recursive: true });
      await base
        .clone()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: job.quality ?? (isLogo ? 90 : 72), alphaQuality: 90, effort: 5 })
        .toFile(out);
      written++;
    }
    const maxW = widths[widths.length - 1];
    manifest[key] = { width: maxW, height: Math.round((srcH / srcW) * maxW), widths };
  }

  // Default social sharing image (1200×630): logo centred on brand navy.
  const og = path.join(ROOT, 'public', 'og-default.jpg');
  const logoSrc = path.join(SRC, 'logo png.png');
  if (!fresh(og, logoSrc)) {
    const logo = await sharp(logoSrc).resize({ height: 460 }).toBuffer();
    await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#0B1F3A' } })
      .composite([{ input: logo, gravity: 'center' }])
      .jpeg({ quality: 85 })
      .toFile(og);
    written++;
  }
  // Favicons from the Arabic/English emblem.
  const icons = { 'favicon-32.png': 32, 'icon-192.png': 192, 'icon-512.png': 512, 'apple-touch-icon.png': 180 };
  for (const [file, size] of Object.entries(icons)) {
    const out = path.join(ROOT, 'public', file);
    if (fresh(out, logoSrc)) continue;
    const emblem = await sharp(logoSrc)
      .extract({ left: 1250, top: 0, width: 3173, height: 3250 }) // scales emblem, without the wordmark
      .resize({ width: Math.round(size * 0.82), height: Math.round(size * 0.82), fit: 'contain', background: '#0B1F3A00' })
      .toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: '#0B1F3A' } })
      .composite([{ input: emblem, gravity: 'center' }])
      .png()
      .toFile(out);
    written++;
  }

  // favicon.ico (requested automatically by browsers and crawlers): an ICO container holding 16/32/48 px PNGs.
  const ico = path.join(ROOT, 'public', 'favicon.ico');
  if (!fresh(ico, logoSrc)) {
    const sizes = [16, 32, 48];
    const pngs = [];
    for (const size of sizes) {
      const emblem = await sharp(logoSrc)
        .extract({ left: 1250, top: 0, width: 3173, height: 3250 })
        .resize({ width: Math.round(size * 0.86), height: Math.round(size * 0.86), fit: 'contain', background: '#0B1F3A00' })
        .toBuffer();
      pngs.push(
        await sharp({ create: { width: size, height: size, channels: 4, background: '#0B1F3A' } })
          .composite([{ input: emblem, gravity: 'center' }])
          .png()
          .toBuffer(),
      );
    }
    const header = Buffer.alloc(6 + 16 * sizes.length);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(sizes.length, 4);
    let offset = header.length;
    sizes.forEach((size, i) => {
      const e = 6 + i * 16;
      header.writeUInt8(size, e);
      header.writeUInt8(size, e + 1);
      header.writeUInt16LE(1, e + 4);
      header.writeUInt16LE(32, e + 6);
      header.writeUInt32LE(pngs[i].length, e + 8);
      header.writeUInt32LE(offset, e + 12);
      offset += pngs[i].length;
    });
    fs.writeFileSync(ico, Buffer.concat([header, ...pngs]));
    written++;
  }

  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
  const json = JSON.stringify(manifest, null, 2) + '\n';
  if (!fs.existsSync(MANIFEST) || fs.readFileSync(MANIFEST, 'utf8') !== json) fs.writeFileSync(MANIFEST, json);
  console.log(`images: ${Object.keys(manifest).length} entries, ${written} files written, ${overridden} from photos/`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
