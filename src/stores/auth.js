import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'

const STORAGE_TOKEN_KEY = 'mianshi111_token'
const STORAGE_USERNAME_KEY = 'mianshi111_username'
const STORAGE_ROLE_KEY = 'mianshi111_role'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(STORAGE_TOKEN_KEY) || '')
  const username = ref(localStorage.getItem(STORAGE_USERNAME_KEY) || '')
  const role = ref(localStorage.getItem(STORAGE_ROLE_KEY) || 'user')
  const isAuthed = computed(() => Boolean(token.value))
  const isAdmin = computed(() => role.value === 'admin')

  function login({ username: inputUsername, password: inputPassword }) {
    if (!inputUsername || !inputPassword) return { ok: false, message: '请输入用户名和密码' }
    const normalizedUsername = String(inputUsername).trim()
    const normalizedRole = normalizedUsername === 'admin' || normalizedUsername === '管理员' ? 'admin' : 'user'

    token.value = `${normalizedUsername}:${Date.now()}`
    username.value = normalizedUsername
    role.value = normalizedRole

    localStorage.setItem(STORAGE_TOKEN_KEY, token.value)
    localStorage.setItem(STORAGE_USERNAME_KEY, username.value)
    localStorage.setItem(STORAGE_ROLE_KEY, role.value)

    return { ok: true, role: role.value }
  }

  function logout() {
    token.value = ''
    username.value = ''
    role.value = 'user'
    localStorage.removeItem(STORAGE_TOKEN_KEY)
    localStorage.removeItem(STORAGE_USERNAME_KEY)
    localStorage.removeItem(STORAGE_ROLE_KEY)
  }

  return { token, username, role, isAuthed, isAdmin, login, logout }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
