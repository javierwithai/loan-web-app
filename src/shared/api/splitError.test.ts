import { describe, expect, it } from 'vitest'
import { ApiError } from './client'
import { splitError } from './splitError'

const amount = { field: 'amount', code: 'REQUIRED', message: 'Enter the amount.' }
const header = { field: 'Requesting-User-Id', code: 'REQUIRED', message: 'Sign in again.' }

describe('splitError', () => {
  it('has nothing to say without an error', () => {
    expect(splitError(undefined, 'amount')).toEqual({})
  })

  it('separates the sentences of the field from the others', () => {
    const error = new ApiError(400, 'VALIDATION_FAILED', 'Please correct 2 fields.', [amount, header])

    expect(splitError(error, 'amount')).toEqual({ field: amount.message, general: header.message })
  })

  it('has only the field sentence when nothing else is wrong', () => {
    const error = new ApiError(400, 'VALIDATION_FAILED', 'Please correct 1 field.', [amount])

    expect(splitError(error, 'amount')).toEqual({ field: amount.message, general: undefined })
  })

  it('keeps the sentence of a whole error', () => {
    const error = new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong.')

    expect(splitError(error, 'amount')).toEqual({ field: undefined, general: 'Something went wrong.' })
  })
})
