import React, { useState } from 'react';
import { Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

interface AudioButtonProps {
  text: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  label = 'Dengarkan',
  compact = false,
  className = '',
}) => {
  const { audioSettings } = useApp();
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = () => {
    if (!audioSettings.enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = audioSettings.rate;
      utterance.volume = audioSettings.volume;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = audioSettings.voiceName
        ? voices.find((v) => v.name === audioSettings.voiceName)
        : undefined;
      const idVoice =
        preferredVoice ||
        voices.find((v) => v.lang.toLowerCase().includes('id-id')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (idVoice) {
        utterance.voice = idVoice;
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  };

  if (!audioSettings.enabled) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 ${className}`}
        title="Audio sedang dimatikan di pengaturan"
      >
        <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
        {!compact && <span>Audio Nonaktif</span>}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={`${label}: ${text}`}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
        compact
          ? 'min-h-[40px] min-w-[40px] px-3 bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE]'
          : 'min-h-[44px] px-5 py-2.5 bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE] border border-[#BFDBFE]'
      } ${speaking ? 'ring-2 ring-[#60A5FA]' : ''} ${className}`}
    >
      {speaking ? (
        <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : (
        <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      {!compact && <span>{speaking ? 'Ulangi' : label}</span>}
    </button>
  );
};
