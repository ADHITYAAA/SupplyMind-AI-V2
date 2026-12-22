import { useState } from 'react'
import { graphApi } from '../api/graph'
import {
  layoutSupplierNetwork,
  layoutProductTrace,
  layoutShipmentDetail,
  layoutWarehouseStructure,
  layoutDocumentProvenance
} from '../lib/graphLayout'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import GraphCanvas from '../components/graph/GraphCanvas'
import EntityProfilePanel from '../components/graph/EntityProfilePanel'
import { SelectField, TextField } from '../components/ui/Field'

const MODES = [
  { key: 'supplier', label: 'Supplier Network', placeholder: 'ABC Industrial Supplies', fetcher: graphApi.supplierNetwork, layout: layoutSupplierNetwork, hasResult: (d) => !!d.supplier },
  { key: 'product', label: 'Product Trace', placeholder: 'PRD-1001', fetcher: graphApi.productTrace, layout: layoutProductTrace, hasResult: (d) => !!d.product },
  { key: 'shipment', label: 'Shipment Detail', placeholder: 'SHIP-2026-001', fetcher: graphApi.shipmentDetail, layout: layoutShipmentDetail, hasResult: (d) => !!d.shipment },
  { key: 'warehouse', label: 'Warehouse Structure', placeholder: 'Central Warehouse (or CENTRAL_WAREHOUSE)', fetcher: graphApi.warehouseStructure, layout: layoutWarehouseStructure, hasResult: (d) => !!d.warehouse },
  { key: 'document', label: 'Document Provenance', placeholder: 'Mongo document ID', fetcher: graphApi.documentProvenance, layout: layoutDocumentProvenance, hasResult: (d) => !!d.document }
]

const LEGEND = [
  { tone: 'signal', label: 'Supplier / Root' },
  { tone: 'ink', label: 'Documents / Orders' },
  { tone: 'teal', label: 'Shipments / Location' },
  { tone: 'brick', label: 'Products / Invoices' },
  { tone: 'neutral', label: 'Inventory' }
]

const TONE_COLOR = { signal: '#E8871E', ink: '#17233F', teal: '#0F6B66', brick: '#C0392B', neutral: '#98A2B3' }

export default function GraphExplorer() {
  const [mode, setMode] = useState('supplier')
  const [query, setQuery] = useState('')
  const [graph, setGraph] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedNode, setSelectedNode] = useState(null)

  const activeMode = MODES.find((m) => m.key === mode)

  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError('')
    setGraph(null)
    setSelectedNode(null)
    try {
      const data = await activeMode.fetcher(query.trim())
      if (!activeMode.hasResult(data)) {
        setError(`No ${activeMode.label.toLowerCase()} found for "${query}".`)
        return
      }
      setGraph(activeMode.layout(data))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Knowledge Graph"
        description="Explore how suppliers, products, shipments, and documents connect in Neo4j. Click any node for details."
      />

      <form onSubmit={handleSearch} className="mb-6 flex items-end gap-3">
        <SelectField
          label="Look up"
          value={mode}
          onChange={(e) => {
            setMode(e.target.value)
            setGraph(null)
            setError('')
            setSelectedNode(null)
          }}
          options={MODES.map((m) => ({ value: m.key, label: m.label }))}
        />
        <TextField
          label="Identifier"
          className="flex-1"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={activeMode.placeholder}
        />
        <Button type="submit" variant="signal" disabled={loading}>
          Search
        </Button>
      </form>

      {loading && (
        <div className="flex justify-center py-16">
          <Spinner className="h-6 w-6" />
        </div>
      )}

      {error && !loading && <p className="rounded-md bg-brick-soft px-4 py-3 text-sm text-brick">{error}</p>}

      {!loading && !error && graph && (
        <div className="flex items-start gap-4">
          <div className="relative flex-1 rounded-lg border border-line bg-white p-4">
            <GraphCanvas
              nodes={graph.nodes}
              edges={graph.edges}
              width={graph.width}
              height={graph.height}
              onNodeClick={setSelectedNode}
              selectedNodeId={selectedNode?.id}
            />

            {/* Legend overlay, bottom-left of the canvas */}
            <div className="absolute bottom-6 left-6 rounded-lg border border-line bg-white/95 p-3 shadow-sm backdrop-blur-sm">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Legend</p>
              <div className="flex flex-col gap-1">
                {LEGEND.map((l) => (
                  <span key={l.tone} className="flex items-center gap-1.5 text-[11px] text-ink-soft">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: TONE_COLOR[l.tone] }} />
                    {l.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {selectedNode && (
            <EntityProfilePanel
              node={selectedNode}
              edges={graph.edges}
              nodes={graph.nodes}
              onClose={() => setSelectedNode(null)}
            />
          )}
        </div>
      )}

      {!loading && !error && !graph && (
        <EmptyState
          title="Search the knowledge graph"
          description={`Try looking up a ${activeMode.label.toLowerCase()} to see its connections.`}
        />
      )}
    </div>
  )
}
