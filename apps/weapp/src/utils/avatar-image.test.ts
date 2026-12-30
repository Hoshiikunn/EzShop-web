import {
  AVATAR_MAX_EDGE,
  centerSquare,
  prepareAvatarUpload,
  targetEdge,
} from '@/utils/avatar-image';

describe('centerSquare / targetEdge', () => {
  it('中心方裁取短边居中', () => {
    expect(centerSquare(4000, 3000)).toEqual({ sx: 500, sy: 0, side: 3000 });
    expect(centerSquare(3000, 4000)).toEqual({ sx: 0, sy: 500, side: 3000 });
    expect(centerSquare(800, 800)).toEqual({ sx: 0, sy: 0, side: 800 });
  });

  it('边长上限 1024', () => {
    expect(targetEdge(3000)).toBe(AVATAR_MAX_EDGE);
    expect(targetEdge(512)).toBe(512);
  });
});

function stubImageEnv(options: {
  crop?: 'ok' | 'cancel' | 'unsupported';
  width: number;
  height: number;
  size: number | null;
}) {
  const calls = { draw: 0, toFile: 0 };
  vi.stubGlobal('uni', {
    getImageInfo: (o: UniApp.GetImageInfoOptions) =>
      o.success?.({ width: options.width, height: options.height, path: 'x', type: 'png' }),
    getFileInfo: (o: UniApp.GetFileInfoOptions) =>
      options.size === null
        ? o.fail?.({ errMsg: 'getFileInfo:fail' })
        : o.success?.({ size: options.size, digest: 'x', errMsg: 'getFileInfo:ok' }),
    createCanvasContext: () => ({
      drawImage: () => undefined,
      draw: (_reserve: boolean, cb: () => void) => {
        calls.draw += 1;
        cb();
      },
    }),
    canvasToTempFilePath: (o: UniApp.CanvasToTempFilePathOptions) => {
      calls.toFile += 1;
      o.success?.({ tempFilePath: '/tmp/out.jpg' });
    },
  });
  const wx =
    options.crop === 'unsupported'
      ? undefined
      : {
          cropImage: (o: {
            success: (r: { tempFilePath: string }) => void;
            fail: (e: { errMsg: string }) => void;
          }) =>
            options.crop === 'cancel'
              ? o.fail({ errMsg: 'cropImage:fail cancel' })
              : o.success({ tempFilePath: '/tmp/cropped.png' }),
        };
  vi.stubGlobal('wx', wx);
  return calls;
}

const canvasOpts = {
  canvasId: 'avatar-canvas',
  resizeCanvas: async () => undefined,
};

describe('prepareAvatarUpload', () => {
  it('原生裁剪成功且边长体积合规直接复用', async () => {
    const calls = stubImageEnv({ crop: 'ok', width: 512, height: 512, size: 100_000 });
    const out = await prepareAvatarUpload('/tmp/in.png', canvasOpts);
    expect(out).toBe('/tmp/cropped.png');
    expect(calls.draw).toBe(0);
  });

  it('用户取消裁剪返回 null 不上传', async () => {
    stubImageEnv({ crop: 'cancel', width: 512, height: 512, size: 100_000 });
    expect(await prepareAvatarUpload('/tmp/in.png', canvasOpts)).toBeNull();
  });

  it('超大图走 canvas 方裁缩放压缩', async () => {
    const calls = stubImageEnv({ crop: 'ok', width: 4000, height: 3000, size: 5_000_000 });
    const out = await prepareAvatarUpload('/tmp/in.png', canvasOpts);
    expect(out).toBe('/tmp/out.jpg');
    expect(calls.draw).toBe(1);
    expect(calls.toFile).toBe(1);
  });

  it('环境不支持原生裁剪时 canvas 中心方裁兜底', async () => {
    const calls = stubImageEnv({ crop: 'unsupported', width: 800, height: 600, size: 100_000 });
    const out = await prepareAvatarUpload('/tmp/in.png', canvasOpts);
    expect(out).toBe('/tmp/out.jpg');
    expect(calls.draw).toBe(1);
  });
});
