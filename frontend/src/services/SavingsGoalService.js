import apiClient from './apiClient'

const goalsPath = '/savingsGoals'

const savingsGoalService = {
  async getAll() {
    const { data } = await apiClient.get(goalsPath)
    return data.goals
  },

  async getById(goalId) {
    const { data } = await apiClient.get(`${goalsPath}/${goalId}`)
    return data.goal
  },

  async create(goal) {
    const { data } = await apiClient.post(goalsPath, goal)
    return data.goal
  },

  async update(goalId, goal) {
    const { data } = await apiClient.patch(`${goalsPath}/${goalId}`, goal)
    return data.goal
  },

  async remove(goalId) {
    const { data } = await apiClient.delete(`${goalsPath}/${goalId}`)
    return data
  },
}

export default savingsGoalService
