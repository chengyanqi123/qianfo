<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import { showConfirmDialog, showSuccessToast } from 'vant'
import type { SavedPerson } from '@qianfo/shared'
import { addPerson, deletePerson, getPersons, setDefaultPerson } from '@/api/profile'
import PersonForm from '@/components/profile/PersonForm.vue'
import PersonList from '@/components/profile/PersonList.vue'

const items = ref<SavedPerson[]>([])
const visible = ref(false)
const busy = ref(false)
const form = useTemplateRef('personForm')

async function load() {
  items.value = await getPersons()
}
onMounted(() => {
  load().catch(() => {})
})

async function save(person: { name: string; idCard: string; phone: string }) {
  busy.value = true
  try {
    await addPerson(person)
    visible.value = false
    form.value?.reset()
    await load()
    showSuccessToast('预约人已保存')
  } finally {
    busy.value = false
  }
}

async function makeDefault(id: number) {
  busy.value = true
  try {
    await setDefaultPerson(id)
    await load()
    showSuccessToast('已设为默认预约人')
  } finally {
    busy.value = false
  }
}

async function remove(id: number) {
  try {
    await showConfirmDialog({ title: '删除预约人', message: '确认删除这位预约人吗？' })
  } catch {
    return
  }
  busy.value = true
  try {
    await deletePerson(id)
    await load()
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="manage-page">
    <van-nav-bar title="预约人管理" left-arrow fixed placeholder @click-left="$router.back()" />
    <PersonList :items="items" :busy="busy" @set-default="makeDefault" @remove="remove" />
    <div class="add-button"><van-button block round type="primary" @click="visible = true">新增预约人</van-button></div>
    <PersonForm ref="personForm" v-model:visible="visible" :busy="busy" @submit="save" />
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
