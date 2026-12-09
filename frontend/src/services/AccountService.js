import apiClient from './apiClient'

const accountsPath = '/accounts'

const accountService = {
  async getAll() {
    const { data } = await apiClient.get(accountsPath)
    return data.accounts
  },

  async getById(accountId) {
    const { data } = await apiClient.get(`${accountsPath}/${accountId}`)
    return data.account
  },

  async create(account) {
    const { data } = await apiClient.post(accountsPath, account)
    return data.account
  },

  async update(accountId, account) {
    const { data } = await apiClient.patch(
      `${accountsPath}/${accountId}`,
      account,
    )
    return data.account
  },

  async remove(accountId) {
    const { data } = await apiClient.delete(`${accountsPath}/${accountId}`)
    return data
  },
}

export default accountService
