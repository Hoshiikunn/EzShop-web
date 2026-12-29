/** 静默拿微信登录 code：无弹窗，供手动登录与 401 静默重登共用 */
export function wxLoginCode(): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (res) =>
        res.code ? resolve(res.code) : reject(new Error('微信登录凭证获取失败，请重试')),
      fail: () => reject(new Error('微信登录凭证获取失败，请重试')),
    });
  });
}
