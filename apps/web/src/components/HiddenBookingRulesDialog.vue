<script setup lang="ts">
import type { BookingRules, HiddenBookingRules } from '@qianfo/shared'
import { ElMessage } from 'element-plus'
import { ref, shallowRef } from 'vue'
import { getBookingRules, setBookingRules } from '@/api/setting'

const visible = defineModel<boolean>({ required: true })
const form = ref<Partial<BookingRules> & HiddenBookingRules>()
const loading = shallowRef(false)
const saving = shallowRef(false)

const startTimes = Array.from({ length: 24 * 60 }, (_, minute) => {
  const hours = String(Math.floor(minute / 60)).padStart(2, '0')
  const minutes = String(minute % 60).padStart(2, '0')
  const time = `${hours}:${minutes}`
  return { label: time, value: time }
})
const endTimes = [...startTimes, { label: '24:00', value: '24:00' }]

async function load() {
  if (loading.value) return
  form.value = undefined
  loading.value = true
  try {
    const rules = await getBookingRules()
    form.value = {
      startTime: rules.startTime,
      endTime: rules.endTime,
      advanceDays: rules.advanceDays,
      hiddenEnabled: rules.hiddenEnabled ?? false,
      hiddenStartTime: rules.hiddenStartTime ?? '',
      hiddenEndTime: rules.hiddenEndTime ?? '',
    }
  } catch {
    /* 请求拦截器统一提示。 */
  } finally {
    loading.value = false
  }
}

async function save() {
  if (!form.value || saving.value) return
  if (!form.value.hiddenStartTime || !form.value.hiddenEndTime) {
    ElMessage.warning('请选择开始时间和结束时间')
    return
  }

  saving.value = true
  try {
    await setBookingRules({ ...form.value })
    ElMessage.success('设置已保存')
    visible.value = false
  } catch {
    /* 请求拦截器统一提示。 */
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="隐藏时段设置"
    width="min(420px, 90vw)"
    align-center
    destroy-on-close
    :close-on-click-modal="!saving"
    :close-on-press-escape="!saving"
    :show-close="!saving"
    @open="load"
  >
    <el-form v-if="form" label-width="90px" :disabled="saving" @submit.prevent="save">
      <el-form-item label="是否启用">
        <el-switch v-model="form.hiddenEnabled" />
      </el-form-item>
      <el-form-item label="开始时间">
        <el-select-v2 v-model="form.hiddenStartTime" :options="startTimes" placeholder="HH:mm" filterable />
      </el-form-item>
      <el-form-item label="结束时间">
        <el-select-v2 v-model="form.hiddenEndTime" :options="endTimes" placeholder="HH:mm" filterable />
      </el-form-item>
    </el-form>
    <p v-else-if="loading" role="status">正在加载设置…</p>
    <p v-else>设置加载失败 <el-button link type="primary" @click="load">重试</el-button></p>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="!form" :loading="saving" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>
