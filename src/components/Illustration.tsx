import { useEffect, useState } from 'react';

export interface IllustrationProps {
  /** Emoji character(s) or an image file path (e.g. "/illustrations/shepherd.svg"). */
  illustration: string;
  /** Alt text / ARIA label. Also shown on the placeholder if the image fails to load. */
  alt: string;
  /** When true, the graphic is hidden from assistive technology. */
  decorative?: boolean;
  className?: string;
}

const IMAGE_PATH = /(^|\/)[^/\s]+\.(svg|png|jpe?g|gif|webp|avif)(\?.*)?$|^(\/|\.\/|\.\.\/|https?:\/\/)/i;

/** True when the value looks like a file path or URL rather than an emoji. */
export function isImagePath(value: string): boolean {
  return IMAGE_PATH.test(value.trim());
}

const FRAME =
  'scroll-card flex items-center justify-center overflow-hidden text-ink w-full aspect-[4/3] max-h-64';

export function Illustration({ illustration, alt, decorative = false, className = '' }: IllustrationProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [illustration]);

  const frame = `${FRAME} rounded-[var(--radius-card)] ${className}`.trim();
  const a11y = decorative
    ? ({ 'aria-hidden': true } as const)
    : ({ role: 'img', 'aria-label': alt } as const);

  if (isImagePath(illustration) && !failed) {
    return (
      <div className={frame}>
        <img
          src={illustration}
          alt={decorative ? '' : alt}
          aria-hidden={decorative || undefined}
          className="max-h-full max-w-full object-contain"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  if (isImagePath(illustration)) {
    // Image failed to load: show the alt text on a placeholder background (Req 15.5).
    return (
      <div className={`${frame} p-4 text-center font-bold`} data-testid="illustration-placeholder" {...a11y}>
        {decorative ? null : <span>{alt}</span>}
      </div>
    );
  }

  return (
    <div className={frame} {...a11y}>
      <span aria-hidden="true" className="text-8xl leading-none select-none">
        {illustration}
      </span>
    </div>
  );
}

export default Illustration;
