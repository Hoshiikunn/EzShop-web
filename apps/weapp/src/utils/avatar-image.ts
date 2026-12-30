/** 头像上传前处理：mp 原生交互裁剪（wx.cropImage 1:1），H5/不支持时 canvas 中心方裁；超边长缩放压缩 */
export const AVATAR_MAX_EDGE = 1024;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export interface SquareRect {
  sx: number;
  sy: number;
  side: number;
}

export function centerSquare(width: number, height: number): SquareRect {
  const side = Math.min(width, height);
  return {
    sx: Math.floor((width - side) / 2),
    sy: Math.floor((height - side) / 2),
    side,
  };
}

export function targetEdge(side: number): number {
  return Math.min(side, AVATAR_MAX_EDGE);
}

interface CropOutcome {
  supported: boolean;
  cancel: boolean;
  path?: string;
}

/** mp 原生裁剪；用户取消返回 cancel，环境不支持返回 supported=false 交 canvas 兜底 */
export function cropNative(filePath: string): Promise<CropOutcome> {
  return new Promise((resolve) => {
    // #ifndef H5
    const wxApi = (globalThis as { wx?: { cropImage?: (options: object) => void } }).wx;
    if (!wxApi?.cropImage) {
      resolve({ supported: false, cancel: false });
      return;
    }
    wxApi.cropImage({
      src: filePath,
      cropRatio: '1:1',
      success: (res: { tempFilePath: string }) =>
        resolve({ supported: true, cancel: false, path: res.tempFilePath }),
      fail: (error: { errMsg?: string }) =>
        resolve({
          supported: true,
          cancel: /cancel/i.test(error?.errMsg ?? ''),
        }),
    });
    return;
    // #endif
    resolve({ supported: false, cancel: false });
  });
}

function imageSize(filePath: string): Promise<number | null> {
  return new Promise((resolve) => {
    uni.getFileInfo({
      filePath,
      success: (res) => resolve(res.size ?? null),
      fail: () => resolve(null),
    });
  });
}

function imageInfo(filePath: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    uni.getImageInfo({
      src: filePath,
      success: (res) => resolve({ width: res.width, height: res.height }),
      fail: () => reject(new Error('图片信息读取失败，请换一张试试')),
    });
  });
}

export interface CanvasRenderOptions {
  canvasId: string;
  src: string;
  rect: SquareRect;
  edge: number;
  instance?: unknown;
  resizeCanvas: (px: number) => Promise<void>;
}

/** canvas 中心方裁 + 缩放 + jpg 压缩，返回临时文件路径 */
export async function renderAvatarCanvas(options: CanvasRenderOptions): Promise<string> {
  const { canvasId, src, rect, edge, instance, resizeCanvas } = options;
  await resizeCanvas(edge);
  const ctx = uni.createCanvasContext(canvasId, instance as never);
  ctx.drawImage(src, rect.sx, rect.sy, rect.side, rect.side, 0, 0, edge, edge);
  await new Promise<void>((resolve) => ctx.draw(false, () => resolve()));
  return new Promise((resolve, reject) => {
    uni.canvasToTempFilePath(
      {
        canvasId,
        fileType: 'jpg',
        quality: 0.85,
        success: (res) => resolve(res.tempFilePath),
        fail: () => reject(new Error('头像处理失败，请换一张试试')),
      },
      instance as never,
    );
  });
}

/** 返回可上传路径；用户取消裁剪返回 null */
export async function prepareAvatarUpload(
  filePath: string,
  options: Omit<CanvasRenderOptions, 'src' | 'rect' | 'edge'>,
): Promise<string | null> {
  const cropped = await cropNative(filePath);
  if (cropped.cancel) {
    return null;
  }

  const src = cropped.path ?? filePath;
  const info = await imageInfo(src);
  const rect = centerSquare(info.width, info.height);
  const edge = targetEdge(rect.side);
  const size = await imageSize(src);

  if (cropped.path && edge === rect.side && size !== null && size <= AVATAR_MAX_BYTES) {
    return src;
  }

  return renderAvatarCanvas({ ...options, src, rect, edge });
}
