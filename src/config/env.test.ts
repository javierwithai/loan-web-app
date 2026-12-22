import { describe, expect, it } from 'vitest'
import { parseEnv } from './env'

const valid = {
  VITE_APP_ENV: 'qa',
  VITE_API_BASE_URL: 'https://api.example.test',
  VITE_DEFAULT_MERCHANT_ID: '1',
}

describe('parseEnv', () => {
  it('parses a valid environment with mocks off by default', () => {
    expect(parseEnv(valid)).toEqual({
      appEnv: 'qa',
      apiBaseUrl: 'https://api.example.test',
      enableMocks: false,
      defaultMerchantId: '1',
      local: false,
    })
  })

  it('enables mocks outside staging and production', () => {
    expect(parseEnv({ ...valid, VITE_ENABLE_MOCKS: 'true' }).enableMocks).toBe(true)
  })

  it.each(['VITE_APP_ENV', 'VITE_API_BASE_URL', 'VITE_DEFAULT_MERCHANT_ID'])('requires %s', (name) => {
    expect(() => parseEnv({ ...valid, [name]: '' })).toThrow(name)
    expect(() => parseEnv({ ...valid, [name]: undefined })).toThrow(name)
  })

  it('rejects an unknown environment', () => {
    expect(() => parseEnv({ ...valid, VITE_APP_ENV: 'prod' })).toThrow('Invalid VITE_APP_ENV')
  })

  it.each(['development', 'test'])('accepts a stand-in operator in %s', (appEnv) => {
    const source = { ...valid, VITE_APP_ENV: appEnv, VITE_DEV_OPERATOR_ID: '1' }
    expect(parseEnv(source).devOperatorId).toBe('1')
  })

  it.each(['qa', 'staging', 'production'])('rejects a stand-in operator in %s', (appEnv) => {
    const source = { ...valid, VITE_APP_ENV: appEnv, VITE_DEV_OPERATOR_ID: '1' }
    expect(() => parseEnv(source)).toThrow('must not be set')
  })

  it.each(['development', 'test'])('stands in for the gateway on the customer requests in %s', (appEnv) => {
    expect(parseEnv({ ...valid, VITE_APP_ENV: appEnv }).local).toBe(true)
  })

  it.each(['qa', 'staging', 'production'])('leaves the customer header to the gateway in %s', (appEnv) => {
    expect(parseEnv({ ...valid, VITE_APP_ENV: appEnv }).local).toBe(false)
  })

  it.each(['staging', 'production'])('rejects mocks in %s', (appEnv) => {
    const source = { ...valid, VITE_APP_ENV: appEnv, VITE_ENABLE_MOCKS: 'true' }
    expect(() => parseEnv(source)).toThrow('Mocks must not be enabled')
  })
})
