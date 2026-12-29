import { resolveFlagUrl } from './flagAssets';

/**
 * Offscreen 90x60 pixel-comparison utility for drawn flags.
 * Uses local flag-icons SVGs via resolveFlagUrl so canvas never hits CORS tainting.
 */

const COMPARE_WIDTH = 90;
const COMPARE_HEIGHT = 60;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Compares the player's flag canvas against the reference flag SVG on a 90x60 offscreen canvas.
 * Returns a similarity score from 0 to 100.
 */
export async function compareFlagDrawing(
  userCanvas: HTMLCanvasElement,
  options: {
    flagCode?: string;
    flagUrl?: string;
    hasComplexEmblem?: boolean;
  }
): Promise<number> {
  const refUrl = await resolveFlagUrl(options.flagCode, options.flagUrl);
  if (!refUrl) return 0;

  const refImg = await loadImage(refUrl);

  const refCanvas = document.createElement('canvas');
  refCanvas.width = COMPARE_WIDTH;
  refCanvas.height = COMPARE_HEIGHT;
  const refCtx = refCanvas.getContext('2d', { willReadFrequently: true });

  const usrCanvas = document.createElement('canvas');
  usrCanvas.width = COMPARE_WIDTH;
  usrCanvas.height = COMPARE_HEIGHT;
  const usrCtx = usrCanvas.getContext('2d', { willReadFrequently: true });

  if (!refCtx || !usrCtx) return 0;

  refCtx.fillStyle = '#FFFFFF';
  refCtx.fillRect(0, 0, COMPARE_WIDTH, COMPARE_HEIGHT);
  refCtx.drawImage(refImg, 0, 0, COMPARE_WIDTH, COMPARE_HEIGHT);

  usrCtx.fillStyle = '#FFFFFF';
  usrCtx.fillRect(0, 0, COMPARE_WIDTH, COMPARE_HEIGHT);
  usrCtx.drawImage(userCanvas, 0, 0, COMPARE_WIDTH, COMPARE_HEIGHT);

  const refData = refCtx.getImageData(0, 0, COMPARE_WIDTH, COMPARE_HEIGHT).data;
  const usrData = usrCtx.getImageData(0, 0, COMPARE_WIDTH, COMPARE_HEIGHT).data;

  const totalPixels = COMPARE_WIDTH * COMPARE_HEIGHT;
  const FULL_MATCH_TOLERANCE = 68;
  const MAX_PARTIAL_TOLERANCE = 105;

  let matchedScore = 0;

  for (let i = 0; i < refData.length; i += 4) {
    const dr = refData[i] - usrData[i];
    const dg = refData[i + 1] - usrData[i + 1];
    const db = refData[i + 2] - usrData[i + 2];
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    if (dist <= FULL_MATCH_TOLERANCE) {
      matchedScore += 1;
    } else if (dist < MAX_PARTIAL_TOLERANCE) {
      matchedScore +=
        1 - (dist - FULL_MATCH_TOLERANCE) / (MAX_PARTIAL_TOLERANCE - FULL_MATCH_TOLERANCE);
    }
  }

  let ratio = matchedScore / totalPixels;

  if (options.hasComplexEmblem) {
    if (ratio >= 0.75) {
      ratio = 0.94 + ((ratio - 0.75) / 0.25) * 0.06;
    } else if (ratio >= 0.45) {
      ratio = 0.52 + ((ratio - 0.45) / 0.3) * 0.42;
    } else {
      ratio = ratio * (0.52 / 0.45);
    }
  }

  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}
