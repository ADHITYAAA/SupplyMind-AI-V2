import client from './client'

export const copilotApi = {
  ask: (question, options = {}) =>
    client.post('/copilot/ask', { question, ...options }).then((res) => res.data)
}
