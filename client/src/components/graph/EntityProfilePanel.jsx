import { useState } from 'react'

const DATE_FIELD_LABELS = {
  invoiceDate: 'Invoice Date',
  dueDate: 'Due Date',
  orderDate: 'Order Date',
  expectedDeliveryDate: 'Expected Delivery',
  dispatchDate: 'Dispatch Date',
  shipmentDate: 'Shipment Date',
  estimatedDeliveryDate: 'Estimated Delivery',
  createdAt: 'Created',
  uploadedAt: 'Uploaded'
}

const SKIP_FIELDS = new Set(['_id', '__v', 'id', 'name', 'productId', 'raw'])

function formatValue(value) {
  if (value == null) return null
  if (typeof value === 'object') return null // skip nested objects/arrays — nothing meaningful to flatten safely
  if (typeof value === 'number') return value.toLocaleString()
  return String(value)
}

function isDateField(key) {
  return key in DATE_FIELD_LABELS
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
        active ? 'border-signal text-ink' : 'border-transparent text-ink-soft hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

export default function EntityProfilePanel({ node, edges, nodes, onClose }) {
  const [tab, setTab] = useState('overview')

  if (!node) return null

  const raw = node.raw || {}

  const overviewFields = Object.entries(raw)
    .filter(([key]) => !SKIP_FIELDS.has(key) && !isDateField(key))
    .map(([key, value]) => [key, formatValue(value)])
    .filter(([, value]) => value !== null)

  const dateFields = Object.entries(raw)
    .filter(([key]) => isDateField(key) && raw[key])
    .map(([key, value]) => ({ label: DATE_FIELD_LABELS[key], value }))

  const linkedItems = edges
    .filter((e) => e.from === node.id || e.to === node.id)
    .map((e) => {
      const otherId = e.from === node.id ? e.to : e.from
      const other = nodes.find((n) => n.id === otherId)
      return other && { node: other, relationship: e.label }
    })
    .filter(Boolean)

  return (
    <div className="flex w-80 shrink-0 flex-col rounded-lg border border-line bg-white">
      <div className="flex items-start justify-between border-b border-line px-4 py-3">
        <p className="font-display text-sm font-semibold text-ink">
          Entity Profile: {node.label}
          {node.sublabel && <span className="font-normal text-ink-soft"> ({node.sublabel})</span>}
        </p>
        <button onClick={onClose} className="text-ink-faint hover:text-ink">
          ✕
        </button>
      </div>

      <div className="flex border-b border-line px-2">
        <TabButton active={tab === 'overview'} onClick={() => setTab('overview')}>
          Overview
        </TabButton>
        <TabButton active={tab === 'timeline'} onClick={() => setTab('timeline')}>
          Timeline
        </TabButton>
        <TabButton active={tab === 'linked'} onClick={() => setTab('linked')}>
          Linked Items
        </TabButton>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'overview' && (
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
            {overviewFields.length === 0 && <p className="col-span-2 text-ink-faint">No further details on file.</p>}
            {overviewFields.map(([key, value]) => (
              <div key={key} className="contents">
                <dt className="capitalize text-ink-faint">{key.replace(/([A-Z])/g, ' $1')}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {tab === 'timeline' && (
          <div className="flex flex-col gap-2.5">
            {dateFields.length === 0 && <p className="text-xs text-ink-faint">No dated events on file for this entity.</p>}
            {dateFields.map((d, i) => (
              <div key={i} className="flex items-center gap-2.5 text-xs">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                <span className="text-ink-soft">{d.label}</span>
                <span className="ml-auto font-medium text-ink">{d.value}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'linked' && (
          <div className="flex flex-col gap-2">
            {linkedItems.length === 0 && <p className="text-xs text-ink-faint">No linked entities.</p>}
            {linkedItems.map((item, i) => (
              <div key={i} className="rounded-md border border-line px-2.5 py-2">
                <p className="text-xs font-medium text-ink">{item.node.label}</p>
                <p className="text-[11px] text-ink-faint">{item.relationship || item.node.entityType}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
