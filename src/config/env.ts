const APP_ENVS = ['development', 'test', 'qa', 'staging', 'production'] as const

export type AppEnv = (typeof APP_ENVS)[number]

export interface Env {
  appEnv: AppEnv
  apiBaseUrl: string
  enableMocks: boolean
}

function required(source: Record<string, unknown>, name: string): string {
  const value = source[name]
  if (typeof value !== 'string' || value === '') {
    throw new Error(`Missing environment variable: ${name}`)
  }
  return value
}

function isAppEnv(value: string): value is AppEnv {
  return (APP_ENVS as readonly string[]).includes(value)
}

export function parseEnv(source: Record<string, unknown>): Env {
  const appEnv = required(source, 'VITE_APP_ENV')
  if (!isAppEnv(appEnv)) {
    throw new Error(`Invalid VITE_APP_ENV: ${appEnv}`)
  }

  const enableMocks = source.VITE_ENABLE_MOCKS === 'true'
  if (enableMocks && (appEnv === 'staging' || appEnv === 'production')) {
    throw new Error(`Mocks must not be enabled in ${appEnv}`)
  }

  return { appEnv, apiBaseUrl: required(source, 'VITE_API_BASE_URL'), enableMocks }
}

export const env = parseEnv(import.meta.env)
