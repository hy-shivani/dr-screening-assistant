'use client'

import { mapPredictionToStage } from '@/lib/dr-data'

export function SeverityBadge({
  predictedClass,
  predictedLabel,
  mode,
}: {
  predictedClass?: number | null
  predictedLabel?: string | null
  mode?: string
}) {
  if (mode && mode !== 'model') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF4E1] dark:bg-[#E9AE52]/20 px-3 py-1 text-xs font-semibold text-[#9A6310] dark:text-[#F6CB7F]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E9AE52]" />
        Demo Mode
      </span>
    )
  }

  const stage = mapPredictionToStage(predictedClass, predictedLabel)
  if (!stage) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
        Unavailable
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${stage.badgeBgLight} ${stage.badgeTextLight} ${stage.badgeBgDark} ${stage.badgeTextDark}`}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: stage.accentColor }}
      />
      {stage.severity}
    </span>
  )
}
