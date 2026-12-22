import { useEffect, useRef, useState } from 'react'
import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../lib/roles'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'

const SUGGESTIONS = [
  'What is the status of my recent shipments?',
  'Which suppliers have I worked with recently?',
  'Summarize the last invoice that was processed.'
]

const DOCUMENT_TYPES = ['Invoice', 'Shipment', 'Purchase Order', 'Supplier Contract', 'Inventory Report', 'Forecast', 'Other']

const UPLOAD_ROLES = [ROLES.ADMIN, ROLES.SUPPLY_CHAIN_MANAGER, ROLES.PROCUREMENT_OFFICER, ROLES.WAREHOUSE_MANAGER]

function Message({ message }) {
  const isUser = message.role === 'user'
  const isSystem = message.role === 'system'

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <p className="rounded-full bg-teal-soft px-3 py-1 text-xs font-medium text-teal">{message.content}</p>
      </div>
    )
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xl rounded-lg px-4 py-3 text-sm ${
          isUser ? 'bg-navy text-white' : 'border border-line bg-white text-ink'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        {message.sources && message.sources.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-line/20 pt-2.5">
            {message.sources.map((s, i) => (
              <Badge key={i} variant="neutral" className="!bg-paper">
                {s.originalFileName} · {(s.score * 100).toFixed(0)}%
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Copilot() {
  const { hasRole } = useAuth()
  const canUpload = hasRole(...UPLOAD_ROLES)

  const {
    sessions,
    activeSession,
    activeSessionId,
    setActiveSessionId,
    createChat,
    deleteChat,
    ask,
    uploadFile,
    asking,
    uploading
  } = useChat()

  const [input, setInput] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [documentType, setDocumentType] = useState('Invoice')
  const scrollRef = useRef(null)
  const fileInputRef = useRef(null)

  const messages = activeSession?.messages || []

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  function handleAsk(question) {
    if (!activeSessionId) return
    ask(activeSessionId, question)
    setInput('')
  }

  function handleFile(file) {
    if (!activeSessionId || !file) return
    uploadFile(activeSessionId, file, documentType)
  }

  return (
    <div className="flex h-[calc(100vh-6.5rem)] flex-col">
      <PageHeader
        title="AI Copilot"
        description="Ask questions grounded in your documents and knowledge graph."
        actions={
          <Button variant="ghost" onClick={createChat}>
            + New Chat
          </Button>
        }
      />

      <div className="flex min-h-0 flex-1 gap-4">
        {/* Chat session list */}
        <div className="hidden w-56 shrink-0 flex-col gap-1 overflow-y-auto rounded-lg border border-line bg-white p-2 md:flex">
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSessionId(s.id)}
              className={`group flex items-center justify-between gap-1 rounded-md px-2.5 py-2 text-left text-xs ${
                s.id === activeSessionId ? 'bg-signal-soft text-ink font-medium' : 'text-ink-soft hover:bg-paper'
              }`}
            >
              <span className="truncate">{s.title}</span>
              <span
                role="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.stopPropagation()
                  deleteChat(s.id)
                }}
                className="shrink-0 text-ink-faint opacity-0 hover:text-brick group-hover:opacity-100"
              >
                ✕
              </span>
            </button>
          ))}
        </div>

        {/* Conversation */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            ref={scrollRef}
            onDragOver={(e) => {
              if (!canUpload) return
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              if (canUpload) handleFile(e.dataTransfer.files?.[0])
            }}
            className={`flex-1 space-y-3 overflow-y-auto rounded-lg border p-5 transition-colors ${
              dragOver ? 'border-signal bg-signal-soft' : 'border-line bg-paper'
            }`}
          >
            {messages.map((m, i) => (
              <Message key={i} message={m} />
            ))}
            {asking && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-3">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-faint" style={{ animationDelay: '0ms' }} />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-faint" style={{ animationDelay: '150ms' }} />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-ink-faint" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleAsk(s)}
                    className="rounded-full border border-line bg-white px-3 py-1.5 text-xs text-ink-soft hover:border-signal hover:text-ink"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleAsk(input)
            }}
            className="mt-3 flex items-center gap-2"
          >
            {canUpload && (
              <>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  disabled={uploading}
                  title="Document type for the next upload"
                  className="h-10 shrink-0 rounded-md border border-line bg-white px-2 text-xs text-ink-soft outline-none focus:border-signal"
                >
                  {DOCUMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line bg-white text-ink-soft hover:text-ink"
                  title="Attach a document"
                >
                  {uploading ? <Spinner /> : '+'}
                </button>
                <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
              </>
            )}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your supply chain…"
              className="flex-1 rounded-md border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-signal"
            />
            <Button type="submit" variant="signal" disabled={asking || !input.trim()}>
              Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
