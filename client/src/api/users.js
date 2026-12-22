import client from './client'
import { createCrudApi } from './crudFactory'

const base = createCrudApi('/users')

export const usersApi = {
  ...base,
  register: (payload) => client.post('/users', payload).then((res) => res.data)
}
