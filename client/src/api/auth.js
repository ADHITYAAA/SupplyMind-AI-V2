import client from './client'

export const authApi = {
  login: (credentials) =>
    client.post('/auth/login', credentials).then((res) => res.data),

  me: () => client.get('/auth/me').then((res) => res.data)
}
