import { http, HttpResponse, type RequestHandler } from 'msw'
import { exampleLoans, exampleUser } from '../fixtures/customer'
import { problems } from '../fixtures/problems'
import { problemResponse } from './paymentPlans'

// Only the user can read their own data, so the header has to name the user of the path.
function refused(request: Request, userId: unknown) {
  const requester = request.headers.get('Requesting-User-Id')
  if (requester === null) {
    return problemResponse(problems.unknownUser)
  }
  if (requester !== userId) {
    return problemResponse(problems.forbidden)
  }
  return undefined
}

export function createCustomerHandlers(apiBaseUrl: string): RequestHandler[] {
  const url = `${apiBaseUrl}/v1/users/:userId`
  const registered = String(exampleUser.id)
  return [
    http.get(url, ({ request, params }) => {
      const denied = refused(request, params.userId)
      if (denied) {
        return denied
      }
      return params.userId === registered ? HttpResponse.json(exampleUser) : problemResponse(problems.userNotFound)
    }),

    // Like the real backend, a user who is not registered has no loans.
    http.get(`${url}/loans`, ({ request, params }) => {
      return refused(request, params.userId) ?? HttpResponse.json(params.userId === registered ? exampleLoans : [])
    }),
  ]
}
