import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full bg-[#FEF9C3] border border-[#FACC15] px-4 py-2 text-xs font-bold text-[#713F12] shadow-md"
    >
      <WifiOff className="w-4 h-4 shrink-0 text-[#A16207]" aria-hidden="true" />
      <span>Mode offline — data tersimpan di perangkat digunakan.</span>
    </div>
  );
};
