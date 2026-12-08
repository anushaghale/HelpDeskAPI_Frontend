import apiClient from './apiClient'

const auditService = {
  async getLogs(params = {}) {
    const { data } = await apiClient.get('/api/AuditLogs', { params })
    return data
  },
}
export default auditService
