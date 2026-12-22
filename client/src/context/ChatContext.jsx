import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { copilotApi } from '../api/copilot'
import { documentsApi } from '../api/documents'
import { useAuth } from './AuthContext'

const ChatContext = createContext(null)

const GREETING = {
  role: 'assistant',
  content:
    "I'm the SupplyMind AI copilot. Ask me about suppliers, shipments, invoices, or purchase orders — or pick a document type and drop a file in to process it into the knowledge graph."
}

function storageKey(userId) {
  return `sm_chat_${userId}`
}

function makeSession() {
  return {
    id: crypto.randomUUID(),
    title: 'New Chat',
    createdAt: new Date().toISOString(),
    messages: [GREETING]
  }
}

export function ChatProvider({ children }) {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [asking, setAsking] = useState(false)
  const [uploading, setUploading] = useState(false)

  /*
    Chat history is scoped per logged-in user and persisted to
    localStorage, so switching pages (or even closing the tab)
    doesn't lose it — only an explicit "New Chat" or logout does.
  */
  useEffect(() => {
    if (!user) {
      setSessions([])
      setActiveSessionId(null)
      return
    }

    const raw = localStorage.getItem(storageKey(user._id))

    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        if (parsed.sessions?.length) {
          setSessions(parsed.sessions)
          setActiveSessionId(parsed.activeSessionId || parsed.sessions[0].id)
          return
        }
      } catch {
        // fall through to fresh session
      }
    }

    const first = makeSession()
    setSessions([first])
    setActiveSessionId(first.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id])

  useEffect(() => {
    if (!user || sessions.length === 0) return
    localStorage.setItem(storageKey(user._id), JSON.stringify({ sessions, activeSessionId }))
  }, [sessions, activeSessionId, user])

  const createChat = useCallback(() => {
    const session = makeSession()
    setSessions((prev) => [session, ...prev])
    setActiveSessionId(session.id)
  }, [])

  const deleteChat = useCallback((id) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id)
      if (next.length === 0) {
        const fresh = makeSession()
        setActiveSessionId(fresh.id)
        return [fresh]
      }
      setActiveSessionId((current) => (current === id ? next[0].id : current))
      return next
    })
  }, [])

  const appendMessage = useCallback((sessionId, message) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s
        const messages = [...s.messages, message]
        const title =
          s.title === 'New Chat' && message.role === 'user'
            ? message.content.slice(0, 42)
            : s.title
        return { ...s, messages, title }
      })
    )
  }, [])

  const ask = useCallback(
    async (sessionId, question) => {
      if (!question.trim()) return
      appendMessage(sessionId, { role: 'user', content: question })
      setAsking(true)
      try {
        const result = await copilotApi.ask(question)
        appendMessage(sessionId, { role: 'assistant', content: result.answer, sources: result.sources })
      } catch (err) {
        appendMessage(sessionId, { role: 'assistant', content: `Something went wrong: ${err.message}` })
      } finally {
        setAsking(false)
      }
    },
    [appendMessage]
  )

  const uploadFile = useCallback(
    async (sessionId, file, documentType) => {
      if (!file) return
      setUploading(true)
      appendMessage(sessionId, { role: 'system', content: `Processing ${file.name} as ${documentType}…` })
      try {
        const doc = await documentsApi.upload(file, documentType)
        appendMessage(sessionId, {
          role: 'system',
          content:
            doc.uploadStatus === 'Processed'
              ? `${file.name} processed and added to the knowledge graph — ask me about it.`
              : `${file.name} finished uploading but processing failed.`
        })
      } catch (err) {
        appendMessage(sessionId, { role: 'system', content: `Failed to process ${file.name}: ${err.message}` })
      } finally {
        setUploading(false)
      }
    },
    [appendMessage]
  )

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0] || null

  return (
    <ChatContext.Provider
      value={{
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
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within a ChatProvider')
  return ctx
}
