export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

const JPEG_QUALITIES = [0.92, 0.8, 0.68, 0.56, 0.44, 0.32, 0.2, 0.1];
const TARGET_EDGES = [256, 224, 192, 160, 128, 96, 64, 48, 32, 16];

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('头像处理失败，请重试'));
        }
      },
      'image/jpeg',
      quality,
    );
  });
}

function scaledCanvas(source: HTMLCanvasElement, edge: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = edge;
  canvas.height = edge;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('头像处理失败，请重试');
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, edge, edge);
  context.drawImage(source, 0, 0, edge, edge);

  return canvas;
}

/** 编码方形头像 JPG；超过上限时按画质与边长逐级压缩，不做放大 */
export async function encodeAvatarCanvas(
  source: HTMLCanvasElement,
  maxBytes = AVATAR_MAX_BYTES,
): Promise<Blob> {
  const initial = await canvasToBlob(source, JPEG_QUALITIES[0]);

  if (initial.size <= maxBytes) {
    return initial;
  }

  const edges = Array.from(new Set([source.width, ...TARGET_EDGES]))
    .filter((edge) => edge > 0 && edge <= source.width && edge <= source.height)
    .sort((left, right) => right - left);

  let lastBlob = initial;

  for (const edge of edges) {
    const canvas =
      edge === source.width && edge === source.height ? source : scaledCanvas(source, edge);

    const startQuality = edge === source.width && edge === source.height ? 1 : 0;

    for (const quality of JPEG_QUALITIES.slice(startQuality)) {
      const blob = await canvasToBlob(canvas, quality);
      lastBlob = blob;

      if (blob.size <= maxBytes) {
        return blob;
      }
    }
  }

  if (lastBlob.size > maxBytes) {
    throw new Error('头像压缩失败，请重试');
  }

  return lastBlob;
}
