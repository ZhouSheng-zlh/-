<script setup>
import { ElMessage } from 'element-plus'
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const formRef = ref()
const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function onSubmit() {
  const ok = await formRef.value?.validate?.().catch(() => false)
  if (!ok) return

  const res = auth.login({ username: form.username, password: form.password })
  if (!res.ok) {
    ElMessage.error(res.message || '登录失败')
    return
  }
  router.replace({ name: 'dashboard' })
}
</script>

<template>
  <div class="page">
    <el-card class="login-card" shadow="always">
      <template #header>
        <div class="title">登录</div>
      </template>

      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px" @submit.prevent>
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" autocomplete="username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" autocomplete="current-password" show-password />
        </el-form-item>

        <div class="actions">
          <el-button type="primary" @click="onSubmit">登录</el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.login-card {
  width: 420px;
  max-width: 100%;
}

.title {
  font-size: 18px;
  font-weight: 600;
}

.actions {
  display: flex;
  justify-content: center;
  padding-top: 8px;
}
</style>
