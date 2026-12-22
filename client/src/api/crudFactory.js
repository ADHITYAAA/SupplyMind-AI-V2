import client from './client'

/*
  Builds a standard CRUD API object for a REST resource that follows
  the backend's common convention: GET /, GET /:id, POST /, PUT /:id, DELETE /:id
*/
export function createCrudApi(basePath) {
  return {
    list: (params) => client.get(basePath, { params }).then((res) => res.data),
    get: (id) => client.get(`${basePath}/${id}`).then((res) => res.data),
    create: (payload) => client.post(basePath, payload).then((res) => res.data),
    update: (id, payload) => client.put(`${basePath}/${id}`, payload).then((res) => res.data),
    remove: (id) => client.delete(`${basePath}/${id}`).then((res) => res.data)
  }
}
