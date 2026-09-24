<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { showFailToast } from 'vant'
import { submitSafetyNotice } from '@/api/safetyNotice'
import { getSignatureTemplate } from '@/api/setting'
import SignaturePad from '@/components/SignaturePad.vue'
import type { SignatureResult } from '@/types/signature'
import { getSignatures } from '@/api/profile'
import type { SavedSignature } from '@qianfo/shared'
import { sanitizeNoticeHtml } from '@/utils/sanitizeNoticeHtml'

const visible = defineModel<boolean>('visible', { required: true })
const signatureDialogVisible = shallowRef(false)
const signatureResult = shallowRef<SignatureResult | null>(null)
const submitting = shallowRef(false)
const defaultSignature = shallowRef<SavedSignature | null>(null)
const noticeContent = shallowRef('')
const noticeLoading = shallowRef(false)
const noticeError = shallowRef(false)
const safeNoticeHtml = computed(() => sanitizeNoticeHtml(noticeContent.value))
const hasNotice = computed(() => {
  const preview = document.createElement('div')
  preview.innerHTML = safeNoticeHtml.value
  return Boolean(preview.textContent?.trim())
})
const canSubmit = computed(
  () => Boolean(signatureResult.value?.svg) && hasNotice.value && !noticeLoading.value && !submitting.value,
)
const emit = defineEmits<{
  signed: []
}>()

function openSignature() {
  signatureDialogVisible.value = true
}

function onSignatureConfirmed(result: SignatureResult) {
  signatureResult.value = result
}

async function loadNotice() {
  noticeLoading.value = true
  noticeError.value = false
  noticeContent.value = ''
  try {
    noticeContent.value = (await getSignatureTemplate()).content || ''
  } catch {
    noticeError.value = true
  } finally {
    noticeLoading.value = false
  }
}

watch(
  visible,
  async (shown) => {
    if (!shown) return
    loadNotice()
    try {
      defaultSignature.value = (await getSignatures()).find((item) => item.isDefault) || null
    } catch {
      defaultSignature.value = null
    }
  },
  { immediate: true },
)

async function submitSignature(data: { signature?: string; signatureId?: number }) {
  if (!hasNotice.value || noticeLoading.value) {
    showFailToast('公告正文尚未加载，请重试')
    return
  }
  submitting.value = true
  try {
    await submitSafetyNotice({ content: safeNoticeHtml.value, ...data })
    emit('signed')
    visible.value = false
    signatureResult.value = null
  } finally {
    submitting.value = false
  }
}

async function onSubmit() {
  if (!signatureResult.value?.svg) {
    showFailToast('请完成手写签字')
    return
  }

  await submitSignature({ signature: signatureResult.value.svg })
}

async function quickSubmit() {
  if (!defaultSignature.value || !hasNotice.value || noticeLoading.value) return
  await submitSignature({ signatureId: defaultSignature.value.id })
}

function resetSignature() {
  signatureDialogVisible.value = false
  signatureResult.value = null
}
</script>

<template>
  <van-popup
    v-model:show="visible"
    position="bottom"
    round
    closeable
    :close-on-click-overlay="false"
    :style="{ height: '88%' }"
    @closed="resetSignature"
  >
    <div class="safety-dialog">
      <div class="safety-header">
        <h2>安全承诺及告知书</h2>
        <p>请认真阅读并完成签字后继续使用预约服务</p>
      </div>
      <div class="safety-content">
        <van-loading v-if="noticeLoading" class="notice-status" />
        <div v-else-if="noticeError || !hasNotice" class="notice-status">
          {{ noticeError ? '公告正文加载失败' : '公告正文暂未配置' }}
          <van-button size="small" type="primary" plain @click="loadNotice">重试</van-button>
        </div>
        <div v-else class="notice-html" v-html="safeNoticeHtml" />
      </div>
      <div class="safety-footer">
        <div class="signature-section">
          <div class="signature-label-row">
            <div class="signature-label">游客签字</div>
            <button type="button" class="signature-action" @click="openSignature">
              {{ signatureResult ? '点击修改' : '点击签字' }}
            </button>
          </div>
          <button v-if="signatureResult" type="button" class="signature-preview-button" @click="openSignature">
            <img :src="signatureResult.previewUrl" alt="游客手写签字" />
            <span>点击修改签字</span>
          </button>
        </div>
        <van-button block round type="primary" :loading="submitting" :disabled="!canSubmit" @click="onSubmit">
          同意并提交签字
        </van-button>
        <van-button
          v-if="defaultSignature"
          block
          round
          plain
          type="primary"
          class="quick-button"
          :loading="submitting"
          :disabled="!hasNotice || noticeLoading || submitting"
          @click="quickSubmit"
        >
          使用默认签名快捷签字
        </van-button>
      </div>
    </div>
  </van-popup>
  <SignaturePad
    v-model:visible="signatureDialogVisible"
    :initial-signature="signatureResult"
    @confirm="onSignatureConfirmed"
  />
</template>

<style scoped>
.safety-dialog {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
}

.safety-header {
  padding: 20px 20px 12px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
}

.safety-header h2 {
  margin: 0;
  font-size: 19px;
  color: #1f2329;
}

.safety-header p {
  margin: 8px 0 0;
  color: #969799;
  font-size: 13px;
}

.safety-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
  color: #323233;
  font-size: 14px;
  line-height: 1.75;
}

.notice-status {
  text-align: center;
  color: #969799;
}

.notice-html {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.notice-html :deep(p:first-child) {
  margin-top: 0;
}

.notice-html :deep(a) {
  color: var(--van-primary-color);
  overflow-wrap: anywhere;
}

.notice-html :deep(table) {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.notice-html :deep(th),
.notice-html :deep(td) {
  border: 1px solid #dcdee0;
  padding: 6px;
  overflow-wrap: anywhere;
}

.notice-html :deep(blockquote) {
  margin: 12px 0;
  padding-left: 12px;
  border-left: 3px solid #dcdee0;
}

.safety-footer {
  padding: 8px 16px calc(16px + env(safe-area-inset-bottom));
  border-top: 1px solid #f0f0f0;
  background: #fff;
}

.signature-section {
  padding: 8px 0 14px;
}
.quick-button {
  margin-top: 10px;
}

.signature-label {
  color: #323233;
  font-size: 14px;
}

.signature-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.signature-action {
  padding: 0;
  border: 0;
  color: var(--van-primary-color);
  background: transparent;
  font-size: 14px;
  cursor: pointer;
}

.signature-preview-button {
  position: relative;
  display: block;
  width: 100%;
  height: 110px;
  padding: 0;
  overflow: hidden;
  border: 1px solid #dcdee0;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
}

.signature-preview-button img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.signature-preview-button span {
  position: absolute;
  right: 8px;
  bottom: 6px;
  padding: 2px 6px;
  border-radius: 3px;
  color: #fff;
  background: rgb(0 0 0 / 55%);
  font-size: 12px;
}
</style>
