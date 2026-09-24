<script setup lang="ts">
import type { SavedSignature } from '@qianfo/shared'

defineProps<{ items: SavedSignature[]; busy: boolean }>()
defineEmits<{ setDefault: [id: number]; remove: [id: number] }>()

function src(signature: string) {
  return signature.trim().startsWith('<svg')
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(signature)}`
    : signature
}
</script>

<template>
  <van-empty v-if="items.length === 0" description="暂无签名" />
  <div v-for="item in items" :key="item.id" class="signature-card">
    <div class="heading">
      <strong>{{ item.name }}</strong
      ><van-tag v-if="item.isDefault" type="primary">默认</van-tag>
    </div>
    <img :src="src(item.signature)" :alt="item.name" />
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
  </div>
</template>

<style scoped>
.signature-card {
  margin: 12px 16px;
  padding: 16px;
  border-radius: 12px;
  background: #fff;
}
.heading,
.actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.signature-card img {
  display: block;
  width: 100%;
  height: 100px;
  object-fit: contain;
}
.actions {
  justify-content: flex-end;
}
</style>
