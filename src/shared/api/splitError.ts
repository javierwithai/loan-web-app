import type { ApiError } from './client'

/** The backend's sentence about a field goes next to that field; any other sentence is for the whole form. */
export function splitError(error: ApiError | undefined, field: string): { field?: string; general?: string } {
  if (!error) {
    return {}
  }
  const about = error.errors.filter((e) => e.field === field).map((e) => e.message)
  const others = error.errors.filter((e) => e.field !== field).map((e) => e.message)
  return {
    field: about.join(' ') || undefined,
    general: error.errors.length > 0 ? others.join(' ') || undefined : error.message,
  }
}
