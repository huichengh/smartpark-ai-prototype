// 快照中没有的查询明确提示，避免筛选后展示其他范围的数据。
import records from 'parkos:fixtures'

export class ApiException extends Error {
  constructor(info) {
    super(info.message)
    Object.assign(this, info)
  }
}

async function unavailable() {
  window.dispatchEvent(new Event('readonly'))
  throw new ApiException({ code: 0, type: 'OFFLINE', message: '该操作需要本地服务，离线版仅展示已收录的演示数据。' })
}

export const api = {
  async get(path, params = {}) {
    const query = Object.keys(params).filter(k => params[k] != null && params[k] !== '')
      .sort().map(k => k + '=' + params[k]).join('&')
    const value = records[path + '?' + query]
    return value ? structuredClone(value) : unavailable()
  },
  post: unavailable, put: unavailable, patch: unavailable, delete: unavailable,
}
export const request = unavailable
export const parseFilename = () => ''
export const saveBlob = () => {}
