<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { shallowRef } from 'vue'
import HiddenBookingRulesDialog from '@/components/HiddenBookingRulesDialog.vue'
import SystemSettingsForm from '@/components/SystemSettingsForm.vue'

const hiddenRulesVisible = shallowRef(false)
let consecutiveOPresses = 0
let lastOPressTime = 0

useEventListener(
  'keydown',
  (event) => {
    const { target, timeStamp } = event
    const isEditing =
      target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select'))
    const isOKey = event.code === 'KeyO' || event.key.toLowerCase() === 'o'

    if (
      event.repeat ||
      !isOKey ||
      isEditing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      hiddenRulesVisible.value
    ) {
      consecutiveOPresses = 0
      return
    }

    consecutiveOPresses = timeStamp - lastOPressTime < 1000 ? consecutiveOPresses + 1 : 1
    lastOPressTime = timeStamp
    if (consecutiveOPresses === 5) {
      consecutiveOPresses = 0
      hiddenRulesVisible.value = true
    }
  },
  { capture: true },
)
</script>

<template>
  <div class="setting-view">
    <SystemSettingsForm />
    <HiddenBookingRulesDialog v-model="hiddenRulesVisible" />
  </div>
</template>

<style scoped>
.setting-view {
  height: 100%;
  min-height: 0;
}
</style>
