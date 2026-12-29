export {};

declare module 'vue' {
  type Hooks = App.AppInstance & Page.PageInstance;
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- uni-app 官方页面钩子 augmentation 形状
  interface ComponentCustomOptions extends Hooks {}
}
