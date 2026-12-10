import apiClient from './apiClient'

const dashboardService = {
  async getSummary() {
    const { data } = await apiClient.get('/dashboard/summary')
    return data.summary
  },

  async getIncomeExpenses() {
    const { data } = await apiClient.get('/dashboard/income-expenses')
    return data.months
  },

  async getExpensesByCategory() {
    const { data } = await apiClient.get('/dashboard/expenses-by-category')
    return data.categories
  },
}

export default dashboardService
