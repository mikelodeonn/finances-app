import apiClient from './apiClient'

const movementsPath = '/transactions'

const movementService = {
  async getAll({ type, category, page = 1, limit = 10 } = {}) {
    const { data } = await apiClient.get(movementsPath, {
      params: { type, category, page, limit },
    })
    return data
  },
}

export default movementService
