<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { showConfirmDialog, showSuccessToast } from 'vant'
import type { SavedSignature } from '@qianfo/shared'
import { addSignature, deleteSignature, getSignatures, setDefaultSignature } from '@/api/profile'
import SignaturePad from '@/components/SignaturePad.vue'
import SignatureList from '@/components/profile/SignatureList.vue'
import type { SignatureResult } from '@/types/signature'

const items = ref<SavedSignature[]>([])
const drawing = ref(false)
const busy = ref(false)

async function load() {
  items.value = await getSignatures()
}
onMounted(() => {
  load().catch(() => {})
})

async function save(result: SignatureResult) {
  busy.value = true
  try {
    await addSignature({ name: `签名 ${items.value.length + 1}`, signature: result.svg })
    await load()
    showSuccessToast('签名已保存')
  } finally {
    busy.value = false
  }
}

async function makeDefault(id: number) {
  busy.value = true
  try {
    await setDefaultSignature(id)
    await load()
    showSuccessToast('已设为默认签名')
  } finally {
    busy.value = false
  }
}

async function remove(id: number) {
  try {
    await showConfirmDialog({ title: '删除签名', message: '确认删除这个签名吗？' })
  } catch {
    return
  }
  busy.value = true
  try {
    await deleteSignature(id)
    await load()
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="manage-page">
    <van-nav-bar title="签名管理" left-arrow fixed placeholder @click-left="$router.back()" />
    <SignatureList :items="items" :busy="busy" @set-default="makeDefault" @remove="remove" />
    <div class="add-button">
      <van-button block round type="primary" :disabled="busy" @click="drawing = true">新增签名</van-button>
    </div>
    <SignaturePad v-model:visible="drawing" @confirm="save" />
  </div>
</template>

<style scoped>
.manage-page {
  padding-bottom: 130px;
}
.add-button {
  position: fixed;
  bottom: 50px;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: #f7f8fa;
}
</style>
