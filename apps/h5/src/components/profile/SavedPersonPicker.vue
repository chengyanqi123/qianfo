<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue'
import type { SavedPerson } from '@qianfo/shared'
import { getPersons } from '@/api/profile'
import { showFailToast } from 'vant'
import { personIdentity } from '@/utils/personIdentity'

const visible = defineModel<boolean>('visible', { required: true })
const props = defineProps<{ unavailableKeys: string[] }>()
const emit = defineEmits<{ select: [person: SavedPerson] }>()
const items = ref<SavedPerson[]>([])
const loading = shallowRef(false)
const loadFailed = shallowRef(false)

async function load() {
  loading.value = true
  loadFailed.value = false
  try {
    items.value = await getPersons()
  } catch {
    items.value = []
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

watch(visible, (shown) => {
  if (shown) load()
})

function select(person: SavedPerson) {
  if (isAlreadyAdded(person)) {
    showFailToast('该预约人已添加')
    return
  }
  emit('select', person)
  visible.value = false
}

function isAlreadyAdded(person: SavedPerson) {
  return props.unavailableKeys.includes(personIdentity(person))
}

function maskIdCard(value: string) {
  return `${value.slice(0, 4)}**********${value.slice(-4)}`
}
</script>

<template>
  <van-popup v-model:show="visible" position="bottom" round closeable class="person-picker">
    <van-nav-bar title="选择预约人" />
    <div class="person-list">
      <van-loading v-if="loading" class="picker-loading" vertical>加载中...</van-loading>
      <van-empty v-else-if="loadFailed" description="加载失败，请重试">
        <van-button size="small" type="primary" @click="load">重新加载</van-button>
      </van-empty>
      <div v-else-if="items.length === 0">
        <van-empty description="暂无已保存的预约人">
          <van-button icon="plus" type="primary" size="small" to="/profile/persons" @click="visible = false">
            添加
          </van-button>
        </van-empty>
      </div>

      <van-cell-group v-else>
        <van-cell
          v-for="person in items"
          :key="person.id"
          :title="person.name"
          :label="`${maskIdCard(person.idCard)} · ${person.phone}`"
          :is-link="!isAlreadyAdded(person)"
          :clickable="!isAlreadyAdded(person)"
          :class="{ 'person-added': isAlreadyAdded(person) }"
          @click="select(person)"
        >
          <template #value>
            <span v-if="isAlreadyAdded(person)">已添加</span>
            <van-tag v-else-if="person.isDefault" type="primary">默认</van-tag>
          </template>
        </van-cell>
      </van-cell-group>
    </div>
  </van-popup>
</template>

<style scoped>
.person-picker {
  display: flex;
  flex-direction: column;
  max-height: 70vh;
}

.person-list {
  min-height: 0;
  overflow-y: auto;
  padding-bottom: env(safe-area-inset-bottom);
}

.picker-loading {
  padding: 32px 0;
}

.person-added {
  opacity: 0.6;
}
</style>
