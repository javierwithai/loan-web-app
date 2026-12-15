import { env } from '../../config/env'

export interface FieldError {
  field: string
  code: string
  message: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly errors: FieldError[]

  constructor(status: number, code: string, message: string, errors: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.errors = errors
  }

  /** The message plus each field error, for places that have no form to show them in. */
  get explanation(): string {
    return [this.message, ...this.errors.map((e) => `${e.field}: ${e.message}`)].join(' ')
  }
}

interface ProblemDetails {
  code?: string
  detail?: string
  errors?: FieldError[]
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH'
  body?: unknown
  /** The operation needs an operator. */
  asOperator?: boolean
  signal?: AbortSignal
}

function buildHeaders({ body, asOperator }: RequestOptions): Headers {
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }
  if (asOperator && env.devOperatorId) {
    headers.set('Requesting-User-Id', env.devOperatorId)
  }
  return headers
}

async function toApiError(response: Response): Promise<ApiError> {
  // A gateway or proxy may answer with a body that is not Problem Details.
  const problem = ((await response.json().catch(() => null)) ?? {}) as ProblemDetails
  return new ApiError(
    response.status,
    problem.code ?? 'UNKNOWN',
    problem.detail ?? `The request failed (HTTP ${response.status}).`,
    problem.errors,
  )
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options
  let response: Response
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      signal,
      // Sends the sign-in cookie. The app never reads the token itself.
      credentials: 'include',
      headers: buildHeaders(options),
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'NETWORK', 'Could not reach the server. Check your connection and try again.')
  }
  if (!response.ok) {
    throw await toApiError(response)
  }
  return (await response.json()) as T
}
