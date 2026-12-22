export const PROVENANCE_KEYS = ['description', 'license', 'source', 'attribution'] as const
export type Provenance = Partial<Record<(typeof PROVENANCE_KEYS)[number], string>>

// copy only these fields so license and source stay with the data
export function readProvenance(value: unknown): Provenance {
  const result: Provenance = {}
  if (!value || typeof value !== 'object') return result
  for (const key of PROVENANCE_KEYS) {
    const text = (value as Record<string, unknown>)[key]
    if (typeof text === 'string' && text.length <= 2000) result[key] = text
  }
  return result
}

export function sampleProvenance(dataset: unknown): Provenance {
  const { license, source, attribution } = readProvenance(dataset)
  return { ...(license ? { license } : {}), ...(source ? { source } : {}), ...(attribution ? { attribution } : {}) }
}
