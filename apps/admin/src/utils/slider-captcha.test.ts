import { describe, expect, it } from 'vitest';
import {
  buildCaptchaTrackData,
  maxSliderPieceOffset,
  pieceOffsetFromHandle,
  screenOffsetToImagePx,
  sliderVerifyMaxProgress,
} from '@/utils/slider-captcha';

const image = {
  backgroundImageWidth: 360,
  backgroundImageHeight: 180,
  templateImageWidth: 60,
  templateImageHeight: 180,
};

describe('slider-captcha geometry', () => {
  it('手柄从起点到终点线性映射到拼图位移，终点时拼图贴齐右缘', () => {
    // 舞台 360、手柄 40：handleTravel=320；拼图宽 60：pieceTravel=300
    expect(pieceOffsetFromHandle(0, 40, 360, 60)).toBe(0);
    expect(pieceOffsetFromHandle(160, 40, 360, 60)).toBe(150);
    expect(pieceOffsetFromHandle(320, 40, 360, 60)).toBe(300);
  });

  it('手柄位置越界或舞台退化时做夹取保护', () => {
    expect(pieceOffsetFromHandle(-50, 40, 360, 60)).toBe(0);
    expect(pieceOffsetFromHandle(999, 40, 360, 60)).toBe(300);
    expect(pieceOffsetFromHandle(50, 40, 30, 60)).toBe(0);
    expect(pieceOffsetFromHandle(Number.NaN, 40, 360, 60)).toBe(0);
  });

  it('屏幕位移按舞台与原图宽度比例换算回原图像素', () => {
    // 舞台显示宽 360、原图宽 720：屏幕滑 90 等于原图滑 180（百分比同为 0.25）
    expect(screenOffsetToImagePx(90, 360, 720)).toBe(180);
    expect(screenOffsetToImagePx(-10, 360, 720)).toBe(0);
    expect(screenOffsetToImagePx(500, 360, 720)).toBe(720);
    expect(screenOffsetToImagePx(90, 0, 720)).toBe(0);
  });

  it('最右缺口受生成器右边界保护，拖到最右不再越过真实可达缺口', () => {
    // Tianai 默认底图 600、模板 110；生成上界不含 480，实际最大缺口左缘为 479
    expect(maxSliderPieceOffset(600, 110)).toBe(479);
    expect(maxSliderPieceOffset(0, 110)).toBe(0);
    expect(maxSliderPieceOffset(100, 120)).toBe(0);
  });

  it('满行程进度保留超过默认容差的右边界过冲，保证拖到最右必然失败', () => {
    const maxProgress = sliderVerifyMaxProgress(600, 110);
    const maxOffset = maxSliderPieceOffset(600, 110);
    const fullDragOffset = maxOffset / maxProgress;

    expect(maxProgress).toBeCloseTo(479 / 492, 10);
    expect(fullDragOffset).toBe(492);
    expect(fullDragOffset - maxOffset).toBe(13);
    expect(fullDragOffset - maxOffset).toBeGreaterThan(600 * 0.02);
  });
});

describe('buildCaptchaTrackData', () => {
  it('首点 DOWN x=0、末点 UP 为最终位移，使后端 last.x - first.x 等于最终位移', () => {
    const track = buildCaptchaTrackData(
      image,
      [
        { x: 30, t: 40 },
        { x: 90.5, t: 120 },
        { x: 150, t: 240 },
      ],
      1_700_000_000_000,
    );

    expect(track.bgImageWidth).toBe(360);
    expect(track.bgImageHeight).toBe(180);
    expect(track.templateImageWidth).toBe(60);
    expect(track.templateImageHeight).toBe(180);
    expect(track.startTime).toBe(1_700_000_000_000);
    expect(track.stopTime).toBe(1_700_000_000_240);
    expect(track.left).toBe(150);
    expect(track.top).toBe(0);

    const list = track.trackList;
    expect(list[0]).toEqual({ x: 0, y: 0, t: 0, type: 'DOWN' });
    expect(list[list.length - 1]).toEqual({ x: 150, y: 0, t: 240, type: 'UP' });
    expect(list.map((p) => p.type)).toEqual(['DOWN', 'MOVE', 'MOVE', 'MOVE', 'UP']);
    expect(list[list.length - 1].x - list[0].x).toBe(150);
  });

  it('单次拖动样本（无中间移动事件）也保证 trackList 非空且位移不丢', () => {
    const track = buildCaptchaTrackData(image, [{ x: 123.4, t: 80 }], 1000);

    expect(track.trackList).toHaveLength(3);
    expect(track.trackList[0].x).toBe(0);
    expect(track.trackList[track.trackList.length - 1].x).toBe(123.4);
    expect(track.left).toBe(123);
  });

  it('空样本时仍产出首尾两点不抛错', () => {
    const track = buildCaptchaTrackData(image, [], 5000);

    expect(track.trackList).toHaveLength(2);
    expect(track.trackList[0].type).toBe('DOWN');
    expect(track.trackList[1].type).toBe('UP');
    expect(track.stopTime).toBe(5000);
  });

  it('过滤非有限样本并保证轨迹时间戳单调不减', () => {
    const track = buildCaptchaTrackData(
      image,
      [
        { x: 40, t: 50 },
        { x: Number.NaN, t: 60 },
        { x: 80, t: -5 },
        { x: 90, t: 20 },
      ],
      100,
    );

    expect(track.trackList.map((p) => p.t)).toEqual([0, 50, 50, 50]);
    expect(track.trackList[track.trackList.length - 1].x).toBe(90);
  });

  it('与屏幕缩放换算组合后百分比与缺口位置百分比一致（后端默认容错 ±0.02）', () => {
    const stageWidth = 320;
    const naturalWidth = 720; // 后端原图宽度 720，前端缩放到 320 显示
    const notchX = 180; // 缺口在原图的 x（缺口百分比 0.25）
    const screenOffset = (notchX / naturalWidth) * stageWidth; // 用户屏幕上需滑 80px

    const imageX = screenOffsetToImagePx(screenOffset, stageWidth, naturalWidth);
    const track = buildCaptchaTrackData(
      { ...image, backgroundImageWidth: naturalWidth },
      [{ x: imageX, t: 200 }],
      10_000,
    );
    const calcPercentage =
      (track.trackList[track.trackList.length - 1].x - track.trackList[0].x) / track.bgImageWidth;

    expect(Math.abs(calcPercentage - 0.25)).toBeLessThanOrEqual(0.02);
  });
});
