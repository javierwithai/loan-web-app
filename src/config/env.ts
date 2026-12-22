const APP_ENVS = ['development', 'test', 'qa', 'staging', 'production'] as const

export type AppEnv = (typeof APP_ENVS)[number]

export interface Env {
  appEnv: AppEnv
  apiBaseUrl: string
  enableMocks: boolean
  /** The operator named on the operator's requests. Only where the app sends `Requesting-User-Id` itself. */
  devOperatorId?: string
  /** The merchant of the loans taken in the app, until the purchase says which one it is. */
  defaultMerchantId: string
  /**
   * The app sends `Requesting-User-Id` itself, naming the customer or the operator, in place of a gateway. Always in
   * development and test; elsewhere only if `VITE_SEND_REQUESTING_USER` is `true`. Whoever opens the app can then act as
   * any user, so it is for a deployment with no login.
   */
  sendsRequestingUser: boolean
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
  const defaultMerchantId = required(source, 'VITE_DEFAULT_MERCHANT_ID')
  const sendsRequestingUser =
    appEnv === 'development' || appEnv === 'test' || source.VITE_SEND_REQUESTING_USER === 'true'
  const env: Env = { appEnv, apiBaseUrl, enableMocks, defaultMerchantId, sendsRequestingUser }

  const devOperatorId = source.VITE_DEV_OPERATOR_ID
  if (typeof devOperatorId === 'string' && devOperatorId !== '') {
    if (!sendsRequestingUser) {
      throw new Error(`VITE_DEV_OPERATOR_ID must not be set in ${appEnv} unless VITE_SEND_REQUESTING_USER is true`)
    }
    env.devOperatorId = devOperatorId
  }

  return env
}

export const env = parseEnv(import.meta.env)
