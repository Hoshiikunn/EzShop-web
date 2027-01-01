import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { ApiError } from '@/api/client';
import type { CaptchaChallenge } from '@/types/api';

const {
  authLoginMock,
  authLogoutMock,
  generateMock,
  checkMock,
  messageSuccessMock,
  routerReplaceMock,
  routeQuery,
} = vi.hoisted(() => ({
  authLoginMock: vi.fn(),
  authLogoutMock: vi.fn(),
  generateMock: vi.fn(),
  checkMock: vi.fn(),
  messageSuccessMock: vi.fn(),
  routerReplaceMock: vi.fn(),
  routeQuery: { redirect: undefined as string | undefined },
}));

vi.mock('vue-router', () => ({
  useRoute: () => ({ query: routeQuery }),
  useRouter: () => ({ replace: routerReplaceMock }),
}));

vi.mock('@/api/auth', () => ({
  authApi: {
    login: authLoginMock,
    logout: authLogoutMock,
    nav: vi.fn(),
  },
  captchaApi: {
    generate: generateMock,
    check: checkMock,
  },
}));

vi.mock('@/components/LoginShowcase.vue', () => ({
  default: { name: 'LoginShowcase', template: '<div class="showcase-stub" />' },
}));

vi.mock('element-plus', async (importOriginal) => {
  const actual = await importOriginal<typeof import('element-plus')>();
  return {
    ...actual,
    ElMessage: {
      ...actual.ElMessage,
      success: messageSuccessMock,
    },
  };
});

import LoginView from '@/views/LoginView.vue';

const challenge: CaptchaChallenge = {
  id: 'SLIDER_login',
  type: 'SLIDER',
  backgroundImage: 'data:image/jpeg;base64,bg',
  templateImage: 'data:image/png;base64,piece',
  backgroundImageWidth: 600,
  backgroundImageHeight: 360,
  templateImageWidth: 110,
  templateImageHeight: 360,
};

const wrappers: VueWrapper[] = [];

function pointer(type: string, clientX: number): MouseEvent {
  return new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX,
    button: 0,
  });
}

async function mountLoginView() {
  const wrapper = mount(LoginView, { attachTo: document.body });
  wrappers.push(wrapper);
  await flushPromises();
  return wrapper;
}

async function fillCredentials(wrapper: VueWrapper, password = 'secret123') {
  await wrapper.find('#username').setValue('admin');
  await wrapper.find('#password').setValue(password);
}

async function dragDialogHandle(wrapper: VueWrapper) {
  // 等异步 generate 完成渲染出 challenge 后再模拟拖拽（与真实用户看到图后再拖一致）
  await flushPromises();
  const handle = wrapper.find('.slider-handle');
  handle.element.dispatchEvent(pointer('pointerdown', 100));
  window.dispatchEvent(pointer('pointerup', 220));
  await flushPromises();
}

beforeEach(() => {
  setActivePinia(createPinia());
  localStorage.clear();
  routeQuery.redirect = undefined;
  authLoginMock.mockReset();
  authLogoutMock.mockReset();
  generateMock.mockReset().mockResolvedValue(challenge);
  checkMock.mockReset();
  messageSuccessMock.mockReset();
  routerReplaceMock.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  while (wrappers.length > 0) {
    wrappers.pop()?.unmount();
  }
  document.body.innerHTML = '';
});

describe('LoginView slider captcha flow', () => {
  it('提交表单先弹滑块不直接登录，滑块通过后带 captchaToken 调登录并跳仪表盘', async () => {
    generateMock.mockResolvedValueOnce(challenge);
    checkMock.mockResolvedValueOnce({ token: 'cap-token-1' });
    authLoginMock.mockResolvedValueOnce({
      token: 'jwt-1',
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    });

    const wrapper = await mountLoginView();
    await fillCredentials(wrapper);
    await wrapper.find('form.login-form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('.captcha-dialog').exists()).toBe(true);
    expect(generateMock).toHaveBeenCalledTimes(1);
    expect(authLoginMock).not.toHaveBeenCalled();

    await dragDialogHandle(wrapper);

    expect(checkMock).toHaveBeenCalledTimes(1);
    expect(authLoginMock).toHaveBeenCalledWith({
      username: 'admin',
      password: 'secret123',
      captchaToken: 'cap-token-1',
    });
    expect(wrapper.find('.captcha-dialog').exists()).toBe(false);
    expect(localStorage.getItem('ezshop.admin.token')).toBe('jwt-1');
    expect(routerReplaceMock).toHaveBeenCalledWith('/dashboard');
    expect(messageSuccessMock).toHaveBeenCalledWith('登录成功');
  });

  it('带合法 redirect query 时登录成功后跳转到目标地址', async () => {
    routeQuery.redirect = '/users';
    checkMock.mockResolvedValueOnce({ token: 'cap-token-redirect' });
    authLoginMock.mockResolvedValueOnce({
      token: 'jwt-redirect',
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    });

    const wrapper = await mountLoginView();
    await fillCredentials(wrapper);
    await wrapper.find('form.login-form').trigger('submit');
    await dragDialogHandle(wrapper);

    expect(routerReplaceMock).toHaveBeenCalledWith('/users');
  });

  it('密码错误导致登录失败时关闭弹窗直显 msg、作废 token，重试必须重新滑块换票', async () => {
    checkMock
      .mockResolvedValueOnce({ token: 'cap-token-used' })
      .mockResolvedValueOnce({ token: 'cap-token-fresh' });
    authLoginMock.mockRejectedValueOnce(new Error('用户名或密码错误')).mockResolvedValueOnce({
      token: 'jwt-retry',
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    });

    const wrapper = await mountLoginView();
    await fillCredentials(wrapper);

    await wrapper.find('form.login-form').trigger('submit');
    await dragDialogHandle(wrapper);

    expect(authLoginMock).toHaveBeenCalledTimes(1);
    expect(authLoginMock.mock.calls[0][0].captchaToken).toBe('cap-token-used');
    expect(wrapper.find('.captcha-dialog').exists()).toBe(false);
    expect(wrapper.find('.form-error').text()).toBe('用户名或密码错误');
    expect(messageSuccessMock).not.toHaveBeenCalled();
    expect(localStorage.getItem('ezshop.admin.token')).toBeNull();

    // 第二次点击登录必须重新 generate 拿新图、重新 check 换新 token，不能复用 cap-token-used
    await wrapper.find('form.login-form').trigger('submit');
    await flushPromises();
    expect(generateMock).toHaveBeenCalledTimes(2);
    await dragDialogHandle(wrapper);

    expect(authLoginMock).toHaveBeenCalledTimes(2);
    expect(authLoginMock.mock.calls[1][0].captchaToken).toBe('cap-token-fresh');
    expect(routerReplaceMock).toHaveBeenCalledWith('/dashboard');
  });

  it('登录阶段安全验证失败时回弹滑块、直显 msg 并自动换新图', async () => {
    generateMock
      .mockReset()
      .mockResolvedValueOnce(challenge)
      .mockResolvedValueOnce({ ...challenge, id: 'SLIDER_login_retry' });
    checkMock.mockResolvedValueOnce({ token: 'cap-token-login-fail' });
    authLoginMock.mockRejectedValueOnce(new ApiError(101006, '安全验证失败，请重新验证'));

    const wrapper = await mountLoginView();
    await fillCredentials(wrapper);
    await wrapper.find('form.login-form').trigger('submit');
    await dragDialogHandle(wrapper);

    expect(authLoginMock).toHaveBeenCalledTimes(1);
    expect(wrapper.find('.captcha-dialog').exists()).toBe(true);
    expect(generateMock).toHaveBeenCalledTimes(2);
    expect(wrapper.find('.captcha-status').text()).toBe('安全验证失败，请重新验证');
    expect(wrapper.find('.form-error').exists()).toBe(false);
  });

  it('表单原生校验不通过时不打开滑块、不请求验证码', async () => {
    const wrapper = await mountLoginView();
    const form = wrapper.find('form.login-form').element as HTMLFormElement;
    vi.spyOn(form, 'reportValidity').mockReturnValue(false);

    await wrapper.find('form.login-form').trigger('submit');
    await flushPromises();

    expect(generateMock).not.toHaveBeenCalled();
    expect(wrapper.find('.captcha-dialog').exists()).toBe(false);
    expect(authLoginMock).not.toHaveBeenCalled();
  });

  it('滑块 check 失败不触发登录，弹窗保持打开并自动换新图让用户重滑', async () => {
    generateMock
      .mockReset()
      .mockResolvedValueOnce(challenge)
      .mockResolvedValueOnce({ ...challenge, id: 'SLIDER_login_2' });
    checkMock.mockRejectedValueOnce(new Error('安全验证失败，请重新验证'));

    const wrapper = await mountLoginView();
    await fillCredentials(wrapper);
    await wrapper.find('form.login-form').trigger('submit');
    await dragDialogHandle(wrapper);

    expect(authLoginMock).not.toHaveBeenCalled();
    expect(wrapper.find('.captcha-dialog').exists()).toBe(true);
    expect(generateMock).toHaveBeenCalledTimes(2);
    expect(wrapper.find('.captcha-status').text()).toBe('安全验证失败，请重新验证');
    expect(wrapper.find('.form-error').exists()).toBe(false);
  });
});
