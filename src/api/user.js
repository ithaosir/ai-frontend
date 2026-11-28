import { http } from '../utils/request'

export function login(data) {
  return http.post('/login', data, { skipAuth: true })
}

export function logout() {
  return http.post('/logout')
}

export function getProfile() {
  return http.get('/user/profile')
}
