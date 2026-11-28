import axios from 'axios'
import { showToast } from 'vant'
import router from '../router'
import { useUserStore } from '../stores/user'

/** 后端约定的业务成功码 */
const SUCCESS_CODE = 200
const UNAUTHORIZED_CODE = 401
const NOT_FOUND_CODE = 404

/** 免登录接口白名单（按 url 前缀匹配），不会带上 token，也不会因 401 跳登录 */
export const WHITE_LIST = ['/login', '/register', '/captcha', '/public']

export class ApiError extends Error {
  constructor(message, code, data) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.data = data
  }
}

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
})

function isWhiteListed(url = '') {
  const path = url.split('?')[0]
  return WHITE_LIST.some((item) => path === item || path.startsWith(`${item}/`))
}

let redirecting = false

function goLogin() {
  const { fullPath } = router.currentRoute.value
  if (redirecting || fullPath.startsWith('/login')) return
  redirecting = true
  useUserStore().clearToken()
  showToast('登录状态已失效，请重新登录')
  router
    .replace({ path: '/login', query: { redirect: fullPath } })
    .finally(() => {
      redirecting = false
    })
}

function goNotFound() {
  if (router.currentRoute.value.path !== '/404') {
    router.replace('/404')
  }
}

function handleBusinessError(data, config) {
  const message = data.message || data.msg || '请求失败'
  if (data.code === UNAUTHORIZED_CODE) {
    if (isWhiteListed(config.url)) {
      showToast(message)
    } else {
      goLogin()
    }
  } else if (data.code === NOT_FOUND_CODE) {
    goNotFound()
  } else {
    showToast(message)
  }
  return Promise.reject(new ApiError(message, data.code, data))
}

service.interceptors.request.use(
  (config) => {
    if (!config.skipAuth && !isWhiteListed(config.url)) {
      const { token } = useUserStore()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => Promise.reject(error),
)

service.interceptors.response.use(
  (response) => {
    const { config, data } = response
    if (config.responseType === 'blob' || config.responseType === 'arraybuffer') {
      return response
    }
    if (data === null || typeof data !== 'object' || !('code' in data)) {
      return data
    }
    if (data.code === SUCCESS_CODE) {
      return data.data
    }
    return handleBusinessError(data, config)
  },
  (error) => {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      showToast('请求超时，请稍后重试')
      return Promise.reject(new ApiError('请求超时', 'TIMEOUT'))
    }

    const { response } = error
    if (!response) {
      showToast('网络异常，请检查网络连接')
      return Promise.reject(new ApiError('网络异常', 'NETWORK_ERROR'))
    }

    const { status, data } = response
    const message = data?.message || data?.msg

    switch (status) {
      case 401:
        if (isWhiteListed(error.config?.url)) {
          showToast(message || '账号或密码错误')
        } else {
          goLogin()
        }
        break
      case 403:
        showToast(message || '没有权限执行该操作')
        break
      case 404:
        goNotFound()
        break
      case 429:
        showToast('操作太频繁，请稍后再试')
        break
      default:
        showToast(
          message ||
            (status >= 500 ? '服务器开小差了，请稍后重试' : '请求失败'),
        )
    }

    return Promise.reject(
      new ApiError(message || `请求失败（${status}）`, status, data),
    )
  },
)

export const http = {
  get(url, params, config = {}) {
    return service.get(url, { params, ...config })
  },
  post(url, data, config = {}) {
    return service.post(url, data, config)
  },
  put(url, data, config = {}) {
    return service.put(url, data, config)
  },
  patch(url, data, config = {}) {
    return service.patch(url, data, config)
  },
  delete(url, params, config = {}) {
    return service.delete(url, { params, ...config })
  },
}

export default service
