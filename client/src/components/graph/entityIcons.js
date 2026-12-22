/*
  One icon per graph entity type. Kept as raw path data (not full
  <svg> markup) so GraphNode can size/color them per node without
  wrapping extra elements.
*/
export const ENTITY_ICONS = {
  // Storefront/factory building — supplier as a place of business
  Supplier: 'M4 21V10l8-6 8 6v11M9 21v-6h6v6M4 21h16M9 10h.01M15 10h.01',

  // A document with a line-itemized body — invoice/bill
  Invoice: 'M6 2h9l3 3v17H6V2zM9 8h6M9 12h6M9 16h4',

  // A cargo ship: hull, containers on deck, waterline
  Shipment: 'M3 16h18l-3 5H6l-3-5zM12 16V4M12 4l4 4M12 4l-4 4',

  // A crate — product/inventory item
  Product: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8M3 8l9 5 9-5',

  // A large industrial building with a loading-dock door — distinct from Supplier's storefront
  Warehouse: 'M3 21h18M4 21V11l8-5 8 5v10M9 21v-6h6v6M4 14h2m10 0h2',

  // Stacked storage rack rails
  Rack: 'M4 4h16M4 4v16M20 4v16M4 9h16M4 14h16M4 19h16',

  // A single shelf plank with support brackets
  Shelf: 'M4 8h16M4 8v10M20 8v10M8 8v3M16 8v3',

  // A palette/stack suggesting counted stock
  Inventory: 'M4 7l8-4 8 4-8 4-8-4zm0 0v10l8 4m0-14v14m8-14v10l-8 4',

  // A folded/dog-eared page — a source document
  Document: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM14 2v6h6',

  // A clipboard — an order/request, distinct from a settled Invoice
  PurchaseOrder: 'M9 2h6a1 1 0 011 1v2H8V3a1 1 0 011-1zM7 5h10v16H7V5zM10 10h4M10 14h4'
}

export function getEntityIcon(entityType) {
  return ENTITY_ICONS[entityType] || ENTITY_ICONS.Product
}
