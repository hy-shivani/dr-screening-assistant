import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { NewScreeningWorkspace } from '@/components/dashboard/new-screening-workspace'

export default function ResNet50Page() {
  return (
    <DashboardShell>
      <NewScreeningWorkspace initialModel="resnet50" />
    </DashboardShell>
  )
}
