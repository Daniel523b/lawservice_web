import { getImage } from '@/lib/images';

interface Props {
  imageKey: string;
  alt: string;
  /** The `sizes` attribute; describe the rendered width per breakpoint. */
  sizes: string;
  className?: string;
  /** Above-the-fold images: eager load with high fetch priority. */
  priority?: boolean;
}

/**
 * Static-export-friendly responsive image. Width/height come from the build
 * manifest so the browser reserves space before the image loads (no CLS).
 */
export function ResponsiveImage({ imageKey, alt, sizes, className, priority = false }: Props) {
  const img = getImage(imageKey);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/image's optimiser is unavailable in static export; files are pre-optimised.
    <img
      src={img.src}
      srcSet={img.srcSet}
      sizes={sizes}
      width={img.width}
      height={img.height}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding={priority ? 'sync' : 'async'}
    />
  );
}
