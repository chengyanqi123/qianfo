<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import type { SignatureTemplateUpdateDTO } from '@qianfo/shared'
import { getBookingRules, getSignatureTemplate, setSignatureTemplate } from '@/api/setting'
import SafetyNoticeEditor from '@/components/SafetyNoticeEditor.vue'
import TitleWarp from '@/components/TitleWarp.vue'
import { sanitizeNoticeHtml } from '@/utils/sanitizeNoticeHtml'

const form = ref<SignatureTemplateUpdateDTO>({ startTime: '', endTime: '', advanceDays: 1, content: '' })
const loading = shallowRef(false)
const saving = shallowRef(false)
const loaded = shallowRef(false)
const loadError = shallowRef(false)

async function load() {
  loading.value = true
  loadError.value = false
  try {
    const template = await getSignatureTemplate()
    const rules =
      template.startTime && template.endTime && typeof template.advanceDays === 'number'
        ? { startTime: template.startTime, endTime: template.endTime, advanceDays: template.advanceDays }
        : await getBookingRules()
    form.value = { ...rules, content: sanitizeNoticeHtml(template.content || '') }
    loaded.value = true
  } catch {
    loaded.value = false
    loadError.value = true
  } finally {
    loading.value = false
  }
}

onMounted(load)

async function save() {
  const { startTime, endTime, advanceDays } = form.value
  if (!startTime || !endTime || startTime >= endTime) {
    ElMessage.error('结束时间必须晚于开始时间')
    return
  }
  if (!Number.isInteger(advanceDays) || advanceDays < 1 || advanceDays > 3650) {
    ElMessage.error('可预约天数必须在 1 至 3650 天之间')
    return
  }

  const content = sanitizeNoticeHtml(form.value.content)
  const preview = document.createElement('div')
  preview.innerHTML = content
  if (!preview.textContent?.trim()) {
    ElMessage.error('请填写公告正文')
    return
  }
  if (content.length > 50000) {
    ElMessage.error('公告正文不能超过 50000 字符')
    return
  }

  saving.value = true
  try {
    await setSignatureTemplate({ startTime, endTime, advanceDays, content })
    form.value.content = content
    ElMessage.success('系统设置已保存')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-loading="loading" class="settings-shell">
    <p v-if="loadError" class="load-error">
      系统设置加载失败 <el-button link type="primary" @click="load">重试</el-button>
    </p>
    <el-form label-width="120px" class="settings-form">
      <TitleWarp title="预约规则" class="rules-section">
        <el-form-item label="预约时间段">
          <el-time-picker v-model="form.startTime" format="HH:mm" value-format="HH:mm" placeholder="开始时间" />
          <span class="separator">至</span>
          <el-time-picker v-model="form.endTime" format="HH:mm" value-format="HH:mm" placeholder="结束时间" />
        </el-form-item>
        <el-form-item label="可预约时间跨度">
          <el-input-number v-model="form.advanceDays" :min="1" :max="3650" :step="1" step-strictly />
          <span class="unit">天（包含今天）</span>
        </el-form-item>
      </TitleWarp>
      <TitleWarp title="安全承诺及告知书正文" class="notice-section">
        <SafetyNoticeEditor v-if="loaded" v-model="form.content" />
      </TitleWarp>
      <el-button type="primary" class="save-button" :loading="saving" :disabled="!loaded" @click="save">
        保存系统设置
      </el-button>
    </el-form>
  </div>
</template>

<style scoped>
.settings-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.settings-form {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.rules-section {
  flex: none;
}

.separator {
  margin: 0 10px;
}

.unit,
.hint {
  color: var(--el-text-color-secondary);
}

.unit {
  margin-left: 10px;
}

.load-error {
  margin: 0 0 12px;
  color: var(--el-color-danger);
}

.notice-section {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  margin-top: 16px;
}

.save-button {
  flex: none;
  align-self: flex-start;
  margin-top: 16px;
}
</style>
