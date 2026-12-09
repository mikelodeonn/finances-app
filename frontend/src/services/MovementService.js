import apiClient from './apiClient'

const movementsPath = '/transactions'

const movementService = {
  async create(movement) {
    const { data } = await apiClient.post(movementsPath, movement)
    return data.transaction
  },

  async update(movementId, movement) {
    const { data } = await apiClient.patch(`${movementsPath}/${movementId}`, movement)
    return data.transaction
  },

  async getAll({ type, category, account, page = 1, limit = 10 } = {}) {
    const { data } = await apiClient.get(movementsPath, {
      params: { type, category, account, page, limit },
    })
    return data
  },

  async remove(movementId) {
    await apiClient.delete(`${movementsPath}/${movementId}`)
  },
}

export default movementService