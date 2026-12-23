<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { sysMenuApi } from '@/api/sys-menu';
import type { MenuCreatePayload, MenuId, MenuItem, MenuType } from '@/types/api';
import { MENU_TYPE_LABELS } from '@/utils/menu-types';
import MenuIconPicker from '@/components/MenuIconPicker.vue';

const visible = defineModel<boolean>({
  required: true,
});

const emit = defineEmits<{
  created: [];
}>();

const DEFAULT_MENU_VISIBLE = 1 as const;
const DEFAULT_MENU_OPEN_STYLE = 0 as const;

type MenuForm = {
  menuType: MenuType | undefined;
  pid: MenuId;
  menuName: string;
  visible: 0 | 1 | undefined;
  path: string;
  component: string;
  perms: string;
  icon: string;
  sort: number;
  openStyle: 0 | 1 | undefined;
};

const formRef = ref<FormInstance>();
const submitting = ref(false);
const menuList = ref<MenuItem[]>([]);
const menuListLoading = ref(false);

const form = reactive<MenuForm>({
  pid: '0',
  menuName: '',
  menuType: undefined,
  path: '',
  component: '',
  perms: '',
  icon: '',
  sort: 0,
  visible: DEFAULT_MENU_VISIBLE,
  openStyle: DEFAULT_MENU_OPEN_STYLE,
});

interface ParentTreeNode {
  id: MenuId;
  menuName: string;
  disabled?: boolean;
  children?: ParentTreeNode[];
}

const allowedMenuTypes = computed<MenuType[]>(() => {
  if (form.pid === '0') {
    return ['M', 'C'];
  }

  const parent = menuList.value.find((menu) => menu.id === form.pid);

  if (!parent) {
    return ['M', 'C'];
  }

  if (parent.menuType === 'M') {
    return ['C'];
  }

  if (parent.menuType === 'C') {
    return ['F'];
  }

  return [];
});

const parentTreeData = computed(() => buildParentTree(menuList.value));

function buildParentTree(items: MenuItem[]): ParentTreeNode[] {
  interface BuildNode extends ParentTreeNode {
    pid: MenuId;
    menuType: MenuType;
    childNodes: BuildNode[];
  }

  const nodes = new Map<string, BuildNode>();

  for (const item of items) {
    nodes.set(item.id, {
      id: item.id,
      pid: item.pid,
      menuName: item.menuName,
      menuType: item.menuType,
      disabled: item.menuType === 'F',
      childNodes: [],
    });
  }

  const roots: BuildNode[] = [];

  for (const node of nodes.values()) {
    const parent = nodes.get(node.pid);

    if (parent) {
      parent.childNodes.push(node);
    } else {
      roots.push(node);
    }
  }

  function toTreeNode(node: BuildNode): ParentTreeNode {
    if (node.childNodes.length === 0) {
      return { id: node.id, menuName: node.menuName, disabled: node.disabled };
    }

    return {
      id: node.id,
      menuName: node.menuName,
      disabled: node.disabled,
      children: node.childNodes.map(toTreeNode),
    };
  }

  const root: ParentTreeNode = {
    id: '0',
    menuName: '根菜单',
    children: roots.map(toTreeNode),
  };

  return [root];
}

const rules = computed<FormRules<MenuForm>>(() => ({
  pid: [{ required: true, message: '请选择父菜单', trigger: 'change' }],
  menuName: [
    { required: true, message: '请输入菜单名称', trigger: 'blur' },
    { max: 50, message: '菜单名称长度不可超过 50 字符', trigger: 'blur' },
  ],
  menuType: [{ required: true, message: '请选择菜单类型', trigger: 'change' }],
  path: [{ max: 255, message: '路由地址长度不可超过 255 字符', trigger: 'blur' }],
  component: [{ max: 255, message: '组件路径长度不可超过 255 字符', trigger: 'blur' }],
  perms: [
    { required: true, message: '请输入权限标识', trigger: 'blur' },
    { max: 255, message: '权限标识长度不可超过 255 字符', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z][a-zA-Z0-9:_-]*$/,
      message: '权限标识格式错误',
      trigger: 'blur',
    },
  ],
  icon: [{ max: 50, message: '图标长度不可超过 50 字符', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  visible:
    form.menuType === 'M' || form.menuType === 'C'
      ? [{ required: true, message: '请选择可见性', trigger: 'change' }]
      : [],
  openStyle:
    form.menuType === 'C' ? [{ required: true, message: '请选择打开方式', trigger: 'change' }] : [],
}));

function resetForm() {
  form.pid = '0';
  form.menuName = '';
  form.menuType = undefined;
  form.path = '';
  form.component = '';
  form.perms = '';
  form.icon = '';
  form.sort = 0;
  form.visible = DEFAULT_MENU_VISIBLE;
  form.openStyle = DEFAULT_MENU_OPEN_STYLE;
  void nextTick(() => formRef.value?.clearValidate());
}

function buildPayload(): MenuCreatePayload {
  const { menuType } = form;
  const icon = form.icon.trim() || undefined;
  const common = {
    pid: form.pid,
    menuName: form.menuName.trim(),
    sort: form.sort,
  };

  if (menuType === 'M') {
    if (form.visible !== 0 && form.visible !== 1) {
      throw new Error('请选择可见性');
    }

    return {
      ...common,
      menuType,
      path: form.path.trim() || undefined,
      icon,
      visible: form.visible,
    };
  }

  if (menuType === 'C') {
    if (form.visible !== 0 && form.visible !== 1) {
      throw new Error('请选择可见性');
    }

    if (form.openStyle !== 0 && form.openStyle !== 1) {
      throw new Error('请选择打开方式');
    }

    return {
      ...common,
      menuType,
      path: form.path.trim() || undefined,
      component: form.openStyle === 1 ? undefined : form.component.trim() || undefined,
      icon,
      visible: form.visible,
      openStyle: form.openStyle,
    };
  }

  if (menuType === 'F') {
    return {
      ...common,
      menuType,
      perms: form.perms.trim(),
    };
  }

  throw new Error('请选择菜单类型');
}

function clearMenuFields() {
  if (form.menuType !== 'M' && form.menuType !== 'C') {
    form.path = '';
    form.visible = undefined;
  } else {
    form.visible = DEFAULT_MENU_VISIBLE;
  }

  if (form.menuType !== 'C') {
    form.component = '';
    form.openStyle = undefined;
  } else {
    form.openStyle = DEFAULT_MENU_OPEN_STYLE;
  }

  if (form.menuType !== 'F') {
    form.perms = '';
  } else {
    form.icon = '';
  }

  void formRef.value?.clearValidate(['path', 'component', 'perms', 'visible', 'openStyle']);
}

async function loadMenuList() {
  menuListLoading.value = true;

  try {
    menuList.value = await sysMenuApi.list();
  } catch (error) {
    menuList.value = [];
    ElMessage.error(error instanceof Error ? error.message : '菜单列表加载失败');
  } finally {
    menuListLoading.value = false;
  }
}

async function submitForm() {
  if (submitting.value) {
    return;
  }

  const valid = await formRef.value?.validate().catch(() => false);

  if (!valid) {
    return;
  }

  submitting.value = true;

  try {
    await sysMenuApi.add(buildPayload());
    emit('created');
    ElMessage.success('菜单添加成功');
    visible.value = false;
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '菜单添加失败');
  } finally {
    submitting.value = false;
  }
}

watch(
  () => form.pid,
  () => {
    const allowed = allowedMenuTypes.value;

    if (form.menuType && !allowed.includes(form.menuType)) {
      form.menuType = allowed.length === 1 ? allowed[0] : undefined;
    }
  },
);

watch(() => form.menuType, clearMenuFields);

// 外部菜单不使用组件路径，切换为外部时清掉残留值
watch(
  () => form.openStyle,
  (value) => {
    if (value === 1) {
      form.component = '';
    }
  },
);

watch(visible, (value) => {
  if (value) {
    void loadMenuList();
  } else {
    resetForm();
  }
});
</script>

<template>
  <el-drawer v-model="visible" title="添加菜单" size="560px">
    <el-form
      ref="formRef"
      class="menu-form"
      label-position="top"
      :model="form"
      :rules="rules"
      :validate-on-rule-change="false"
      @submit.prevent="submitForm"
    >
      <el-form-item label="父菜单" prop="pid">
        <el-tree-select
          v-model="form.pid"
          class="parent-select"
          :data="parentTreeData"
          :props="{ label: 'menuName', children: 'children', disabled: 'disabled' }"
          node-key="id"
          check-strictly
          :loading="menuListLoading"
        />
      </el-form-item>

      <el-form-item label="菜单类型" prop="menuType">
        <el-radio-group v-model="form.menuType">
          <el-radio-button v-for="menuType in allowedMenuTypes" :key="menuType" :value="menuType">
            {{ MENU_TYPE_LABELS[menuType] }}
          </el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="菜单名称" prop="menuName">
        <el-input
          v-model="form.menuName"
          maxlength="50"
          placeholder="请输入菜单名称"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item
        v-if="form.menuType === 'M' || form.menuType === 'C'"
        label="路由地址"
        prop="path"
      >
        <el-input
          v-model="form.path"
          maxlength="255"
          :placeholder="
            form.menuType === 'C' && form.openStyle === 1
              ? '请输入完整 URL，例如 https://example.com'
              : '选填，请输入路由地址'
          "
        />
      </el-form-item>

      <el-form-item v-if="form.menuType === 'C'" label="组件路径" prop="component">
        <el-input
          v-model="form.component"
          maxlength="255"
          :disabled="form.openStyle === 1"
          :placeholder="form.openStyle === 1 ? '外部菜单无需组件路径' : '选填，请输入组件路径'"
        />
      </el-form-item>

      <el-form-item v-if="form.menuType === 'F'" label="权限标识" prop="perms">
        <el-input
          v-model="form.perms"
          maxlength="255"
          placeholder="例如：sys:user:add"
          autocomplete="off"
        />
      </el-form-item>

      <el-form-item v-if="form.menuType !== 'F'" label="图标" prop="icon">
        <MenuIconPicker v-model="form.icon" />
      </el-form-item>

      <el-form-item label="排序" prop="sort">
        <el-input-number
          v-model="form.sort"
          class="sort-input"
          :min="0"
          :max="9999"
          :precision="0"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        v-if="form.menuType === 'M' || form.menuType === 'C'"
        label="可见性"
        prop="visible"
      >
        <el-radio-group v-model="form.visible">
          <el-radio-button :value="1">显示</el-radio-button>
          <el-radio-button :value="0">隐藏</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item v-if="form.menuType === 'C'" label="打开方式" prop="openStyle">
        <el-radio-group v-model="form.openStyle">
          <el-radio-button :value="0">内部</el-radio-button>
          <el-radio-button :value="1">外部</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <div class="form-actions">
        <button class="ghost-button" type="button" @click="visible = false">取消</button>
        <button class="primary-button" type="submit" :disabled="submitting">
          {{ submitting ? '正在提交' : '添加菜单' }}
        </button>
      </div>
    </el-form>
  </el-drawer>
</template>

<style scoped>
.menu-form {
  display: grid;
  gap: 4px;
}

.parent-select {
  width: 100%;
}

.sort-input {
  width: 100%;
}

.ghost-button,
.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  padding: 0 16px;
  border: 1px solid var(--ez-line);
  border-radius: 8px;
  color: var(--ez-ink-soft);
  background: var(--ez-surface);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.primary-button {
  color: #fff;
  border-color: var(--ez-primary);
  background: var(--ez-primary);
  font-weight: 650;
}

.ghost-button:hover {
  color: var(--ez-accent);
  border-color: var(--ez-accent-line);
  background: var(--ez-surface-hover);
}

.primary-button:hover:not(:disabled) {
  border-color: var(--ez-primary-dark);
  background: var(--ez-primary-dark);
}

.primary-button:disabled {
  opacity: 0.72;
  cursor: not-allowed;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 8px;
}

@media (max-width: 640px) {
  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions button {
    width: 100%;
  }
}
</style>
