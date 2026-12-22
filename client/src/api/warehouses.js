import { createCrudApi } from './crudFactory'
export const warehousesApi = createCrudApi('/warehouses')
export const warehouseZonesApi = createCrudApi('/warehouse-zones')
export const warehouseRacksApi = createCrudApi('/warehouse-racks')
export const warehouseShelvesApi = createCrudApi('/warehouse-shelves')
export const warehouseBinsApi = createCrudApi('/warehouse-bins')
