import React from 'react';

interface GeometricMarkProps {
  className?: string;
  size?: number;
}

/** Subtle architectural 8-point geometric rosette ornament */
export const GeometricMark: React.FC<GeometricMarkProps> = ({
  className = 'text-stone-400 dark:text-stone-600',
  size = 24,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <rect
      x="11"
      y="11"
      width="26"
      height="26"
      stroke="currentColor"
      strokeWidth="1.25"
    />
    <rect
      x="11"
      y="11"
      width="26"
      height="26"
      transform="rotate(45 24 24)"
      stroke="currentColor"
      strokeWidth="1.25"
    />
    <circle cx="24" cy="24" r="4.5" stroke="currentColor" strokeWidth="1.25" />
  </svg>
);

export const ARCH_IMAGES = {
  heroCourtyard: `${import.meta.env.BASE_URL}src/assets/images/hero_masjid_courtyard_1797962038347.jpg`,
  archiveHall: `${import.meta.env.BASE_URL}src/assets/images/banner_archive_hall_1797962038363.jpg`,
  haramDawn: `${import.meta.env.BASE_URL}src/assets/images/featured_haram_dawn_1797962040366.jpg`,
  manuscriptDesk: `${import.meta.env.BASE_URL}src/assets/images/featured_manuscript_desk_1797962038585.jpg`,
};
