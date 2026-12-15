import React, { useState, useEffect } from 'react';
import ppaLogoAnimation from '../assets/ppa-logo-animation.gif';

const SIZE_CLASSES = {
  small: 'w-6 h-6',
  medium: 'w-14 h-14',
  large: 'w-20 h-20',
};

export const PPALoader = ({
  size = 'medium',
  text = 'Memuat Data...',
  showText = true,
  fullScreen = false,
  inline = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const src = imgError || reducedMotion ? '/ppa-logo.png' : ppaLogoAnimation;
  const imgSizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.medium;

  if (inline) {
    return (
      <span className={`inline-flex items-center justify-center gap-2 ${className}`} role="status" aria-live="polite">
        <img
          src={src}
          alt="Memuat PT PPA"
          onError={() => setImgError(true)}
          className={`${imgSizeClass} object-contain shrink-0`}
        />
        {showText && text && <span className="text-xs font-semibold">{text}</span>}
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        fullScreen
          ? 'min-h-screen w-full bg-[#F1F1F1] flex flex-col items-center justify-center p-6'
          : 'w-full py-12 flex flex-col items-center justify-center bg-white/80 rounded-2xl'
      } transition-opacity duration-200 ${className}`}
    >
      <img
        src={src}
        alt="Animasi Logo PT Putra Perkasa Abadi"
        onError={() => setImgError(true)}
        className={`${imgSizeClass} object-contain`}
      />
      {showText && text && (
        <p className="mt-3 text-xs sm:text-sm font-semibold text-[#454545] tracking-tight">
          {text}
        </p>
      )}
    </div>
  );
};

