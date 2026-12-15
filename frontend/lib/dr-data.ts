export interface DrStageInfo {
  index: number
  key: 'no_dr' | 'mild_npdr' | 'moderate_npdr' | 'severe_npdr' | 'pdr'
  name: string
  shortLabel: string
  severity: 'Normal' | 'Mild' | 'Moderate' | 'High' | 'Critical'
  description: string
  clinicalMarkers: string[]
  followUpGuidance: string
  image: string
  accentColor: string
  badgeBgLight: string
  badgeTextLight: string
  badgeBgDark: string
  badgeTextDark: string
}

export const DR_STAGES: DrStageInfo[] = [
  {
    index: 0,
    key: 'no_dr',
    name: 'No DR',
    shortLabel: 'No Diabetic Retinopathy',
    severity: 'Normal',
    description:
      'Retinal blood vessels appear intact with a well-defined optic disc and healthy macular region, showing no detectable diabetic lesions.',
    clinicalMarkers: [
      'Intact retinal capillary architecture',
      'Clear optic nerve head margins',
      'No microaneurysms or exudates',
    ],
    followUpGuidance:
      'Continue routine annual diabetic eye screening as advised by an eye-care specialist.',
    image: '/images/dr-0-normal.jpg',
    accentColor: '#36A69A',
    badgeBgLight: 'bg-[#DDF3EA]',
    badgeTextLight: 'text-[#123F46]',
    badgeBgDark: 'dark:bg-[#36A69A]/20',
    badgeTextDark: 'dark:text-[#DDF3EA]',
  },
  {
    index: 1,
    key: 'mild_npdr',
    name: 'Mild NPDR',
    shortLabel: 'Mild Non-Proliferative DR',
    severity: 'Mild',
    description:
      'Early microvascular changes characterized by small focal outpouchings (microaneurysms) in the retinal capillaries.',
    clinicalMarkers: [
      'Isolated microaneurysms',
      'Minimal vascular leakage',
      'Preserved central macular structure',
    ],
    followUpGuidance:
      'Closer ophthalmology monitoring and systemic glycemic control review are recommended.',
    image: '/images/dr-1-mild.jpg',
    accentColor: '#36A69A',
    badgeBgLight: 'bg-[#E8F6F2]',
    badgeTextLight: 'text-[#123F46]',
    badgeBgDark: 'dark:bg-[#36A69A]/20',
    badgeTextDark: 'dark:text-[#9CE5D8]',
  },
  {
    index: 2,
    key: 'moderate_npdr',
    name: 'Moderate NPDR',
    shortLabel: 'Moderate Non-Proliferative DR',
    severity: 'Moderate',
    description:
      'Progressive capillary damage producing scattered intraretinal haemorrhages, microaneurysms, and localized hard exudates.',
    clinicalMarkers: [
      'Dot-blot retinal haemorrhages',
      'Hard lipid exudates near macula',
      'Increasing capillary permeability',
    ],
    followUpGuidance:
      'Prompt evaluation by an ophthalmologist is advised to monitor macular involvement.',
    image: '/images/dr-2-moderate.jpg',
    accentColor: '#E9AE52',
    badgeBgLight: 'bg-[#FEF4E1]',
    badgeTextLight: 'text-[#9A6310]',
    badgeBgDark: 'dark:bg-[#E9AE52]/20',
    badgeTextDark: 'dark:text-[#F6CB7F]',
  },
  {
    index: 3,
    key: 'severe_npdr',
    name: 'Severe NPDR',
    shortLabel: 'Severe Non-Proliferative DR',
    severity: 'High',
    description:
      'Widespread retinal ischemia with extensive haemorrhages across quadrants, venous beading, and cotton-wool spots.',
    clinicalMarkers: [
      'Multi-quadrant haemorrhages',
      'Venous calibre irregularities',
      'Cotton-wool nerve fiber infarcts',
    ],
    followUpGuidance:
      'Urgent specialist referral recommended due to elevated risk of progression to proliferative disease.',
    image: '/images/dr-3-severe.jpg',
    accentColor: '#D95C5C',
    badgeBgLight: 'bg-[#FDEBEB]',
    badgeTextLight: 'text-[#A22D2D]',
    badgeBgDark: 'dark:bg-[#D95C5C]/20',
    badgeTextDark: 'dark:text-[#F6A5A5]',
  },
  {
    index: 4,
    key: 'pdr',
    name: 'Proliferative DR (PDR)',
    shortLabel: 'Proliferative Diabetic Retinopathy',
    severity: 'Critical',
    description:
      'Advanced retinal neovascularization where fragile abnormal vessels proliferate on the retina or optic disc, risking vision loss.',
    clinicalMarkers: [
      'Retinal or disc neovascularization',
      'Preretinal or vitreous haemorrhage risk',
      'Fibrovascular tissue proliferation',
    ],
    followUpGuidance:
      'Immediate ophthalmology consultation is required for comprehensive clinical assessment and intervention planning.',
    image: '/images/dr-4-pdr.jpg',
    accentColor: '#D95C5C',
    badgeBgLight: 'bg-[#FAD9D9]',
    badgeTextLight: 'text-[#8C1D1D]',
    badgeBgDark: 'dark:bg-[#D95C5C]/25',
    badgeTextDark: 'dark:text-[#FFB3B3]',
  },
]

export function mapPredictionToStage(
  predictedClass?: number | null,
  predictedLabel?: string | null
): DrStageInfo | null {
  if (typeof predictedClass === 'number' && DR_STAGES[predictedClass]) {
    return DR_STAGES[predictedClass]
  }
  const normalized = String(predictedLabel || '').toLowerCase()
  if (!normalized || normalized.includes('not trained') || normalized.includes('unavailable')) {
    return null
  }
  if (normalized.includes('no dr')) return DR_STAGES[0]
  if (normalized.includes('mild')) return DR_STAGES[1]
  if (normalized.includes('moderate')) return DR_STAGES[2]
  if (normalized.includes('severe')) return DR_STAGES[3]
  if (normalized.includes('proliferative')) return DR_STAGES[4]
  return null
}

export function formatBackendClassLabel(label: string): string {
  const lower = label.toLowerCase()
  if (lower === 'no dr') return 'No DR'
  if (lower === 'mild dr' || lower === 'mild npdr') return 'Mild NPDR'
  if (lower === 'moderate dr' || lower === 'moderate npdr') return 'Moderate NPDR'
  if (lower === 'severe dr' || lower === 'severe npdr') return 'Severe NPDR'
  if (lower === 'proliferative dr' || lower.includes('proliferative')) {
    return 'Proliferative DR (PDR)'
  }
  return label
}
