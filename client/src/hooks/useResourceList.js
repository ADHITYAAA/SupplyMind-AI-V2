import { useCallback, useEffect, useState } from 'react'

/*
  Wraps a createCrudApi() object's .list() call with pagination, a
  refresh trigger, and loading/error state. `itemsKey` is the plural
  field name the backend nests results under (e.g. 'suppliers').
*/
export function useResourceList(api, itemsKey, params = {}) {
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const paramsKey = JSON.stringify(params)

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    api
      .list({ ...JSON.parse(paramsKey), page, limit: 20 })
      .then((result) => {
        if (cancelled) return
        setItems(result[itemsKey] || [])
        setPagination(result.pagination || null)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, refreshKey, paramsKey, itemsKey])

  useEffect(() => {
    setPage(1)
  }, [paramsKey])

  return { items, pagination, loading, error, page, setPage, refresh }
}
