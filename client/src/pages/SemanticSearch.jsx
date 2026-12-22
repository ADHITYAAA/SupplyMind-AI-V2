import { useState } from 'react'
import { searchApi } from '../api/search'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'
import Badge from '../components/ui/Badge'
import { SelectField, TextField } from '../components/ui/Field'

const DOCUMENT_TYPES = ['Invoice', 'Purchase Order', 'Shipment', 'Supplier Contract', 'Inventory Report', 'Forecast', 'Other']

export default function SemanticSearch() {
  const [query, setQuery] = useState('')
  const [documentType, setDocumentType] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError('')
    setResults(null)
    try {
      const data = await searchApi.semantic(query.trim(), documentType ? { documentType } : {})
      setResults(data.results)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Semantic Search"
        description="Search directly across every processed document's embedded content — the same retrieval the AI Copilot uses, without the generated answer."
      />

      <form onSubmit={handleSearch} className="mb-6 flex items-end gap-3">
        <TextField
          label="Search query"
          className="flex-1"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. delayed shipments from steel suppliers"
        />
        <SelectField
          label="Document type"
          value={documentType}
          onChange={(e) => setDocumentType(e.target.value)}
          options={[{ value: '', label: 'All types' }, ...DOCUMENT_TYPES.map((t) => ({ value: t, label: t }))]}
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

      {!loading && !error && results && results.length === 0 && (
        <EmptyState title="No matches" description="Try a different phrasing, or check a document has been uploaded on this topic." />
      )}

      {!loading && !error && results && results.length > 0 && (
        <div className="flex flex-col gap-3">
          {results.map((chunk, i) => (
            <div key={i} className="rounded-lg border border-line bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink">{chunk.originalFileName}</span>
                  <Badge variant="neutral">{chunk.documentType}</Badge>
                </div>
                <span className="text-xs font-medium text-teal">{(chunk.score * 100).toFixed(0)}% match</span>
              </div>
              <p className="text-sm text-ink-soft">{chunk.text}</p>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && !results && (
        <EmptyState title="Search your knowledge base" description="Enter a query above to search across everything that's been uploaded." />
      )}
    </div>
  )
}
