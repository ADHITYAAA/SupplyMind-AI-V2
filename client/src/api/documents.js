import client from './client'

export const documentsApi = {
  list: (params) => client.get('/documents', { params }).then((res) => res.data),

  get: (id) => client.get(`/documents/${id}`).then((res) => res.data),

  upload: (file, documentType, onUploadProgress) => {
    const formData = new FormData()
    formData.append('document', file)
    formData.append('documentType', documentType || 'Other')

    return client
      .post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress
      })
      .then((res) => res.data)
  },

  update: (id, payload) => client.put(`/documents/${id}`, payload).then((res) => res.data),

  remove: (id) => client.delete(`/documents/${id}`).then((res) => res.data)
}
