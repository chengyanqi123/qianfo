<script setup lang="ts">
import '@wangeditor-next/editor/dist/css/style.css'
import { onBeforeUnmount, shallowRef } from 'vue'
import type { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor-next/editor'
import { Editor, Toolbar } from '@wangeditor-next/editor-for-vue'

const content = defineModel<string>({ required: true })
const editor = shallowRef<IDomEditor>()

const toolbarConfig: Partial<IToolbarConfig> = {
  toolbarKeys: [
    'headerSelect',
    'fontSize',
    '|',
    'bold',
    'italic',
    'underline',
    'through',
    'color',
    'bgColor',
    'clearStyle',
    '|',
    'bulletedList',
    'numberedList',
    'blockquote',
    'indent',
    'delIndent',
    '|',
    'justifyLeft',
    'justifyCenter',
    'justifyRight',
    'lineHeight',
    '|',
    'insertLink',
    'insertTable',
    'divider',
    '|',
    'undo',
    'redo',
  ],
}
const editorConfig: Partial<IEditorConfig> = {
  placeholder: '请输入公告正文…',
  autoFocus: false,
  scroll: true,
}

function onCreated(instance: IDomEditor) {
  editor.value = instance
}

onBeforeUnmount(() => {
  editor.value?.destroy()
})
</script>

<template>
  <div class="notice-editor">
    <Toolbar :editor="editor" :default-config="toolbarConfig" mode="default" class="toolbar" />
    <div class="editor-viewport">
      <Editor v-model="content" :default-config="editorConfig" mode="default" @onCreated="onCreated" />
    </div>
  </div>
</template>

<style scoped>
.notice-editor {
  --w-e-toolbar-bg-color: var(--el-bg-color);
  --w-e-toolbar-color: var(--el-text-color-primary);
  --w-e-toolbar-active-bg-color: var(--el-fill-color);
  --w-e-toolbar-active-color: var(--el-color-primary);
  --w-e-toolbar-border-color: var(--el-border-color);
  --w-e-textarea-bg-color: var(--el-bg-color);
  --w-e-textarea-color: var(--el-text-color-primary);
  --w-e-textarea-border-color: var(--el-border-color);

  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: visible;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  background: var(--el-bg-color);
  box-shadow: 0 2px 10px rgb(0 0 0 / 4%);
}

.toolbar {
  flex: none;
  border-bottom: 1px solid var(--el-border-color);
  border-radius: 8px 8px 0 0;
}

.editor-viewport {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-radius: 0 0 8px 8px;
}

:deep(.w-e-toolbar) {
  flex-wrap: wrap;
  border-radius: 8px 8px 0 0;
}

:deep(.w-e-text-container) {
  border-radius: 0 0 8px 8px;
}

:deep(.w-e-text-container .w-e-scroll) {
  overflow-y: auto;
  overscroll-behavior: contain;
}
</style>
