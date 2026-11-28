<template>
  <div class="login">
    <van-nav-bar title="登录" />
    <div class="login-card">
      <van-field
        v-model="form.username"
        label="账号"
        placeholder="请输入账号"
        clearable
      />
      <van-field
        v-model="form.password"
        type="password"
        label="密码"
        placeholder="请输入密码"
        clearable
      />
      <div class="actions">
        <van-button
          type="primary"
          block
          round
          :loading="loading"
          @click="onSubmit"
        >
          登录
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { login } from '../api/user'
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const form = reactive({ username: '', password: '' })
const loading = ref(false)

async function onSubmit() {
  if (!form.username || !form.password) {
    showToast('请输入账号和密码')
    return
  }

  loading.value = true
  try {
    const data = await login({ ...form })
    const token = data?.token || data?.access_token
    if (!token) {
      showToast('登录成功但未返回 token')
      return
    }
    userStore.setToken(token)
    const redirect =
      typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.replace(redirect)
  } catch (error) {
    // 错误提示已由请求拦截器统一处理
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.login-card {
  margin: 24px 12px;
  overflow: hidden;
  background: #fff;
  border-radius: 12px;
}

.actions {
  padding: 24px 16px;
}
</style>
