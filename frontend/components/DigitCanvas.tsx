'use client';
import { useRef, useEffect, useState, useImperativeHandle } from 'react';
import type { PointerEvent as ReactPointerEvent, Ref } from 'react';

export interface DigitCanvasHandle {
  clearCanvas: () => void;
  exportPng: () => Promise<Blob>;
}

interface DigitCanvasProps {
  ref?: Ref<DigitCanvasHandle>;
  onBlankChange?: (arg: boolean) => void;
}

export const DigitCanvas = ({ ref, onBlankChange }: DigitCanvasProps) => {
  const canvasBox = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef<boolean>(false);
  const [isBlank, setIsBlank] = useState<boolean>(true);
  const MAX_CANVAS_SIZE = 280;

  useEffect(() => {
    const canvas = canvasBox.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, MAX_CANVAS_SIZE, MAX_CANVAS_SIZE);

    ctx.strokeStyle = 'black';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  function updateBlankState(blank: boolean) {
    setIsBlank(blank);
    if (onBlankChange) {
      onBlankChange(blank);
    }
  }

  function clearCanvas() {
    updateBlankState(true);
    isDrawing.current = false;
    const canvas = canvasBox.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  async function exportPng(): Promise<Blob> {
    const canvas = canvasBox.current;
    if (!canvas) throw new Error('Canvas is unavailable.');

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to export the canvas as a PNG.'));
          return;
        }

        resolve(blob);
      }, 'image/png');
    });
  }

  function getCanvasCoordinates(e: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = canvasBox.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    return { x, y };
  }

  function handlePointerDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = canvasBox.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cds = getCanvasCoordinates(e);
    if (!cds) return;
    isDrawing.current = true;
    canvas.setPointerCapture(e.pointerId);

    ctx.beginPath();
    ctx.moveTo(cds.x, cds.y);

    ctx.lineTo(cds.x + 0.01, cds.y);
    ctx.stroke();

    updateBlankState(false);
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!isDrawing.current) return;
    const canvas = canvasBox.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cds = getCanvasCoordinates(e);
    if (!cds) return;
    ctx.lineTo(cds.x, cds.y);
    ctx.stroke();
  }

  function stopDrawing(e: ReactPointerEvent<HTMLCanvasElement>) {
    isDrawing.current = false;
    const canvas = canvasBox.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.beginPath();
    }
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  }

  useImperativeHandle(ref, () => ({
    clearCanvas,
    exportPng,
  }));

  return (
    <>
      <div className="w-full overflow-hidden">
        <canvas
          aria-label={
            isBlank
              ? 'Blank digit drawing canvas'
              : 'Digit drawing canvas with content'
          }
          ref={canvasBox}
          width={MAX_CANVAS_SIZE}
          height={MAX_CANVAS_SIZE}
          className="max-w-70 w-full aspect-square mx-auto touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
          onLostPointerCapture={stopDrawing}
        ></canvas>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
        <div>
          <p className="text-sm font-medium text-slate-200">Canvas controls</p>
          <p className="text-xs text-slate-500">
            {isBlank
              ? 'The canvas is already clear.'
              : 'Clear the current drawing.'}
          </p>
        </div>

        <button
          type="button"
          onClick={clearCanvas}
          disabled={isBlank}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-4 py-2 text-sm font-semibold text-slate-100 shadow-lg shadow-black/10 transition-all duration-200 hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-100 disabled:cursor-not-allowed disabled:border-white/5 disabled:bg-white/5 disabled:text-slate-500"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 3h6m-9 4h12m-10 0 1 14h6l1-14M10 11v5m4-5v5"
            />
          </svg>
          {isBlank ? 'Canvas cleared' : 'Clear drawing'}
        </button>
      </div>
    </>
  );
};
