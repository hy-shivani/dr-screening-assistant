import { Suspense } from 'react'
import { NewScreeningWorkspace } from '@/components/dashboard/new-screening-workspace'

export default function NewScreeningPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[#75858B]">Loading screening workspace…</div>}>
      <NewScreeningWorkspace />
    </Suspense>
  )
}
