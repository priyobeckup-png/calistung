import React from 'react';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  kicker,
  title,
  description,
  align = 'left',
  className = '',
}) => {
  return (
    <div className={`${align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'} ${className}`}>
      {kicker && (
        <p className="text-sm font-bold text-[#1D4ED8] mb-2">{kicker}</p>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B] tracking-tight leading-snug">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base text-[#475569] leading-relaxed">{description}</p>
      )}
    </div>
  );
};
