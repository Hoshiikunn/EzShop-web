import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import type { CaptchaChallenge } from '@/types/api';

const { generateMock, checkMock } = vi.hoisted(() => ({
  generateMock: vi.fn(),
  checkMock: vi.fn(),
}));

vi.mock('@/api/auth', () => ({
  captchaApi: {
    generate: generateMock,
    check: checkMock,
  },
}));

import SliderCaptchaDialog from '@/components/SliderCaptchaDialog.vue';

function makeChallenge(id: string): CaptchaChallenge {
  return {
    id,
    type: 'SLIDER',
    backgroundImage: `data:image/jpeg;base64,bg-${id}`,
    templateImage: `data:image/png;base64,piece-${id}`,
    backgroundImageWidth: 600,
    backgroundImageHeight: 360,
    templateImageWidth: 110,
    templateImageHeight: 360,
  };
}

function pointer(type: string, clientX: number, button = 0): MouseEvent {
  return new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX,
    button,
  });
}

const wrappers: VueWrapper[] = [];

async function mountOpenDialog() {
  const wrapper = mount(SliderCaptchaDialog, {
    props: { modelValue: true },
    attachTo: document.body,
  });
  wrappers.push(wrapper);
  await flushPromises();
  return wrapper;
}

async function dragHandle(wrapper: VueWrapper, dxHandlePx: number, startClientX = 100) {
  const handle = wrapper.find('.slider-handle');
  handle.element.dispatchEvent(pointer('pointerdown', startClientX, 0));
  window.dispatchEvent(pointer('pointermove', startClientX + dxHandlePx * 0.5, 0));
  window.dispatchEvent(pointer('pointerup', startClientX + dxHandlePx, 0));
  await flushPromises();
}

beforeEach(() => {
  generateMock.mockReset();
  checkMock.mockReset();
  generateMock.mockResolvedValue(makeChallenge('SLIDER_init'));
});

afterEach(() => {
  while (wrappers.length > 0) {
    wrappers.pop()?.unmount();
  }
  document.body.innerHTML = '';
});

describe('SliderCaptchaDialog', () => {
  it('打开时拉取新图并按原图比例渲染，移动块 top 固定为 0 不额外加垂直偏移', async () => {
    const wrapper = await mountOpenDialog();

    expect(generateMock).toHaveBeenCalledTimes(1);
    expect(wrapper.find('.puzzle-bg').attributes('src')).toBe(
      'data:image/jpeg;base64,bg-SLIDER_init',
    );
    const piece = wrapper.find('.puzzle-piece');
    expect(piece.exists()).toBe(true);
    expect(piece.attributes('src')).toBe('data:image/png;base64,piece-SLIDER_init');
    expect((piece.element as HTMLElement).style.top).toBe('0px');
    expect(parseFloat((piece.element as HTMLElement).style.width)).toBeCloseTo(
      (110 / 600) * 100,
      5,
    );
    expect((wrapper.find('.puzzle-stage').element as HTMLElement).style.aspectRatio).toBe(
      '600 / 360',
    );
  });

  it('拖动松手后按原图像素提交轨迹（原图宽 600、屏幕宽兜底 320、拼图宽 110）并 emit verified', async () => {
    checkMock.mockResolvedValue({ token: 'token-ok-1' });
    const wrapper = await mountOpenDialog();

    // 无布局环境 stageWidth 兜底 320、handleTravel = 320 - 40 = 280；
    // 拖动手柄 140px 即 progress=0.5；按最大缺口进度映射后位移为 246 原图像素
    await dragHandle(wrapper, 140);

    expect(checkMock).toHaveBeenCalledTimes(1);
    const payload = checkMock.mock.calls[0][0];
    expect(payload.id).toBe('SLIDER_init');
    expect(payload.data.bgImageWidth).toBe(600);
    expect(payload.data.bgImageHeight).toBe(360);
    expect(payload.data.trackList.length).toBeGreaterThanOrEqual(2);

    const list = payload.data.trackList;
    expect(list[0].x).toBe(0);
    expect(list[list.length - 1].x).toBeCloseTo(246, 5);
    expect(payload.data.left).toBe(246);

    expect(wrapper.emitted('verified')).toEqual([['token-ok-1']]);
  });

  it('拖到最右提交超过右边界容差的过冲位置', async () => {
    checkMock.mockResolvedValue({ token: 'token-right' });
    const wrapper = await mountOpenDialog();

    await dragHandle(wrapper, 999);

    const list = checkMock.mock.calls[0][0].data.trackList;
    expect(list[list.length - 1].x).toBeCloseTo(492, 5);
    expect(wrapper.emitted('verified')).toEqual([['token-right']]);
  });

  it('零位移松手不调用 check，避免空耗一次性 challenge', async () => {
    const wrapper = await mountOpenDialog();

    await dragHandle(wrapper, 0);

    expect(checkMock).not.toHaveBeenCalled();
    expect(wrapper.emitted('verified')).toBeUndefined();
  });

  it('拖拽滑块后在弹窗外松开不触发遮罩关闭', async () => {
    const wrapper = await mountOpenDialog();
    const handle = wrapper.find('.slider-handle');

    handle.element.dispatchEvent(pointer('pointerdown', 100));
    window.dispatchEvent(pointer('pointermove', 500));
    window.dispatchEvent(pointer('pointerup', 500));

    // 浏览器在按下/松开目标不同时会向共同祖先派发 click；这里模拟其命中遮罩。
    await wrapper.find('.captcha-overlay').trigger('click');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.find('.captcha-dialog').exists()).toBe(true);
  });

  it('直接按下遮罩时请求关闭弹窗', async () => {
    const wrapper = await mountOpenDialog();

    await wrapper.find('.captcha-overlay').trigger('pointerdown');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false]);
  });

  it('check 失败（challenge id 已被消费）显示后端 msg 并自动拉新图、手柄归零且不复用旧 id', async () => {
    generateMock
      .mockReset()
      .mockResolvedValueOnce(makeChallenge('SLIDER_old'))
      .mockResolvedValueOnce(makeChallenge('SLIDER_fresh'));
    checkMock.mockRejectedValue(new Error('安全验证失败，请重新验证'));

    const wrapper = await mountOpenDialog();
    await dragHandle(wrapper, 120);

    expect(checkMock).toHaveBeenCalledTimes(1);
    expect(checkMock.mock.calls[0][0].id).toBe('SLIDER_old');
    expect(generateMock).toHaveBeenCalledTimes(2);
    expect(wrapper.find('.puzzle-bg').attributes('src')).toContain('SLIDER_fresh');
    expect(wrapper.find('.captcha-status').text()).toBe('安全验证失败，请重新验证');
    expect(wrapper.find('.captcha-status').classes()).toContain('is-error');
    expect(wrapper.find('.slider-handle').attributes('aria-valuenow')).toBe('0');
    expect(wrapper.emitted('verified')).toBeUndefined();

    // 用户开始新一轮拖动时，旧的失败提示即时清掉
    const handle = wrapper.find('.slider-handle');
    handle.element.dispatchEvent(pointer('pointerdown', 100, 0));
    window.dispatchEvent(pointer('pointermove', 130, 0));
    await flushPromises();
    expect(wrapper.find('.captcha-status').text()).toBe('');
    window.dispatchEvent(pointer('pointercancel', 130, 0));
  });

  it('generate 失败时直显 msg 并提供重新加载按钮，重试成功后清除错误', async () => {
    generateMock
      .mockReset()
      .mockRejectedValueOnce(new Error('验证码生成失败，请稍后重试'))
      .mockResolvedValueOnce(makeChallenge('SLIDER_retry'));

    const wrapper = await mountOpenDialog();
    expect(wrapper.find('.captcha-status').text()).toBe('验证码生成失败，请稍后重试');
    expect(wrapper.find('.retry-button').exists()).toBe(true);

    await wrapper.find('.retry-button').trigger('click');
    await flushPromises();

    expect(generateMock).toHaveBeenCalledTimes(2);
    expect(wrapper.find('.puzzle-bg').attributes('src')).toContain('SLIDER_retry');
    expect(wrapper.find('.captcha-status').text()).toBe('');
  });

  it('关闭后立刻重开时，上一轮迟到的 generate 响应不得覆盖新一轮图', async () => {
    let resolveFirst!: (value: CaptchaChallenge) => void;
    let resolveSecond!: (value: CaptchaChallenge) => void;
    generateMock
      .mockReset()
      .mockImplementationOnce(
        () =>
          new Promise<CaptchaChallenge>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<CaptchaChallenge>((resolve) => {
            resolveSecond = resolve;
          }),
      );

    const wrapper = await mountOpenDialog();
    await wrapper.setProps({ modelValue: false });
    await wrapper.setProps({ modelValue: true });

    resolveSecond(makeChallenge('SLIDER_second'));
    await flushPromises();
    resolveFirst(makeChallenge('SLIDER_first_late'));
    await flushPromises();

    expect(wrapper.find('.puzzle-bg').attributes('src')).toContain('SLIDER_second');
  });

  it('弹窗关闭后迟到的 check 成功响应被忽略、不触发登录', async () => {
    let resolveCheck!: (value: { token: string }) => void;
    checkMock.mockImplementation(
      () =>
        new Promise<{ token: string }>((resolve) => {
          resolveCheck = resolve;
        }),
    );

    const wrapper = await mountOpenDialog();
    await dragHandle(wrapper, 100);
    expect(checkMock).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ modelValue: false });
    resolveCheck({ token: 'late-token' });
    await flushPromises();

    expect(wrapper.emitted('verified')).toBeUndefined();
  });

  it('键盘方向键可移动滑块、Enter 确认提交、Escape 请求关闭弹窗', async () => {
    checkMock.mockResolvedValue({ token: 'kbd-token' });
    const wrapper = await mountOpenDialog();
    const handle = wrapper.find('.slider-handle');

    await handle.trigger('keydown', { key: 'ArrowRight' });
    expect(handle.attributes('aria-valuenow')).toBe('8');

    await handle.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(checkMock).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('verified')).toEqual([['kbd-token']]);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false]);
  });
});
