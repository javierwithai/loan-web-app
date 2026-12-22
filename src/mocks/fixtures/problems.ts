// What the backend answers when something is wrong, with its wording, as defined in its ViolationMessages and
// ApiExceptionHandler (read on 2026-12-15). The app shows these sentences as they are. Check this file against the
// running backend when you can.

export interface FieldProblem {
  field: string
  code: string
  params?: Record<string, unknown>
  message: string
}

export interface Problem {
  status: number
  title: string
  code: string
  detail: string
  /** Only `AMOUNT_NOT_ALLOWED_FOR_PLAN` has it. The app shows `detail` and does not use it. */
  params?: Record<string, unknown>
  errors?: FieldProblem[]
  /** Only `CREDIT_DECLINED` has them. `detail` already says every one. */
  reasons?: { code: string; params: Record<string, unknown>; message: string }[]
}

export function validationFailed(...errors: FieldProblem[]): Problem {
  return {
    status: 400,
    title: 'Bad Request',
    code: 'VALIDATION_FAILED',
    detail: `Please correct ${errors.length} ${errors.length === 1 ? 'field.' : 'fields.'}`,
    errors,
  }
}

export function codeAlreadyExists(code: string): Problem {
  return {
    status: 409,
    title: 'Conflict',
    code: 'PLAN_CODE_ALREADY_EXISTS',
    detail: `There is already a plan with the code ${code}. Choose another code.`,
  }
}

// What a person calls each field in the backend's sentences.
const labels = {
  code: 'plan code',
  name: 'plan name',
  installments: 'number of installments',
  frequency: 'payment frequency',
  aprBasisPoints: 'interest rate',
  minAmount: 'minimum purchase',
  maxAmount: 'maximum purchase',
  id: 'user id',
  firstName: 'name',
  lastName: 'last name',
  age: 'age',
  email: 'email address',
} as const

/** A field that was left out or is blank. */
export function requiredProblem(field: keyof typeof labels): FieldProblem {
  return { field, code: 'REQUIRED', message: `Enter the ${labels[field]}.` }
}

/** A value that cannot be read as what the field takes. */
export function invalidProblem(field: keyof typeof labels): FieldProblem {
  return { field, code: 'INVALID', message: `Choose a valid ${labels[field]}.` }
}

/** One problem with one field, header or the body. */
export const fieldProblems = {
  unknownUser: {
    field: 'Requesting-User-Id',
    code: 'REQUIRED',
    message: 'We could not tell who you are. Please sign in again.',
  },
  unreadableBody: {
    field: '<body>',
    code: 'MALFORMED',
    message: 'We could not read your request. Please try again.',
  },
  codeFormat: {
    field: 'code',
    code: 'INVALID_FORMAT',
    message: 'The plan code must start with a capital letter and use only capital letters, digits and _.',
  },
  codeTooLong: {
    field: 'code',
    code: 'TOO_LONG',
    params: { max: 40 },
    message: 'The plan code can have at most 40 characters.',
  },
  nameBlank: { field: 'name', code: 'BLANK', message: 'Enter the plan name.' },
  nameTooLong: {
    field: 'name',
    code: 'TOO_LONG',
    params: { max: 100 },
    message: 'The plan name can have at most 100 characters.',
  },
  installmentsRequired: {
    field: 'installments',
    code: 'REQUIRED',
    message: 'Enter the number of installments.',
  },
  installmentsOutOfRange: {
    field: 'installments',
    code: 'OUT_OF_RANGE',
    params: { min: 1, max: 60 },
    message: 'The number of installments must be between 1 and 60.',
  },
  installmentsInvalid: {
    field: 'installments',
    code: 'INVALID',
    message: 'Choose a valid number of installments.',
  },
  frequencyInvalid: {
    field: 'frequency',
    code: 'INVALID',
    message: 'Choose a valid payment frequency.',
  },
  aprOutOfRange: {
    field: 'aprBasisPoints',
    code: 'OUT_OF_RANGE',
    params: { min: 0, max: 3600 },
    message: 'The interest rate must be between 0% and 36%.',
  },
  minAmountNotGreater: {
    field: 'minAmount',
    code: 'NOT_GREATER_THAN',
    params: { limit: 0 },
    message: 'The minimum purchase must be greater than $0.00.',
  },
  maxAmountNotGreater: {
    field: 'maxAmount',
    code: 'NOT_GREATER_THAN_FIELD',
    params: { field: 'minAmount' },
    message: 'The maximum purchase must be greater than the minimum purchase.',
  },
  amountNotANumber: {
    field: 'amount',
    code: 'NOT_A_NUMBER',
    message: 'The purchase amount must be a number.',
  },
  amountNotGreater: {
    field: 'amount',
    code: 'NOT_GREATER_THAN',
    params: { limit: 0 },
    message: 'The purchase amount must be greater than $0.00.',
  },
  planRequired: { field: 'plan', code: 'REQUIRED', message: 'Choose a payment plan.' },
  amountRequired: { field: 'amount', code: 'REQUIRED', message: 'Enter the purchase amount.' },
  startDateInvalid: { field: 'startDate', code: 'INVALID', message: 'Enter the start date as a valid date.' },
  startDateInThePast: {
    field: 'startDate',
    code: 'NOT_IN_THE_PAST',
    message: 'The start date cannot be in the past.',
  },
} satisfies Record<string, FieldProblem>

export const problems = {
  userAlreadyRegistered: {
    status: 409,
    title: 'Conflict',
    code: 'USER_ALREADY_REGISTERED',
    detail: 'There is already a user with that id.',
  },
  emailAlreadyRegistered: {
    status: 409,
    title: 'Conflict',
    code: 'EMAIL_ALREADY_REGISTERED',
    detail: 'There is already a user with that email address.',
  },
  unknownUser: validationFailed(fieldProblems.unknownUser),
  forbidden: {
    status: 403,
    title: 'Forbidden',
    code: 'FORBIDDEN',
    detail: 'You do not have permission to do this.',
  },
  userNotFound: {
    status: 404,
    title: 'Not Found',
    code: 'USER_NOT_FOUND',
    detail: 'We could not find that user.',
  },
  planNotFound: {
    status: 404,
    title: 'Not Found',
    code: 'PLAN_NOT_FOUND',
    detail: 'We could not find that payment plan.',
  },
  alreadyRetired: {
    status: 409,
    title: 'Conflict',
    code: 'PLAN_ALREADY_RETIRED',
    detail: 'This plan is already retired.',
  },
  planRetired: {
    status: 422,
    title: 'Unprocessable Content',
    code: 'PLAN_RETIRED',
    detail: 'This plan is not offered any more.',
  },
  amountNotAllowedForPlan: {
    status: 422,
    title: 'Unprocessable Content',
    code: 'AMOUNT_NOT_ALLOWED_FOR_PLAN',
    detail: 'This plan accepts purchases from $50.00 to $1,000.00.',
    params: { minAmount: 5000, maxAmount: 100000 },
  },
  amountTooSmallForPlan: {
    status: 422,
    title: 'Unprocessable Content',
    code: 'AMOUNT_TOO_SMALL_FOR_PLAN',
    detail: 'The purchase is too small to split with this plan.',
  },
  merchantNotFound: {
    status: 404,
    title: 'Not Found',
    code: 'MERCHANT_NOT_FOUND',
    detail: 'We could not find that merchant.',
  },
  operationAlreadyPerformed: {
    status: 409,
    title: 'Conflict',
    code: 'OPERATION_ALREADY_PERFORMED',
    detail: 'The operation has already been performed.',
  },
  creditDeclined: {
    status: 422,
    title: 'Unprocessable Content',
    code: 'CREDIT_DECLINED',
    detail: 'The loan was not approved. You have an installment that is overdue.',
    reasons: [{ code: 'HAS_OVERDUE_INSTALLMENT', params: {}, message: 'You have an installment that is overdue.' }],
  },
  internalError: {
    status: 500,
    title: 'Internal Server Error',
    code: 'INTERNAL_ERROR',
    detail: 'Something went wrong on our side. Please try again.',
  },
} satisfies Record<string, Problem>
