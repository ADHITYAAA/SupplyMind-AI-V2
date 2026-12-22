/*
  Layout functions turn a GraphRAG/graph-controller API response into
  {nodes, edges, width, height} for GraphCanvas. Node positions are
  computed directly, not physics-simulated — the data is already
  hierarchical/hub-and-spoke, so a deterministic layout renders
  identically every time (useful for a demo) and needs no extra
  dependency.

  Each node also carries:
  - entityType: which icon/shape to render (Supplier, Invoice, Shipment, ...)
  - role: an optional short tag shown above the node ("Sender", "Main Entity")
  - raw: the original data object, so the click-to-inspect panel can show
    real fields — never fabricated ones
  Each edge also carries an optional `label` naming the relationship.
*/

export function layoutSupplierNetwork(data) {
  const nodes = []
  const edges = []
  const centerY = 200

  nodes.push({
    id: 'supplier', label: data.supplier.name, tone: 'signal', entityType: 'Supplier',
    role: 'Source', x: 90, y: centerY, radius: 32, raw: data.supplier
  })

  const groups = [
    {
      key: 'invoices', items: data.invoices || [], x: 320, tone: 'ink', entityType: 'Invoice',
      edgeLabel: 'Invoice Issued',
      getLabel: (i) => i.invoiceNumber,
      getSub: (i) => (i.totalAmount != null ? `$${i.totalAmount.toLocaleString()}` : undefined)
    },
    {
      key: 'shipments', items: data.shipments || [], x: 530, tone: 'teal', entityType: 'Shipment',
      edgeLabel: 'Shipment Dispatched',
      getLabel: (s) => s.shipmentId,
      getSub: (s) => s.status
    },
    {
      key: 'products', items: data.products || [], x: 740, tone: 'brick', entityType: 'Product',
      edgeLabel: 'Product Supplied',
      getLabel: (p) => p.name,
      getSub: (p) => p.productId
    }
  ]

  groups.forEach((group) => {
    const n = group.items.length
    group.items.forEach((item, idx) => {
      const y = n === 1 ? centerY : 55 + idx * (270 / Math.max(n - 1, 1))
      const id = `${group.key}-${idx}`
      nodes.push({
        id, label: group.getLabel(item) || '—', sublabel: group.getSub(item),
        tone: group.tone, entityType: group.entityType, x: group.x, y, radius: 24, raw: item
      })
      edges.push({ from: 'supplier', to: id, label: group.edgeLabel })
    })
  })

  return { nodes, edges, width: 840, height: 400 }
}

export function layoutProductTrace(data) {
  const chain = [
    data.supplier && { id: 'supplier', label: data.supplier.name, tone: 'signal', entityType: 'Supplier', role: 'Origin', raw: data.supplier },
    data.invoice && { id: 'invoice', label: data.invoice.invoiceNumber, tone: 'ink', entityType: 'Invoice', edgeLabel: 'Billed Via', raw: data.invoice },
    data.purchaseOrder && { id: 'po', label: data.purchaseOrder.poNumber, tone: 'ink', entityType: 'PurchaseOrder', edgeLabel: 'Ordered Via', raw: data.purchaseOrder },
    { id: 'product', label: data.product.name, sublabel: data.product.productId, tone: 'brick', entityType: 'Product', role: 'Main Entity', edgeLabel: 'Included In', raw: data.product },
    data.shelf && { id: 'shelf', label: data.shelf.name, tone: 'teal', entityType: 'Shelf', edgeLabel: 'Stored In', raw: data.shelf },
    data.rack && { id: 'rack', label: data.rack.name, tone: 'teal', entityType: 'Rack', edgeLabel: 'Held In', raw: data.rack },
    data.warehouse && { id: 'warehouse', label: data.warehouse.name, tone: 'teal', entityType: 'Warehouse', role: 'Destination', edgeLabel: 'Located In', raw: data.warehouse }
  ].filter(Boolean)

  const nodes = []
  const edges = []
  const chainY = 130
  const spacing = 760 / Math.max(chain.length - 1, 1)

  chain.forEach((node, idx) => {
    nodes.push({ ...node, x: 40 + idx * spacing, y: chainY, radius: 26 })
    if (idx > 0) edges.push({ from: chain[idx - 1].id, to: node.id, label: node.edgeLabel })
  })

  const inventory = data.inventory || []
  const productX = 40 + chain.findIndex((c) => c.id === 'product') * spacing
  const n = inventory.length

  inventory.forEach((item, idx) => {
    const id = `inv-${idx}`
    const x = productX + (idx - (n - 1) / 2) * 100
    nodes.push({
      id, label: `${item.currentStock ?? 0} units`, sublabel: item.inventoryId,
      tone: 'neutral', entityType: 'Inventory', x, y: 290, radius: 22, raw: item
    })
    edges.push({ from: 'product', to: id, label: 'Stock Record' })
  })

  return { nodes, edges, width: 820, height: 370 }
}

export function layoutShipmentDetail(data) {
  const chain = [
    data.supplier && { id: 'supplier', label: data.supplier.name, tone: 'signal', entityType: 'Supplier', role: 'Sender', raw: data.supplier },
    { id: 'shipment', label: data.shipment.shipmentId, sublabel: data.shipment.status, tone: 'teal', entityType: 'Shipment', role: 'Main Entity', edgeLabel: 'Order Confirmation', raw: data.shipment },
    data.warehouse && { id: 'warehouse', label: data.warehouse.name, tone: 'ink', entityType: 'Warehouse', role: 'Receiver', edgeLabel: 'Delivery To', raw: data.warehouse }
  ].filter(Boolean)

  const nodes = []
  const edges = []
  const y = 140
  const spacing = 680 / Math.max(chain.length - 1, 1)

  chain.forEach((node, idx) => {
    nodes.push({ ...node, x: 70 + idx * spacing, y, radius: 30 })
    if (idx > 0) edges.push({ from: chain[idx - 1].id, to: node.id, label: node.edgeLabel })
  })

  const invoices = data.invoices || []
  const shipmentX = 70 + chain.findIndex((c) => c.id === 'shipment') * spacing
  const n = invoices.length

  invoices.forEach((inv, idx) => {
    const id = `invoice-${idx}`
    const x = shipmentX + (idx - (n - 1) / 2) * 100
    nodes.push({ id, label: inv.invoiceNumber, tone: 'brick', entityType: 'Invoice', role: n === 1 ? 'Linked Invoice' : undefined, x, y: 290, radius: 22, raw: inv })
    edges.push({ from: 'shipment', to: id, label: 'Invoice Generation' })
  })

  return { nodes, edges, width: 780, height: 370 }
}

export function layoutWarehouseStructure(data) {
  const nodeSpacing = 130
  const levelHeight = 100
  let leafX = 0
  const nodes = []
  const edges = []

  function nextLeafX() {
    const x = leafX * nodeSpacing + nodeSpacing / 2
    leafX += 1
    return x
  }

  function visitProduct(product, rackId, shelfId, depth) {
    const id = `product-${rackId}-${shelfId}-${product.productId}`
    const x = nextLeafX()
    nodes.push({
      id,
      label: product.name,
      sublabel: product.inventory ? `${product.inventory.currentStock} in stock` : product.productId,
      tone: 'brick',
      entityType: 'Product',
      x,
      y: 40 + depth * levelHeight,
      radius: 22,
      raw: product
    })
    return { id, x }
  }

  function visitShelf(shelf, rackId, depth) {
    const shelfId = `shelf-${rackId}-${shelf.shelfId}`
    const products = shelf.products || []
    const childXs = []

    if (products.length === 0) {
      childXs.push(nextLeafX())
    } else {
      products.forEach((p) => {
        const child = visitProduct(p, rackId, shelf.shelfId, depth + 1)
        childXs.push(child.x)
        edges.push({ from: shelfId, to: child.id, label: 'Stores Product' })
      })
    }

    const x = (Math.min(...childXs) + Math.max(...childXs)) / 2
    nodes.push({ id: shelfId, label: shelf.name, tone: 'teal', entityType: 'Shelf', x, y: 40 + depth * levelHeight, radius: 24, raw: shelf })
    return { id: shelfId, x }
  }

  function visitRack(rack, depth) {
    const rackId = `rack-${rack.rackId}`
    const shelves = rack.shelves || []
    const childXs = []

    if (shelves.length === 0) {
      childXs.push(nextLeafX())
    } else {
      shelves.forEach((s) => {
        const child = visitShelf(s, rack.rackId, depth + 1)
        childXs.push(child.x)
        edges.push({ from: rackId, to: child.id, label: 'Contains Shelf' })
      })
    }

    const x = (Math.min(...childXs) + Math.max(...childXs)) / 2
    nodes.push({ id: rackId, label: rack.name, tone: 'ink', entityType: 'Rack', x, y: 40 + depth * levelHeight, radius: 26, raw: rack })
    return { id: rackId, x }
  }

  const racks = data.racks || []
  const rackXs = []

  if (racks.length === 0) {
    rackXs.push(nextLeafX())
  } else {
    racks.forEach((r) => {
      const child = visitRack(r, 1)
      rackXs.push(child.x)
      edges.push({ from: 'warehouse', to: child.id, label: 'Contains Rack' })
    })
  }

  const warehouseX = (Math.min(...rackXs) + Math.max(...rackXs)) / 2
  nodes.push({ id: 'warehouse', label: data.warehouse.name, tone: 'signal', entityType: 'Warehouse', role: 'Root', x: warehouseX, y: 40, radius: 30, raw: data.warehouse })

  const width = Math.max(leafX * nodeSpacing, 420)
  const height = 40 + 3 * levelHeight + 60

  return { nodes, edges, width, height }
}

export function layoutDocumentProvenance(data) {
  const nodes = []
  const edges = []

  nodes.push({
    id: 'document', label: data.document.originalFileName, tone: 'signal', entityType: 'Document',
    role: 'Source Document', x: 130, y: 200, radius: 34, raw: data.document
  })

  const entities = data.generatedEntities || []
  const n = entities.length

  entities.forEach((e, idx) => {
    const id = `entity-${idx}`
    const label = e.invoiceNumber || e.shipmentId || 'Entity'
    const y = n === 1 ? 200 : 60 + idx * (280 / Math.max(n - 1, 1))
    nodes.push({
      id, label, tone: 'teal', entityType: e.invoiceNumber ? 'Invoice' : 'Shipment',
      x: 520, y, radius: 26, raw: e
    })
    edges.push({ from: 'document', to: id, label: 'Generated' })
  })

  return { nodes, edges, width: 700, height: 400 }
}
