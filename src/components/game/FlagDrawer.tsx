import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Check,
  Eraser,
  Minus,
  PaintBucket,
  Pencil,
  RotateCcw,
  Square,
  Trash2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';
import type { QuizEntity } from '../../types/quiz';
import { compareFlagDrawing } from '../../utils/flagCompare';
import { Button, FlagBadge, FloatingHud } from '../ui';

type DrawTool = 'brush' | 'fill' | 'line' | 'rect' | 'eraser';

export interface FlagDrawerHandle {
  submitNow: () => Promise<{ similarity: number; drawingDataUrl: string } | null>;
}

interface FlagDrawerProps {
  entity: QuizEntity;
  countryName: string;
  isLastQuestion?: boolean;
  onResultScored?: (similarityPercent: number) => void;
  onNext?: () => void;
  /** When true, skips internal comparison card and delegates submission to onLiveSubmit */
  liveMode?: boolean;
  onLiveSubmit?: (payload: { similarity: number; drawingDataUrl: string }) => void;
}

const CANVAS_WIDTH = 360;
const CANVAS_HEIGHT = 240; // Standard 3:2 flag aspect ratio
const MAX_HISTORY = 25;

const BRUSH_SIZES = [
  { id: 'sm', size: 5, dotClass: 'w-1.5 h-1.5' },
  { id: 'md', size: 12, dotClass: 'w-2.5 h-2.5' },
  { id: 'lg', size: 24, dotClass: 'w-4 h-4' },
] as const;

/** Classic heraldic flag palette */
const HERALDIC_PALETTE = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Black', hex: '#111827' },
  { name: 'Red', hex: '#DC2626' },
  { name: 'Dark Blue', hex: '#1E3A8A' },
  { name: 'Sky Blue', hex: '#0EA5E9' },
  { name: 'Gold', hex: '#FACC15' },
  { name: 'Green', hex: '#16A34A' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Maroon', hex: '#881337' },
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function floodFillCanvas(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillHex: string
) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sx >= width || sy < 0 || sy >= height) return;

  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  const startIdx = (sy * width + sx) * 4;
  const sr = data[startIdx];
  const sg = data[startIdx + 1];
  const sb = data[startIdx + 2];

  const [fr, fg, fb] = hexToRgb(fillHex);

  // Already same color
  if (Math.abs(sr - fr) <= 4 && Math.abs(sg - fg) <= 4 && Math.abs(sb - fb) <= 4) {
    return;
  }

  const tolerance = 32;
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const startPos = sy * width + sx;
  visited[startPos] = 1;
  queue[tail++] = startPos;

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;

    data[idx] = fr;
    data[idx + 1] = fg;
    data[idx + 2] = fb;
    data[idx + 3] = 255;

    const x = pos % width;
    const y = (pos - x) / width;

    const neighbors = [
      x > 0 ? pos - 1 : -1,
      x < width - 1 ? pos + 1 : -1,
      y > 0 ? pos - width : -1,
      y < height - 1 ? pos + width : -1,
    ];

    for (let i = 0; i < 4; i++) {
      const nPos = neighbors[i];
      if (nPos < 0 || visited[nPos]) continue;
      const nIdx = nPos * 4;
      if (
        Math.abs(data[nIdx] - sr) <= tolerance &&
        Math.abs(data[nIdx + 1] - sg) <= tolerance &&
        Math.abs(data[nIdx + 2] - sb) <= tolerance
      ) {
        visited[nPos] = 1;
        queue[tail++] = nPos;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

export const FlagDrawer = forwardRef<FlagDrawerHandle, FlagDrawerProps>(
  (
    {
      entity,
      countryName,
      isLastQuestion = false,
      onResultScored,
      onNext,
      liveMode = false,
      onLiveSubmit,
    },
    ref
  ) => {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const previewSnapshotRef = useRef<ImageData | null>(null);
  const isDrawingRef = useRef(false);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<DrawTool>('fill');
  const [color, setColor] = useState<string>(HERALDIC_PALETTE[2].hex); // Red
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES[1].size);
  const [canUndo, setCanUndo] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [comparison, setComparison] = useState<{
    similarity: number;
    drawingDataUrl: string;
  } | null>(null);

  const initBlankCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    historyRef.current = [ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)];
    setCanUndo(false);
  }, []);

  // Reset canvas whenever entity changes
  useEffect(() => {
    setComparison(null);
    setIsComparing(false);
    initBlankCanvas();
  }, [entity.id, initBlankCanvas]);

  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    historyRef.current.push(snap);
    if (historyRef.current.length > MAX_HISTORY) {
      historyRef.current.shift();
    }
    setCanUndo(historyRef.current.length > 1);
  }, []);

  const handleUndo = useCallback(() => {
    if (historyRef.current.length <= 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1];
    ctx.putImageData(prev, 0, 0);
    setCanUndo(historyRef.current.length > 1);
  }, []);

  const handleClear = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    pushHistory();
  }, [pushHistory]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (comparison) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);

    if (tool === 'fill') {
      floodFillCanvas(ctx, pt.x, pt.y, color);
      pushHistory();
      return;
    }

    isDrawingRef.current = true;
    startPointRef.current = pt;

    if (tool === 'brush' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
      ctx.lineWidth = brushSize;
      // Draw a dot for single click
      ctx.lineTo(pt.x + 0.01, pt.y + 0.01);
      ctx.stroke();
    } else if (tool === 'line' || tool === 'rect') {
      previewSnapshotRef.current = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || comparison) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx || !startPointRef.current) return;

    const pt = getCanvasPoint(e);

    if (tool === 'brush' || tool === 'eraser') {
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    } else if ((tool === 'line' || tool === 'rect') && previewSnapshotRef.current) {
      ctx.putImageData(previewSnapshotRef.current, 0, 0);
      const start = startPointRef.current;
      if (tool === 'line') {
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.lineCap = 'round';
        ctx.strokeStyle = color;
        ctx.lineWidth = brushSize;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.min(start.x, pt.x),
          Math.min(start.y, pt.y),
          Math.abs(pt.x - start.x),
          Math.abs(pt.y - start.y)
        );
      }
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    startPointRef.current = null;
    previewSnapshotRef.current = null;
    pushHistory();
  };

  const evaluateCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const similarity = await compareFlagDrawing(canvas, {
      flagCode: entity.flagCode,
      flagUrl: entity.flagUrl,
      hasComplexEmblem: entity.hasComplexEmblem,
    });
    const drawingDataUrl = canvas.toDataURL('image/png');
    return { similarity, drawingDataUrl };
  }, [entity.flagCode, entity.flagUrl, entity.hasComplexEmblem]);

  const handleCheck = useCallback(async () => {
    if (isComparing) return;
    setIsComparing(true);
    try {
      const result = await evaluateCanvas();
      if (!result) return;
      if (liveMode) {
        onLiveSubmit?.(result);
      } else {
        setComparison(result);
        onResultScored?.(result.similarity);
      }
    } finally {
      setIsComparing(false);
    }
  }, [isComparing, evaluateCanvas, liveMode, onLiveSubmit, onResultScored]);

  useImperativeHandle(
    ref,
    () => ({
      submitNow: async () => {
        if (isComparing) return null;
        setIsComparing(true);
        try {
          const result = await evaluateCanvas();
          if (result && liveMode) {
            onLiveSubmit?.(result);
          }
          return result;
        } finally {
          setIsComparing(false);
        }
      },
    }),
    [isComparing, evaluateCanvas, liveMode, onLiveSubmit]
  );

  const scoreToneClass =
    comparison && comparison.similarity >= 80
      ? 'bg-success-soft text-success-text border-success/30'
      : comparison && comparison.similarity >= 60
      ? 'bg-warning-soft text-warning-text border-warning/30'
      : comparison && comparison.similarity >= 40
      ? 'bg-orange-soft text-orange-text border-orange/30'
      : 'bg-danger-soft text-danger-text border-danger/30';

  return (
    <FloatingHud className="pointer-events-auto w-full max-w-xl">
      {comparison ? (
        /* COMPARISON RESULT CARD */
        <div className="space-y-4 animate-hint-pop">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-text-muted">{t('game.draw.similarity')}</p>
              <h3 className="text-base sm:text-lg font-bold text-text-primary">{countryName}</h3>
            </div>
            <span
              className={`px-3.5 py-1.5 rounded-pill text-lg font-bold tabular-nums border ${scoreToneClass}`}
            >
              {comparison.similarity}%
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-text-secondary text-center">
                {t('game.draw.yourDrawing')}
              </span>
              <div className="aspect-[3/2] w-full rounded-md overflow-hidden border border-border-strong bg-white shadow-sm">
                <img
                  src={comparison.drawingDataUrl}
                  alt={t('game.draw.yourDrawing')}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-text-secondary text-center">
                {t('game.draw.originalFlag')}
              </span>
              <div className="aspect-[3/2] w-full rounded-md overflow-hidden border border-border-strong bg-white shadow-sm flex items-center justify-center">
                <FlagBadge
                  flagCode={entity.flagCode}
                  flagUrl={entity.flagUrl}
                  alt={countryName}
                  className="!w-full !h-full !rounded-none !border-0 !shadow-none"
                />
              </div>
            </div>
          </div>

          <Button variant="primary" size="md" fullWidth onClick={onNext}>
            <span>{isLastQuestion ? t('game.draw.finish') : t('game.draw.next')}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        /* DRAWING CANVAS EDITOR (kept LTR so canvas coordinates and tools never mirror in RTL) */
        <div dir="ltr" className="space-y-3">
          {/* Top toolbar: tools + brush sizes + undo/clear */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'brush', icon: Pencil, label: t('game.draw.brush') },
                  { id: 'fill', icon: PaintBucket, label: t('game.draw.fill') },
                  { id: 'line', icon: Minus, label: t('game.draw.line') },
                  { id: 'rect', icon: Square, label: t('game.draw.rect') },
                  { id: 'eraser', icon: Eraser, label: t('game.draw.eraser') },
                ] as const
              ).map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  title={label}
                  aria-label={label}
                  onClick={() => setTool(id)}
                  className={`p-2 rounded-md border transition-all cursor-pointer ${
                    tool === id
                      ? 'bg-accent text-text-inverse border-accent shadow-sm'
                      : 'bg-surface text-text-secondary border-border hover:text-text-primary hover:border-border-strong'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>

            {/* Brush sizes (shown for brush / line / eraser) */}
            {(tool === 'brush' || tool === 'line' || tool === 'eraser') && (
              <div className="flex items-center gap-1 px-1.5 py-1 rounded-md bg-surface-muted border border-border">
                {BRUSH_SIZES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBrushSize(b.size)}
                    className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer transition-colors ${
                      brushSize === b.size
                        ? 'bg-accent text-text-inverse'
                        : 'text-text-secondary hover:bg-surface'
                    }`}
                  >
                    <span className={`rounded-full bg-current ${b.dotClass}`} />
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleUndo}
                disabled={!canUndo}
                title={t('game.draw.undo')}
                aria-label={t('game.draw.undo')}
                className="px-2"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                title={t('game.draw.clear')}
                aria-label={t('game.draw.clear')}
                className="px-2 hover:text-danger-text"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* 3:2 Drawing Canvas */}
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              style={{ touchAction: 'none' }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full max-w-[330px] aspect-[3/2] rounded-md border-2 border-border-strong bg-white shadow-sm touch-none cursor-crosshair select-none"
            />
          </div>

          {/* Palette + Check button */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center flex-wrap gap-1.5">
              {HERALDIC_PALETTE.map((swatch) => {
                const isSelected = color === swatch.hex && tool !== 'eraser';
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.name}
                    aria-label={swatch.name}
                    onClick={() => {
                      setColor(swatch.hex);
                      if (tool === 'eraser') setTool('brush');
                    }}
                    className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                      isSelected
                        ? 'scale-115 ring-2 ring-accent ring-offset-2 ring-offset-surface border-border-strong'
                        : 'border-border-strong hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={handleCheck}
              disabled={isComparing}
            >
              <Check className="w-4 h-4" />
              <span>{isComparing ? t('game.draw.checking') : t('game.draw.check')}</span>
            </Button>
          </div>

          {/* Complex emblem helper note */}
          {entity.hasComplexEmblem && (
            <p className="flex items-center justify-center gap-1.5 text-xs text-text-secondary bg-accent-soft-bg border border-accent-border rounded-md px-2.5 py-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>{t('game.draw.complexEmblemNote')}</span>
            </p>
          )}
        </div>
      )}
    </FloatingHud>
  );
});

FlagDrawer.displayName = 'FlagDrawer';
