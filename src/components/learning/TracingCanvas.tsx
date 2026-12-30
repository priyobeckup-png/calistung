import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Check } from 'lucide-react';

export interface TracingGuide {
  id: string;
  label: string;
  type: 'horizontal' | 'vertical' | 'wave' | 'diagonal' | 'zigzag' | 'circle' | 'letter';
  glyph?: string;
}

const COLORS = [
  { name: 'Biru', hex: '#2563EB' },
  { name: 'Oranye', hex: '#EA580C' },
  { name: 'Hijau', hex: '#16A34A' },
  { name: 'Ungu', hex: '#7C3AED' },
];

interface TracingCanvasProps {
  guide: TracingGuide;
  onCompletePractice?: () => void;
}

export const TracingCanvas: React.FC<TracingCanvasProps> = ({ guide, onCompletePractice }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [selectedColor, setSelectedColor] = useState(COLORS[0].hex);
  const [strokeCount, setStrokeCount] = useState(0);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const drawGuide = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle lined paper rules
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    [0.25, 0.5, 0.75].forEach((ratio) => {
      ctx.beginPath();
      ctx.moveTo(24, height * ratio);
      ctx.lineTo(width - 24, height * ratio);
      ctx.stroke();
    });

    // Main dotted tracing template
    ctx.strokeStyle = '#94A3B8';
    ctx.fillStyle = '#CBD5E1';
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 14]);
    ctx.lineCap = 'round';

    if (guide.type === 'horizontal') {
      [0.32, 0.5, 0.68].forEach((ratio) => {
        ctx.beginPath();
        ctx.moveTo(64, height * ratio);
        ctx.lineTo(width - 64, height * ratio);
        ctx.stroke();
      });
    } else if (guide.type === 'vertical') {
      [0.22, 0.41, 0.6, 0.79].forEach((ratio) => {
        ctx.beginPath();
        ctx.moveTo(width * ratio, 48);
        ctx.lineTo(width * ratio, height - 48);
        ctx.stroke();
      });
    } else if (guide.type === 'wave') {
      ctx.beginPath();
      for (let x = 56; x <= width - 56; x += 6) {
        const y = height * 0.5 + Math.sin((x - 56) / 42) * 56;
        if (x === 56) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (guide.type === 'diagonal') {
      [0, 1, 2].forEach((i) => {
        const xStart = 96 + i * 170;
        ctx.beginPath();
        ctx.moveTo(xStart, height - 56);
        ctx.lineTo(xStart + 140, 56);
        ctx.stroke();
      });
    } else if (guide.type === 'zigzag') {
      ctx.beginPath();
      const step = (width - 120) / 6;
      ctx.moveTo(60, height * 0.72);
      for (let i = 1; i <= 6; i++) {
        ctx.lineTo(60 + i * step, i % 2 === 1 ? height * 0.28 : height * 0.72);
      }
      ctx.stroke();
    } else if (guide.type === 'circle') {
      [0.28, 0.72].forEach((ratio) => {
        ctx.beginPath();
        ctx.arc(width * ratio, height * 0.5, 86, 0, Math.PI * 2);
        ctx.stroke();
      });
    } else {
      const text = guide.glyph || 'A';
      const fontSize =
        text.length <= 2
          ? Math.min(width * 0.42, 190)
          : text.length <= 6
            ? Math.min(width * 0.22, 132)
            : Math.max(46, Math.min(82, Math.floor((width * 0.92) / (text.length * 0.58))));
      ctx.setLineDash([]);
      ctx.font = `700 ${fontSize}px Quicksand, Nunito, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText(text, width / 2, height / 2 + 6);
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = text.length > 6 ? 1.8 : 2.5;
      ctx.strokeText(text, width / 2, height / 2 + 6);
    }
    ctx.setLineDash([]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGuide(ctx, canvas.width, canvas.height);
    strokeCountRef.current = 0;
    setStrokeCount(0);
    setSavedFeedback(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guide.id, guide.type, guide.glyph]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    drawingRef.current = true;
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    strokeCountRef.current += 1;
    setStrokeCount(strokeCountRef.current);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGuide(ctx, canvas.width, canvas.height);
    strokeCountRef.current = 0;
    setStrokeCount(0);
    setSavedFeedback(false);
  };

  const handleFinish = () => {
    if (strokeCount === 0) return;
    setSavedFeedback(true);
    onCompletePractice?.();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2" role="group" aria-label="Pilih warna krayon">
          <span className="text-sm font-bold text-[#475569] mr-1">Warna:</span>
          {COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => setSelectedColor(c.hex)}
              aria-label={`Warna ${c.name}`}
              aria-pressed={selectedColor === c.hex}
              className={`w-9 h-9 rounded-full cursor-pointer transition-transform ${
                selectedColor === c.hex ? 'ring-3 ring-offset-2 ring-[#334155] scale-105' : ''
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-[#CBD5E1] bg-white text-sm font-bold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Eraser className="w-4 h-4" aria-hidden="true" />
            <span>Hapus</span>
          </button>
          <button
            type="button"
            onClick={handleFinish}
            disabled={strokeCount === 0}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[#15803D] text-white text-sm font-bold hover:bg-[#166534] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Selesai Latihan</span>
          </button>
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#CBD5E1] bg-white overflow-hidden touch-none">
        <canvas
          ref={canvasRef}
          width={680}
          height={320}
          data-testid="tracing-canvas"
          aria-label={`Papan latihan menulis: ${guide.label}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[240px] sm:h-[300px] block cursor-crosshair"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#475569]">
        <span>Panduan aktif: <strong className="text-[#1E293B]">{guide.label}</strong></span>
        <span className="tabular-nums">
          {savedFeedback
            ? 'Hebat! Latihan dicatat ke progres demo (+1 bintang).'
            : strokeCount > 0
              ? `${strokeCount} tarikan garis tercatat.`
              : 'Gunakan jari, stylus, atau mouse di atas kanvas.'}
        </span>
      </div>
    </div>
  );
};
