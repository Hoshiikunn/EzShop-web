import { encodeAvatarCanvas } from '@/utils/avatar-image';

afterEach(() => {
  vi.restoreAllMocks();
});

type ToBlobCallback = (blob: Blob | null) => void;

function stubCanvas(options: {
  width?: number;
  height?: number;
  blobSizes?: (quality: number) => number;
}) {
  const qualities: number[] = [];

  const canvas = {
    width: options.width ?? 256,
    height: options.height ?? 256,
    toBlob: (callback: ToBlobCallback, _type: string, quality?: number) => {
      const nextQuality = quality ?? 0.92;
      qualities.push(nextQuality);
      callback(
        new Blob([new Uint8Array(options.blobSizes?.(nextQuality) ?? 0)], {
          type: 'image/jpeg',
        }),
      );
    },
  } as unknown as HTMLCanvasElement;

  return { canvas, qualities };
}

describe('encodeAvatarCanvas', () => {
  it('首次编码不超限时只编码一次', async () => {
    const { canvas, qualities } = stubCanvas({ blobSizes: () => 8 });
    const blob = await encodeAvatarCanvas(canvas, 16);

    expect(blob.type).toBe('image/jpeg');
    expect(blob.size).toBe(8);
    expect(qualities).toEqual([0.92]);
  });

  it('首次编码超限时先降低画质', async () => {
    const { canvas, qualities } = stubCanvas({
      blobSizes: (quality) => (quality === 0.92 ? 32 : 8),
    });
    const blob = await encodeAvatarCanvas(canvas, 16);

    expect(blob.size).toBe(8);
    expect(qualities).toEqual([0.92, 0.8]);
  });

  it('画质压缩仍超限时缩放边长继续压缩', async () => {
    const { canvas } = stubCanvas({ blobSizes: () => 128 });
    const scaleEdges: number[] = [];
    const createElement = vi.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName !== 'canvas') {
        return document.createElement(tagName);
      }

      const scaled = {
        width: 0,
        height: 0,
        getContext: () => ({ drawImage: () => undefined, fillRect: () => undefined }),
        toBlob: (callback: ToBlobCallback) => {
          scaleEdges.push(scaled.width);
          callback(new Blob([new Uint8Array(8)], { type: 'image/jpeg' }));
        },
      } as unknown as HTMLCanvasElement;

      return scaled;
    });

    const blob = await encodeAvatarCanvas(canvas, 16);

    expect(createElement).toHaveBeenCalledWith('canvas');
    expect(blob.size).toBe(8);
    expect(scaleEdges).toEqual([224]);
  });

  it('压缩到最终档仍超限时不再返回超限产物', async () => {
    const { canvas } = stubCanvas({ blobSizes: () => 128 });
    vi.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName !== 'canvas') {
        return document.createElement(tagName);
      }

      return {
        width: 0,
        height: 0,
        getContext: () => ({ drawImage: () => undefined, fillRect: () => undefined }),
        toBlob: (callback: ToBlobCallback) => {
          callback(new Blob([new Uint8Array(128)], { type: 'image/jpeg' }));
        },
      } as unknown as HTMLCanvasElement;
    });

    await expect(encodeAvatarCanvas(canvas, 16)).rejects.toThrow('头像压缩失败，请重试');
  });
});
