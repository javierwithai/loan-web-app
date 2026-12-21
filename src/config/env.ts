const APP_ENVS = ['development', 'test', 'qa', 'staging', 'production'] as const

export type AppEnv = (typeof APP_ENVS)[number]

export interface Env {
  appEnv: AppEnv
  apiBaseUrl: string
  enableMocks: boolean
  /** Stands in for the gateway, which sets the operator header when deployed. */
  devOperatorId?: string
  /** The customer whose panel is shown, until the real source of that id is known. */
  customerUserId: string
  /** The merchant of the loans taken in the app, until the purchase says which one it is. */
  defaultMerchantId: string
  /** Stands in for the gateway on the customer's requests, in development and test only. */
  devCustomerId?: string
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

  const apiBaseUrl = required(source, 'VITE_API_BASE_URL')
  const customerUserId = required(source, 'VITE_CUSTOMER_USER_ID')
  const defaultMerchantId = required(source, 'VITE_DEFAULT_MERCHANT_ID')
  const env: Env = { appEnv, apiBaseUrl, enableMocks, customerUserId, defaultMerchantId }
  const local = appEnv === 'development' || appEnv === 'test'
  if (local) {
    env.devCustomerId = customerUserId
  }

  const devOperatorId = source.VITE_DEV_OPERATOR_ID
  if (typeof devOperatorId === 'string' && devOperatorId !== '') {
    if (!local) {
      throw new Error(`VITE_DEV_OPERATOR_ID must not be set in ${appEnv}`)
    }
    env.devOperatorId = devOperatorId
  }

  return env
}

export const env = parseEnv(import.meta.env)
