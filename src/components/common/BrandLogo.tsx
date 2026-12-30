import React from 'react';
import { Link } from 'react-router-dom';
import { Mascot } from '../mascot/Mascot';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 font-extrabold tracking-tight text-[#1E293B] whitespace-nowrap shrink-0"
      aria-label="CALISTUNG — Kembali ke beranda"
    >
      {!compact && <Mascot mood="happy" size="sm" className="w-9 h-9" label="" />}
      <span
        className="text-xl sm:text-2xl font-bold tracking-tight"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        <span className="text-[#1D4ED8]">CALIS</span>
        <span className="text-[#C2410C]">TUNG</span>
      </span>
    </Link>
  );
};
