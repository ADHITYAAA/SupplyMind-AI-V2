import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'

export default function Placeholder({ title }) {
  return (
    <div>
      <PageHeader title={title} />
      <EmptyState
        title="This page is being built next"
        description="The backend API for this module is already live — the UI is coming in the next pass."
      />
    </div>
  )
}
