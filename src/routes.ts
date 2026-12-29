export const routes = {
  dashboard: '/dashboard',
  generate: '/reports/generate',
  preview: '/reports/preview',
  templates: '/templates',
  history: '/reports/history',
} as const

export const batchPath = (id: number | ':id') => routes.history + '/' + id

// Preserve bookmarks from the original hash router, including saved batches.
export function legacyPath(hash: string) {
  const match = /^#\/(generate|preview|templates|history)?(\/\d+)?(\?.*)?$/.exec(hash)
  if (!match || (match[2] && match[1] !== 'history')) return null
  const key = (match[1] || 'dashboard') as keyof typeof routes
  return routes[key] + (match[2] || '') + (match[3] || '')
}
