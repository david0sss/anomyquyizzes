export interface ShareCardOptions {
  quizTitle: string;
  modeLabel: string;
  accuracyPercent: number;
  guessedText: string;
  timeText?: string;
  comment: string;
  siteHost: string;
}

export interface GeneratedShareCard {
  blob: Blob;
  dataUrl: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function getScoreColor(accuracy: number): string {
  if (accuracy >= 81) return '#A3CCB3'; // Pastel sage green
  if (accuracy >= 60) return '#E2CE94'; // Pastel sand yellow
  if (accuracy >= 40) return '#E3AE8B'; // Pastel terracotta orange
  return '#DFA2A2'; // Pastel dusty coral
}

/**
 * Generates a crisp 1200x630 PNG result card in AnomyQuizzes signature dark espresso & amber theme.
 */
export async function generateShareCard(
  opts: ShareCardOptions
): Promise<GeneratedShareCard> {
  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  // 1. Warm espresso background
  ctx.fillStyle = '#120F0C';
  ctx.fillRect(0, 0, W, H);

  // Subtle warm amber ambient glow
  const glow = ctx.createRadialGradient(W * 0.82, H * 0.18, 40, W * 0.82, H * 0.18, 560);
  glow.addColorStop(0, 'rgba(194, 125, 56, 0.22)');
  glow.addColorStop(0.55, 'rgba(74, 40, 17, 0.10)');
  glow.addColorStop(1, 'rgba(18, 15, 12, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. Inner elevated card surface
  const pad = 44;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 28);
  ctx.fillStyle = '#1A1512';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#362D26';
  ctx.stroke();

  // Top amber accent strip inside card
  drawRoundedRect(ctx, pad + 36, pad + 32, 72, 6, 3);
  ctx.fillStyle = '#C27D38';
  ctx.fill();

  // 3. Brand Header + Mode pill
  ctx.font = '700 26px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#DFC7A3';
  ctx.fillText('AnomyQuizzes', pad + 36, pad + 82);

  // Mode badge on top right
  ctx.font = '600 20px Inter, system-ui, -apple-system, sans-serif';
  const modeTextWidth = ctx.measureText(opts.modeLabel).width;
  const pillW = modeTextWidth + 40;
  const pillH = 42;
  const pillX = W - pad - 36 - pillW;
  const pillY = pad + 50;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 21);
  ctx.fillStyle = 'rgba(194, 125, 56, 0.16)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(223, 199, 163, 0.32)';
  ctx.stroke();
  ctx.fillStyle = '#DFC7A3';
  ctx.fillText(opts.modeLabel, pillX + 20, pillY + 28);

  // 4. Quiz Title
  ctx.font = '700 44px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#EFECE6';
  const titleLines = wrapText(ctx, opts.quizTitle, W - pad * 2 - 72, 2);
  let y = pad + 152;
  for (const line of titleLines) {
    ctx.fillText(line, pad + 36, y);
    y += 52;
  }

  // 5. Big Accuracy Score + Stats
  const scoreY = Math.max(y + 92, 345);
  ctx.font = '800 128px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillStyle = getScoreColor(opts.accuracyPercent);
  const scoreStr = `${opts.accuracyPercent}%`;
  ctx.fillText(scoreStr, pad + 34, scoreY);

  const scoreWidth = ctx.measureText(scoreStr).width;
  const metaX = pad + 34 + scoreWidth + 44;

  ctx.font = '600 28px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#EFECE6';
  ctx.fillText(opts.guessedText, metaX, scoreY - 46);

  if (opts.timeText) {
    ctx.font = '500 24px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#B8AEA2';
    ctx.fillText(opts.timeText, metaX, scoreY - 8);
  }

  // 6. Funny comment
  if (opts.comment) {
    ctx.font = 'italic 400 24px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#C8BEB2';
    const commentLines = wrapText(ctx, `“${opts.comment}”`, W - pad * 2 - 72, 2);
    let cy = scoreY + 56;
    for (const line of commentLines) {
      ctx.fillText(line, pad + 36, cy);
      cy += 34;
    }
  }

  // 7. Footer divider + URL
  const footerY = H - pad - 34;
  ctx.beginPath();
  ctx.moveTo(pad + 36, footerY - 34);
  ctx.lineTo(W - pad - 36, footerY - 34);
  ctx.strokeStyle = '#2E2620';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '500 20px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#8C8176';
  ctx.fillText(opts.siteHost, pad + 36, footerY);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to export share card blob'));
    }, 'image/png');
  });

  return { blob, dataUrl };
}
