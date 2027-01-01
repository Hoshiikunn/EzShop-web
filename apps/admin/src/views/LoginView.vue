<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Eye, EyeOff, LockKeyhole, UserRound } from '@lucide/vue';
import LoginShowcase from '@/components/LoginShowcase.vue';
import SliderCaptchaDialog from '@/components/SliderCaptchaDialog.vue';
import { ApiError } from '@/api/client';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const loginForm = reactive({
  username: '',
  password: '',
  captchaToken: '',
});

const formRef = ref<HTMLFormElement | null>(null);
const loading = ref(false);
const errorMessage = ref('');
const showPassword = ref(false);
const captchaVisible = ref(false);
const captchaError = ref('');

function handleLogin() {
  if (!formRef.value || loading.value || captchaVisible.value) {
    return;
  }

  if (!formRef.value.reportValidity()) {
    return;
  }

  errorMessage.value = '';
  loginForm.captchaToken = '';
  captchaError.value = '';
  captchaVisible.value = true;
}

async function onCaptchaVerified(token: string) {
  if (loading.value) {
    return;
  }

  loginForm.captchaToken = token;
  captchaError.value = '';
  captchaVisible.value = false;
  loading.value = true;
  errorMessage.value = '';

  try {
    await authStore.login({ ...loginForm });
    const redirect = route.query.redirect;
    await router.replace(typeof redirect === 'string' ? redirect : '/dashboard');
    ElMessage.success('登录成功');
  } catch (error) {
    if (error instanceof ApiError && error.code === 101006) {
      // 令牌在登录阶段校验失败后已被消费，回弹滑块显示 msg 并换新图
      captchaError.value = error.message;
      captchaVisible.value = true;
      return;
    }
    errorMessage.value = error instanceof Error ? error.message : '登录失败';
    // captchaToken 已被后端消费，下一次登录前必须重新滑块换票
    loginForm.captchaToken = '';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-showcase-side">
      <span class="watermark" aria-hidden="true">E</span>

      <header class="brand">
        <span class="brand-glyph">E</span>
        <span class="brand-text">
          <strong>EzShop 后台管理</strong>
          <span>简易商店 · 前端管理控制台</span>
        </span>
      </header>

      <LoginShowcase />

      <footer class="side-foot">
        <span>从登录到治理闭环</span>
        <span>EzShop · Admin Console</span>
      </footer>
    </section>

    <section class="login-form-side">
      <form ref="formRef" class="login-form" @submit.prevent="handleLogin">
        <h1 class="form-title">登录 EzShop</h1>
        <p class="form-subtitle">员工账号进入管理控制台</p>

        <div class="field">
          <label for="username">用户名</label>
          <div class="control">
            <UserRound :size="16" />
            <input
              id="username"
              v-model="loginForm.username"
              type="text"
              name="username"
              required
              autocomplete="username"
              maxlength="20"
              placeholder="请输入用户名"
            />
          </div>
        </div>

        <div class="field">
          <label for="password">密码</label>
          <div class="control">
            <LockKeyhole :size="16" />
            <input
              id="password"
              v-model="loginForm.password"
              :type="showPassword ? 'text' : 'password'"
              name="password"
              required
              autocomplete="current-password"
              maxlength="32"
              placeholder="请输入密码"
            />
            <button
              type="button"
              class="eye-button"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" :size="16" />
              <Eye v-else :size="16" />
            </button>
          </div>
        </div>

        <p v-if="errorMessage" class="form-error" role="alert">
          {{ errorMessage }}
        </p>

        <button class="submit-button" type="submit" :disabled="loading">
          {{ loading ? '正在登录' : '登录' }}
        </button>

        <p class="trust">JWT 会话 · 按钮级权限 · 操作日志</p>
      </form>
    </section>

    <SliderCaptchaDialog
      v-model="captchaVisible"
      :login-error="captchaError"
      @verified="onCaptchaVerified"
    />
  </main>
</template>

<style scoped>
.login-page {
  display: grid;
  grid-template-columns: minmax(0, 57fr) minmax(0, 43fr);
  min-height: 100vh;
  background: #f8faff;
  color: #26324d;
}

.login-showcase-side {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: clamp(20px, 3vw, 40px);
  background:
    radial-gradient(560px 320px at 18% 12%, rgba(142, 162, 255, 0.28), transparent 70%),
    radial-gradient(520px 300px at 88% 86%, rgba(94, 234, 212, 0.16), transparent 70%),
    linear-gradient(165deg, #1a2140, #232c5c 60%, #2b3a72);
  color: #ffffff;
  overflow: hidden;
}

.watermark {
  position: absolute;
  right: -30px;
  bottom: -70px;
  color: rgba(142, 162, 255, 0.07);
  font-size: 300px;
  font-weight: 900;
  line-height: 1;
  pointer-events: none;
  user-select: none;
}

.brand {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-glyph {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(135deg, #8ea2ff, #5eead4);
  color: #171d3a;
  font-size: 18px;
  font-weight: 900;
}

.brand-text {
  display: grid;
  gap: 3px;
}

.brand-text strong {
  font-size: 18px;
  font-weight: 700;
}

.brand-text span {
  color: rgba(230, 234, 255, 0.78);
  font-size: 12px;
}

.side-foot {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: rgba(230, 234, 255, 0.75);
  font-size: 12px;
}

.login-form-side {
  display: grid;
  align-content: center;
  justify-items: center;
  padding: clamp(24px, 4vw, 64px);
}

.login-form {
  display: grid;
  gap: 18px;
  width: min(420px, 100%);
}

.form-title {
  margin: 0;
  color: #26324d;
  font-size: 28px;
  font-weight: 700;
}

.form-subtitle {
  margin: -10px 0 6px;
  color: #55637f;
  font-size: 14px;
}

.field {
  display: grid;
  gap: 8px;
}

.field label {
  color: #55637f;
  font-size: 14px;
  font-weight: 500;
}

.control {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 46px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: #eef1f9;
  color: #55637f;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}

.control:focus-within {
  border-color: #8ea2ff;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(142, 162, 255, 0.22);
}

.control input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: #26324d;
  font-size: 14px;
}

.control input::placeholder {
  color: #55637f;
}

.eye-button {
  display: grid;
  place-items: center;
  padding: 4px;
  border: 0;
  background: transparent;
  color: #55637f;
  cursor: pointer;
  transition: color 0.2s ease;
}

.eye-button:hover {
  color: #26324d;
}

.eye-button:focus-visible,
.submit-button:focus-visible {
  outline: 2px solid #2b53c8;
  outline-offset: 2px;
}

.form-error {
  min-height: 18px;
  margin: -8px 0 0;
  color: #d92d20;
  font-size: 13px;
}

.submit-button {
  height: 46px;
  border: 0;
  border-radius: 10px;
  background: #2b53c8;
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.submit-button:hover:not(:disabled) {
  background: #3866f2;
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.trust {
  margin: 2px 0 0;
  color: #55637f;
  font-size: 12.5px;
  text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .control,
  .submit-button,
  .eye-button {
    transition: none;
  }
}

@media (max-width: 880px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-showcase-side {
    gap: 8px;
    padding: 20px 20px 24px;
  }

  .watermark {
    display: none;
  }

  .side-foot {
    display: none;
  }

  .login-form-side {
    align-content: start;
    padding: 28px 20px 44px;
  }
}
</style>
