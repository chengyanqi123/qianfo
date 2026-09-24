<template>
  <div class="app-wrapper">
    <router-view v-slot="{ Component }">
      <keep-alive include="AppointmentView">
        <component :is="Component" />
      </keep-alive>
    </router-view>
    <van-tabbar v-if="showTabbar" v-model="active" route fixed safe-area-inset-bottom>
      <van-tabbar-item to="/appointment" icon="calendar-o">在线预约</van-tabbar-item>
      <van-tabbar-item to="/profile" icon="user-o">个人中心</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useRoute } from 'vue-router'

const active = shallowRef(0)
const route = useRoute()
const showTabbar = computed(() => route.path === '/appointment' || route.path === '/profile')
</script>

<style>
.app-wrapper {
  min-height: 100vh;
  background-color: #f7f8fa;
}
</style>
