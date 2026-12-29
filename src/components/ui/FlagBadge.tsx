import React, { useEffect, useState } from 'react';
import { getCachedFlagUrl, resolveFlagUrl } from '../../utils/flagAssets';

export interface FlagBadgeProps {
  flagCode?: string;
  flagUrl?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses: Record<NonNullable<FlagBadgeProps['size']>, string> = {
  sm: 'w-5 h-3.5 rounded-[2px]',
  md: 'w-8 h-6 rounded-[4px]',
  lg: 'w-14 h-10 rounded-sm',
  xl: 'w-24 h-[72px] rounded-md',
};

export const FlagBadge: React.FC<FlagBadgeProps> = ({
  flagCode,
  flagUrl,
  alt = '',
  size = 'md',
  className = '',
}) => {
  const [src, setSrc] = useState<string | null>(() =>
    getCachedFlagUrl(flagCode, flagUrl)
  );

  useEffect(() => {
    let active = true;
    const cached = getCachedFlagUrl(flagCode, flagUrl);
    if (cached) {
      setSrc(cached);
      return;
    }
    setSrc(null);
    resolveFlagUrl(flagCode, flagUrl).then((resolved) => {
      if (active) setSrc(resolved);
    });
    return () => {
      active = false;
    };
  }, [flagCode, flagUrl]);

  if (!flagCode && !flagUrl) return null;

  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={[
          'inline-block bg-surface-muted border border-border shrink-0',
          sizeClasses[size],
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={[
        'inline-block object-cover border border-border shadow-sm shrink-0',
        sizeClasses[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    />
  );
};
