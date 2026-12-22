import client from './client'

const REPORT_FILENAMES = {
  inventory: 'inventory-report',
  procurement: 'procurement-report',
  supplier: 'supplier-report'
}

export const reportsApi = {
  download: async (type, format = 'pdf') => {
    const response = await client.get(`/reports/${type}`, {
      params: { format },
      responseType: 'blob'
    })

    const blob = response instanceof Blob ? response : response.data
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    const extension = format === 'excel' ? 'xlsx' : 'pdf'

    link.href = url
    link.download = `${REPORT_FILENAMES[type] || type}.${extension}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  }
}
