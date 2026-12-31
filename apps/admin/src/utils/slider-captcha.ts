import type { CaptchaChallenge, CaptchaTrackData, CaptchaTrackPoint } from '@/types/api';

export interface DragSample {
  /** 相对拖动起点的原图像素位移（未缩放屏幕坐标须先用 screenOffsetToImagePx 换算） */
  x: number;
  /** 距 startTime 的毫秒偏移 */
  t: number;
}

type CaptchaDimensions = Pick<
  CaptchaChallenge,
  'backgroundImageWidth' | 'backgroundImageHeight' | 'templateImageWidth' | 'templateImageHeight'
>;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * 手柄在滑轨上的位置映射为拼图块在舞台上的位移：
 * 手柄滑到底（handleTravel）时拼图块右缘恰好贴到舞台右缘（pieceTravel），全程线性。
 */
export function pieceOffsetFromHandle(
  handleLeft: number,
  handleWidth: number,
  stageWidth: number,
  pieceWidth: number,
): number {
  const handleTravel = Math.max(0, stageWidth - handleWidth);
  const pieceTravel = Math.max(0, stageWidth - pieceWidth);
  if (handleTravel <= 0 || !Number.isFinite(handleLeft)) {
    return 0;
  }
  return (clamp(handleLeft, 0, handleTravel) / handleTravel) * pieceTravel;
}

/** 屏幕渲染位移换算回原图像素位移（后端按 x / bgImageWidth 算百分比） */
export function screenOffsetToImagePx(
  screenOffset: number,
  stageWidth: number,
  bgImageWidth: number,
): number {
  if (stageWidth <= 0 || bgImageWidth <= 0 || !Number.isFinite(screenOffset)) {
    return 0;
  }
  return (clamp(screenOffset, 0, stageWidth) * bgImageWidth) / stageWidth;
}

/**
 * 组装 Tianai ImageCaptchaTrack：
 * 后端 SimpleImageCaptchaValidator 强制要求 bgImageWidth >= 1 且 trackList 非空，
 * 并以 (trackList[last].x - trackList[0].x) / bgImageWidth 对比缺口百分比（默认容错 ±0.02）。
 * 因此首点恒为 x=0 的 DOWN、末点恒为最终位移的 UP，保证 last.x - first.x 精确等于最终位移。
 */
export function buildCaptchaTrackData(
  image: CaptchaDimensions,
  samples: DragSample[],
  startTime: number,
): CaptchaTrackData {
  const trackList: CaptchaTrackPoint[] = [{ x: 0, y: 0, t: 0, type: 'DOWN' }];
  let prevT = 0;
  let finalX = 0;

  for (const sample of samples) {
    if (!Number.isFinite(sample.x) || !Number.isFinite(sample.t) || sample.t < 0) {
      continue;
    }
    const t = Math.max(prevT, sample.t);
    trackList.push({ x: sample.x, y: 0, t, type: 'MOVE' });
    prevT = t;
    finalX = sample.x;
  }

  trackList.push({ x: finalX, y: 0, t: prevT, type: 'UP' });

  return {
    bgImageWidth: image.backgroundImageWidth,
    bgImageHeight: image.backgroundImageHeight,
    templateImageWidth: image.templateImageWidth,
    templateImageHeight: image.templateImageHeight,
    startTime,
    stopTime: startTime + prevT,
    left: Math.round(finalX),
    top: 0,
    trackList,
  };
}
