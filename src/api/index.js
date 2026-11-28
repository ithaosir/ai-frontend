import { http } from '../utils/request'

export { http }

/**
 * 基于 RESTful 约定快速生成一套增删改查方法
 * 例：const planApi = createCrud('/plans')
 */
export function createCrud(baseUrl) {
  return {
    list: (params, config) => http.get(baseUrl, params, config),
    detail: (id, config) => http.get(`${baseUrl}/${id}`, undefined, config),
    create: (data, config) => http.post(baseUrl, data, config),
    update: (id, data, config) => http.put(`${baseUrl}/${id}`, data, config),
    remove: (id, config) => http.delete(`${baseUrl}/${id}`, undefined, config),
  }
}
