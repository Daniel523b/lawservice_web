import manifest from './generated/images.json';

export interface ImageInfo {
  key: string;
  width: number;
  height: number;
  widths: number[];
  src: string;
  srcSet: string;
}

type Manifest = Record<string, { width: number; height: number; widths: number[] }>;
const images = manifest as Manifest;

export function hasImage(key: string): boolean {
  return key in images;
}

export function getImage(key: string): ImageInfo {
  const entry = images[key];
  if (!entry) throw new Error(`Unknown image key "${key}". Run "npm run images".`);
  const url = (w: number) => `/images/${key}-${w}.webp`;
  return {
    key,
    width: entry.width,
    height: entry.height,
    widths: entry.widths,
    src: url(entry.widths[entry.widths.length - 1]!),
    srcSet: entry.widths.map((w) => `${url(w)} ${w}w`).join(', '),
  };
}
