import client from './client'

export const ragApi = {
  context: (query, options = {}) =>
    client.post('/rag/context', { query, ...options }).then((res) => res.data)
}
