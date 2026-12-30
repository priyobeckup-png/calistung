import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const AudioControlBar: React.FC = () => {
  const { audioSettings, setAudioSettings } = useApp();
  const [expanded, setExpanded] = useState(false);
  const [idVoices, setIdVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const filtered = voices.filter((v) => v.lang.toLowerCase().startsWith('id'));
      setIdVoices(filtered);
    };
    updateVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoices);
  }, []);

  return (
    <div className="rounded-xl lg:rounded-2xl bg-white border border-[#E2E8F0] px-3 py-2 lg:px-4 lg:py-3">
      <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3">
        <button
          type="button"
          onClick={() => setAudioSettings({ enabled: !audioSettings.enabled })}
          className={`inline-flex items-center gap-1.5 min-h-[34px] lg:min-h-[38px] px-3 lg:px-4 rounded-full text-xs lg:text-sm font-bold cursor-pointer transition-colors ${
            audioSettings.enabled
              ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
              : 'bg-[#F1F5F9] text-[#475569]'
          }`}
        >
          {audioSettings.enabled ? <Volume2 className="w-3.5 h-3.5 lg:w-4 lg:h-4" /> : <VolumeX className="w-3.5 h-3.5 lg:w-4 lg:h-4" />}
          <span>{audioSettings.enabled ? 'Suara Aktif' : 'Suara Mati'}</span>
        </button>

        <div className="flex items-center gap-2 lg:gap-3 text-[11px] lg:text-xs text-[#64748B]">
          <span className="tabular-nums hidden md:inline">
            Kecepatan {audioSettings.rate.toFixed(2)}x · Volume {Math.round(audioSettings.volume * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 min-h-[34px] lg:min-h-[38px] px-3 lg:px-3.5 rounded-full border border-[#CBD5E1] text-[11px] lg:text-xs font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Atur Audio</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-[#F1F5F9] grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label htmlFor="bar-rate" className="flex justify-between text-xs font-bold text-[#475569]">
              <span>Kecepatan</span>
              <span className="tabular-nums">{audioSettings.rate.toFixed(2)}x</span>
            </label>
            <input
              id="bar-rate"
              type="range"
              min={0.6}
              max={1.25}
              step={0.05}
              value={audioSettings.rate}
              onChange={(e) => setAudioSettings({ rate: Number(e.target.value) })}
              className="w-full accent-[#1D4ED8]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="bar-vol" className="flex justify-between text-xs font-bold text-[#475569]">
              <span>Volume</span>
              <span className="tabular-nums">{Math.round(audioSettings.volume * 100)}%</span>
            </label>
            <input
              id="bar-vol"
              type="range"
              min={0.2}
              max={1}
              step={0.1}
              value={audioSettings.volume}
              onChange={(e) => setAudioSettings({ volume: Number(e.target.value) })}
              className="w-full accent-[#1D4ED8]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="bar-voice" className="block text-xs font-bold text-[#475569]">
              Suara Bahasa Indonesia
            </label>
            {idVoices.length > 0 ? (
              <select
                id="bar-voice"
                value={audioSettings.voiceName || ''}
                onChange={(e) => setAudioSettings({ voiceName: e.target.value || undefined })}
                className="w-full min-h-[38px] px-3 rounded-xl border border-[#CBD5E1] bg-[#FFFDF7] text-xs font-semibold text-[#1E293B]"
              >
                <option value="">Otomatis Browser</option>
                {idVoices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-[11px] text-[#64748B] pt-1">
                Menggunakan suara default perangkat (`id-ID`).
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
