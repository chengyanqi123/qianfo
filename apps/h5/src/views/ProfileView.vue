<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { getProfile } from '@/api/profile'
import { useUserStore } from '@/stores/user'

const store = useUserStore()
const profile = computed(() => store.user.user)
const avatar = computed(() => profile.value.avatar || profile.value.headimgurl)

onMounted(async () => {
  try {
    store.user.user = await getProfile()
  } catch {
    /* 请求拦截器会提示；保留登录时的资料。 */
  }
})
</script>

<template>
  <div class="profile-page">
    <van-nav-bar title="千佛云境" fixed placeholder />
    <div class="profile-header">
      <van-image v-if="avatar" round width="64" height="64" :src="avatar" alt="用户头像" />
      <van-icon v-else name="user-circle-o" size="64" />
      <strong>{{ profile.nickname || '微信用户' }}</strong>
    </div>
    <van-cell-group inset>
      <van-cell title="签名管理" icon="edit" is-link to="/profile/signatures" />
      <van-cell title="预约人管理" icon="friends-o" is-link to="/profile/persons" />
      <van-cell title="预约记录" icon="records-o" is-link to="/history" />
    </van-cell-group>
  </div>
</template>

<style scoped>
.profile-page {
  padding: 0px 0 80px;
}
.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
  color: #323233;
  font-size: 18px;
}
</style>
