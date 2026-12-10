import React, { useState } from 'react';

export const BRAND_LOGO_URL = 'https://lh3.googleusercontent.com/a/ACg8ocJ0Sse1rZnd4315fXYIwX2_EaI-pyqbq6UgoKtYKXKsNIh3VF8=s360-c-no';

/**
 * Brand mark for Jha Accounting Solutions.
 * Uses the official logo image when available, with a branded "J" monogram
 * fallback that matches the Rishi Jha master design system (forest/gold).
 */
export function BrandLogoMark({ className = '' }: { className?: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <span className={`jas-brand-mark${className ? ` ${className}` : ''}${imageFailed ? ' is-fallback' : ''}`} aria-hidden="true">
      {!imageFailed && (
        <img
          src={BRAND_LOGO_URL}
          alt=""
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      )}
      <span className="jas-brand-mark-fallback">J<span>.</span></span>
    </span>
  );
}
