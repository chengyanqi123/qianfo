<script setup lang="ts">
import { ref } from 'vue'

const visible = defineModel<boolean>('visible', { required: true })
defineProps<{ busy: boolean }>()
const emit = defineEmits<{ submit: [person: { name: string; idCard: string; phone: string }] }>()
const person = ref({ name: '', idCard: '', phone: '' })

function submit() {
  emit('submit', { ...person.value })
}
function reset() {
  person.value = { name: '', idCard: '', phone: '' }
}
defineExpose({ reset })
</script>

<template>
  <van-popup v-model:show="visible" position="bottom" round>
    <van-nav-bar title="新增预约人" />
    <van-form @submit="submit">
      <van-field
        v-model="person.name"
        name="name"
        label="姓名"
        maxlength="64"
        :rules="[{ required: true, message: '请填写姓名' }]"
      />
      <van-field
        v-model="person.idCard"
        name="idCard"
        label="身份证号"
        maxlength="18"
        :rules="[{ required: true, pattern: /^\d{17}[\dXx]$/, message: '请填写正确的18位身份证号' }]"
      />
      <van-field
        v-model="person.phone"
        name="phone"
        label="联系电话"
        type="tel"
        :rules="[{ required: true, pattern: /^1[3-9]\d{9}$/, message: '请填写正确的联系电话' }]"
      />
      <div class="form-actions">
        <van-button block round type="primary" native-type="submit" :loading="busy">保存</van-button>
      </div>
    </van-form>
  </van-popup>
</template>

<style scoped>
.form-actions {
  padding: 20px 16px;
}
</style>
