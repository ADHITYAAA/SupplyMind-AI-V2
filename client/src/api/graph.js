import client from './client'

export const graphApi = {
  supplierNetwork: (supplierName) =>
    client.get(`/graph/suppliers/${encodeURIComponent(supplierName)}/network`).then((res) => res.data),

  productTrace: (productId) =>
    client.get(`/graph/products/${encodeURIComponent(productId)}/trace`).then((res) => res.data),

  shipmentDetail: (shipmentId) =>
    client.get(`/graph/shipments/${encodeURIComponent(shipmentId)}`).then((res) => res.data),

  documentProvenance: (documentId) =>
    client.get(`/graph/documents/${documentId}/provenance`).then((res) => res.data),

  warehouseStructure: (warehouseId) =>
    client.get(`/graph/warehouses/${encodeURIComponent(warehouseId)}/structure`).then((res) => res.data)
}
