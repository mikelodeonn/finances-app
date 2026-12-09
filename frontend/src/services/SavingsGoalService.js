import apiClient from './apiClient'

const goalsPath = '/savingsGoals'

const savingsGoalService = {
  async getAll() {
    const { data } = await apiClient.get(goalsPath)
    return data.goals
  },
}

export default savingsGoalService
