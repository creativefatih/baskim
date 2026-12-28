import React, { useState } from 'react';
import { Factory } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  eager?: boolean;
  style?: React.CSSProperties;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  eager = false,
  style,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        style={style}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 via-white to-sky-50/50 dark:from-dark-surface-container-high dark:via-dark-surface-container dark:to-dark-surface text-slate-600 dark:text-dark-on-surface-variant ${className}`}
        role="img"
        aria-label={alt}
      >
        <Factory className="w-8 h-8 text-primary/70" />
        <span className="text-xs font-mono text-slate-600 dark:text-dark-on-surface-variant px-3 text-center">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      style={style}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
