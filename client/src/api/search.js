import client from './client'

export const searchApi = {
  semantic: (query, options = {}) =>
    client.post('/search/semantic', { query, ...options }).then((res) => res.data)
}
