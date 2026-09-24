<script setup lang="ts">
import type { SavedPerson } from '@qianfo/shared'

defineProps<{ items: SavedPerson[]; busy: boolean }>()
defineEmits<{ setDefault: [id: number]; remove: [id: number] }>()
function mask(value: string) {
  return `${value.slice(0, 4)}**********${value.slice(-4)}`
}
</script>

<template>
  <van-empty v-if="items.length === 0" description="暂无预约人" />
  <van-cell-group v-for="item in items" :key="item.id" inset class="person-card">
    <van-cell :title="item.name" :label="mask(item.idCard)"
      ><template #value><van-tag v-if="item.isDefault" type="primary">默认</van-tag></template></van-cell
    >
    <van-cell title="联系电话" :value="item.phone" />
    <div class="actions">
      <van-button
        v-if="!item.isDefault"
        size="small"
        type="primary"
        plain
        :disabled="busy"
        @click="$emit('setDefault', item.id)"
        >设为默认</van-button
      >
      <van-button size="small" type="danger" plain :disabled="busy" @click="$emit('remove', item.id)">删除</van-button>
    </div>
  </van-cell-group>
</template>

<style scoped>
.person-card {
  margin-top: 12px;
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 16px;
}
</style>
