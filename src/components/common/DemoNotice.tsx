import React from 'react';
import { Info } from 'lucide-react';

interface DemoNoticeProps {
  message: string;
  compact?: boolean;
  className?: string;
}

export const DemoNotice: React.FC<DemoNoticeProps> = ({
  message,
  compact = false,
  className = '',
}) => {
  return (
    <div
      role="note"
      className={`flex items-start gap-2.5 rounded-2xl bg-[#FEF9C3]/70 border border-[#FDE047] text-[#713F12] ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-sm'
      } ${className}`}
    >
      <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#A16207]" aria-hidden="true" />
      <p className="leading-relaxed">
        <strong className="font-bold">Catatan:</strong> {message}
      </p>
    </div>
  );
};
